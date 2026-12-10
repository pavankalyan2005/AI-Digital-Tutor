import { api } from "../utils/api";
import { getClientLocalDateStr } from "../utils/timeFormat";

export interface ActivityRegistration {
  id: string;
  activityType: string;
  courseId?: string | null;
  lessonId?: string | null;
  referenceId?: string | number | null;
  priority: number; // 1 = layout shell, 2 = page/feature, 3 = active video/mentor focus
}

const DEFAULT_IDLE_TIMEOUT_MS = 60_000; // 60 seconds idle cutoff
const HEARTBEAT_INTERVAL_MS = 15_000;   // 15 seconds heartbeat interval

function genUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `hb-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

class StudyTrackerManager {
  private registrations = new Map<string, ActivityRegistration>();
  private sessionId: number | null = null;
  private clientSessionKey: string | null = null;
  private startPromise: Promise<void> | null = null;

  private activeActivityType: string = "general";
  private activeCourseId: string | null = null;
  private activeLessonId: string | null = null;
  private activeReferenceId: string | number | null = null;

  // Monotonic timer state (performance.now())
  private segmentStartPerfMs: number | null = null;
  private accumulatedUnsentMs = 0;
  private lastInteractionPerfMs: number = typeof performance !== "undefined" ? performance.now() : 0;
  private lastInteractionThrottleMs = 0;

  private isPaused = false;
  private pauseReason: "hidden" | "idle" | "video_paused" | "logged_out" | null = null;
  private isVideoPlaying = false;
  private videoMeta: { courseId?: string | null; lessonId?: string | null } = {};
  private transientBoost: { activityType: string; expiresPerfMs: number; courseId?: string | null; lessonId?: string | null } | null = null;

  private seq = 0;
  private inFlightFlush = false;
  private listenersAttached = false;
  private tickTimer: ReturnType<typeof setInterval> | null = null;
  private lastHeartbeatPerfMs: number = typeof performance !== "undefined" ? performance.now() : 0;
  private idleTimeoutMs = DEFAULT_IDLE_TIMEOUT_MS;

  public configureIdleTimeout(ms: number) {
    if (ms >= 5000) this.idleTimeoutMs = ms;
  }

  private getToken(): string | null {
    if (typeof localStorage === "undefined") return null;
    return localStorage.getItem("token");
  }

  public registerActivity(reg: Omit<ActivityRegistration, "priority"> & { priority?: number }) {
    const priority = reg.priority ?? (reg.activityType === "app_usage" || reg.activityType === "general" ? 1 : 2);
    this.registrations.set(reg.id, { ...reg, priority });
    this.ensureListeners();
    this.recomputeActiveActivity();
    if (!this.sessionId && !this.startPromise && this.getToken()) {
      this.startSessionIfNeeded();
    }
  }

  public unregisterActivity(id: string) {
    this.registrations.delete(id);
    if (this.registrations.size === 0) {
      this.endSession(true).catch(() => {});
      this.detachListeners();
    } else {
      this.recomputeActiveActivity();
    }
  }

  /**
   * Called when student actively interacts with Course AI Tutor or similar sub-panel.
   */
  public recordEngagement(activityType: string, meta?: { courseId?: string | null; lessonId?: string | null }) {
    const now = performance.now();
    this.lastInteractionPerfMs = now;
    this.transientBoost = {
      activityType,
      expiresPerfMs: now + 90_000, // 90s attribution window
      courseId: meta?.courseId ?? this.activeCourseId,
      lessonId: meta?.lessonId ?? this.activeLessonId
    };
    if (this.isPaused && this.pauseReason === "idle") {
      this.resumeFromPause();
    }
    this.recomputeActiveActivity();
  }

  /**
   * Called by course video players (YouTube IFrame API) on PLAYING / PAUSED / BUFFERING / ENDED.
   */
  public setVideoPlaying(playing: boolean, meta?: { courseId?: string | null; lessonId?: string | null }) {
    const now = performance.now();
    this.lastInteractionPerfMs = now;

    if (playing) {
      this.isVideoPlaying = true;
      this.videoMeta = { courseId: meta?.courseId ?? null, lessonId: meta?.lessonId ?? null };
      if (this.isPaused && (this.pauseReason === "idle" || this.pauseReason === "video_paused")) {
        this.resumeFromPause();
      }
      this.recomputeActiveActivity();
    } else {
      if (this.isVideoPlaying) {
        this.isVideoPlaying = false;
        // Freeze & flush active video playback seconds immediately before switching back
        this.captureCurrentSegment();
        this.flushHeartbeat(false).catch(() => {});
      }
      this.recomputeActiveActivity();
    }
  }

  /**
   * Called on video seek events so skipped timeline jumps never inflate elapsed study time.
   */
  public notifyVideoSeek() {
    this.lastInteractionPerfMs = performance.now();
    if (this.segmentStartPerfMs !== null) {
      this.captureCurrentSegment();
      this.segmentStartPerfMs = performance.now();
    }
  }

  private resolveTopActivity(): { activityType: string; courseId: string | null; lessonId: string | null; referenceId: string | number | null } {
    if (this.isVideoPlaying) {
      return {
        activityType: "course_video",
        courseId: this.videoMeta.courseId ?? this.activeCourseId,
        lessonId: this.videoMeta.lessonId ?? this.activeLessonId,
        referenceId: this.videoMeta.lessonId ?? this.videoMeta.courseId ?? null
      };
    }

    const now = typeof performance !== "undefined" ? performance.now() : 0;
    if (this.transientBoost && now < this.transientBoost.expiresPerfMs) {
      return {
        activityType: this.transientBoost.activityType,
        courseId: this.transientBoost.courseId ?? null,
        lessonId: this.transientBoost.lessonId ?? null,
        referenceId: this.transientBoost.lessonId ?? this.transientBoost.courseId ?? null
      };
    }

    let best: ActivityRegistration | null = null;
    for (const r of this.registrations.values()) {
      if (!best || r.priority >= best.priority) {
        best = r;
      }
    }

    if (!best) {
      return { activityType: "general", courseId: null, lessonId: null, referenceId: null };
    }

    return {
      activityType: best.activityType,
      courseId: best.courseId ?? null,
      lessonId: best.lessonId ?? null,
      referenceId: best.referenceId ?? best.lessonId ?? best.courseId ?? null
    };
  }

  private recomputeActiveActivity() {
    const next = this.resolveTopActivity();
    const changed =
      next.activityType !== this.activeActivityType ||
      next.courseId !== this.activeCourseId ||
      next.lessonId !== this.activeLessonId;

    if (changed) {
      // Flush accumulated seconds under previous activity before switching
      if (this.sessionId && !this.isPaused) {
        this.captureCurrentSegment();
        const delta = this.consumeWholeSeconds();
        if (delta > 0) {
          this.sendDelta("heartbeat", delta, false).catch(() => {});
        }
      }
      this.activeActivityType = next.activityType;
      this.activeCourseId = next.courseId;
      this.activeLessonId = next.lessonId;
      this.activeReferenceId = next.referenceId;
    }
  }

  private captureCurrentSegment() {
    if (this.segmentStartPerfMs !== null) {
      const now = performance.now();
      const elapsed = Math.max(0, now - this.segmentStartPerfMs);
      this.accumulatedUnsentMs += elapsed;
      this.segmentStartPerfMs = this.isPaused ? null : now;
    }
  }

  private consumeWholeSeconds(): number {
    const wholeSec = Math.floor(this.accumulatedUnsentMs / 1000);
    if (wholeSec > 0) {
      this.accumulatedUnsentMs -= wholeSec * 1000;
    }
    return wholeSec;
  }

  private async startSessionIfNeeded() {
    const token = this.getToken();
    if (!token || this.sessionId || this.startPromise) return;

    this.clientSessionKey = genUuid();
    this.seq = 0;
    this.accumulatedUnsentMs = 0;
    const now = performance.now();
    this.lastInteractionPerfMs = now;
    this.lastHeartbeatPerfMs = now;

    const top = this.resolveTopActivity();
    this.activeActivityType = top.activityType;
    this.activeCourseId = top.courseId;
    this.activeLessonId = top.lessonId;
    this.activeReferenceId = top.referenceId;

    const isHidden = typeof document !== "undefined" && document.visibilityState === "hidden";
    this.isPaused = isHidden;
    this.pauseReason = isHidden ? "hidden" : null;
    this.segmentStartPerfMs = isHidden ? null : now;

    this.startPromise = (async () => {
      try {
        const res = await api.study.start({
          activityType: this.activeActivityType,
          courseId: this.activeCourseId,
          lessonId: this.activeLessonId,
          referenceId: this.activeReferenceId,
          clientSessionKey: this.clientSessionKey ?? undefined,
          activityDate: getClientLocalDateStr()
        });
        if (res && res.sessionId) {
          this.sessionId = res.sessionId;
        }
      } catch (err) {
        console.warn("[StudyTracker] start failed:", err);
      } finally {
        this.startPromise = null;
      }
    })();

    await this.startPromise;
  }

  private async sendDelta(action: "heartbeat" | "pause" | "end", deltaSeconds: number, useKeepAlive: boolean) {
    const token = this.getToken();
    const sid = this.sessionId;
    if (!token || !sid) return;

    const seq = ++this.seq;
    const heartbeatKey = `${sid}-${seq}-${genUuid().slice(0, 8)}`;
    const payload = {
      deltaSeconds,
      seq,
      heartbeatKey,
      activityDate: getClientLocalDateStr(),
      activityType: this.activeActivityType,
      courseId: this.activeCourseId,
      lessonId: this.activeLessonId
    };

    if (useKeepAlive) {
      fetch(`${api.BASE_URL}/api/study/${sid}/${action}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(() => {});
      return;
    }

    if (action === "heartbeat") {
      await api.study.heartbeat(sid, payload);
    } else if (action === "pause") {
      await api.study.pause(sid, payload);
    } else {
      await api.study.end(sid, payload);
    }

    if (deltaSeconds > 0 && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("study-time-updated", { detail: { sessionId: sid, deltaSeconds } }));
    }
  }

  private async flushHeartbeat(useKeepAlive = false) {
    if (this.inFlightFlush && !useKeepAlive) return;
    if (!this.sessionId) {
      if (this.startPromise) await this.startPromise;
      if (!this.sessionId) return;
    }

    this.captureCurrentSegment();
    const delta = this.consumeWholeSeconds();
    if (delta <= 0) return;

    this.inFlightFlush = true;
    try {
      await this.sendDelta("heartbeat", delta, useKeepAlive);
      this.lastHeartbeatPerfMs = performance.now();
    } catch (err) {
      // Restore unsent ms if heartbeat network call failed transiently
      this.accumulatedUnsentMs += delta * 1000;
      console.warn("[StudyTracker] heartbeat failed:", err);
    } finally {
      this.inFlightFlush = false;
    }
  }

  private async pauseTracking(reason: "hidden" | "idle" | "video_paused", useKeepAlive = false) {
    if (this.isPaused) return;

    // For idle timeout, cap active time at lastInteractionPerfMs so idle wait is NEVER counted
    if (reason === "idle" && this.segmentStartPerfMs !== null) {
      const effectiveEnd = Math.max(this.segmentStartPerfMs, this.lastInteractionPerfMs);
      this.accumulatedUnsentMs += Math.max(0, effectiveEnd - this.segmentStartPerfMs);
      this.segmentStartPerfMs = null;
    } else {
      this.captureCurrentSegment();
      this.segmentStartPerfMs = null;
    }

    this.isPaused = true;
    this.pauseReason = reason;

    const delta = this.consumeWholeSeconds();
    if (this.sessionId) {
      try {
        await this.sendDelta("pause", delta, useKeepAlive);
      } catch {
        if (delta > 0) this.accumulatedUnsentMs += delta * 1000;
      }
    }
  }

  private async resumeFromPause() {
    if (!this.isPaused || !this.getToken()) return;
    if (typeof document !== "undefined" && document.visibilityState === "hidden") return;

    this.isPaused = false;
    this.pauseReason = null;
    const now = performance.now();
    this.segmentStartPerfMs = now;
    this.lastHeartbeatPerfMs = now;

    if (this.sessionId) {
      try {
        const res = await api.study.resume(this.sessionId, { activityType: this.activeActivityType });
        if (res && res.expired) {
          this.sessionId = null;
          await this.startSessionIfNeeded();
        }
      } catch {
        // Ignore transient resume error; next heartbeat handles state
      }
    } else {
      await this.startSessionIfNeeded();
    }
  }

  public async endSession(useKeepAlive = false) {
    this.captureCurrentSegment();
    this.segmentStartPerfMs = null;
    const delta = this.consumeWholeSeconds();
    const sid = this.sessionId;
    this.sessionId = null;
    this.clientSessionKey = null;
    this.isPaused = true;

    if (sid) {
      try {
        await this.sendDelta("end", delta, useKeepAlive);
      } catch {
        // Ignore during teardown
      }
    }
  }

  public async stopOnLogout() {
    this.isVideoPlaying = false;
    this.transientBoost = null;
    this.registrations.clear();
    await this.endSession(true);
    this.detachListeners();
  }

  private handleUserActivity = () => {
    const now = performance.now();
    if (now - this.lastInteractionThrottleMs < 1000) return;
    this.lastInteractionThrottleMs = now;
    this.lastInteractionPerfMs = now;

    if (this.isPaused && this.pauseReason === "idle") {
      this.resumeFromPause();
    }
  };

  private handleVisibilityChange = () => {
    if (document.visibilityState === "hidden") {
      this.pauseTracking("hidden", true);
    } else if (document.visibilityState === "visible") {
      this.lastInteractionPerfMs = performance.now();
      this.resumeFromPause();
    }
  };

  private handlePageHide = () => {
    this.endSession(true);
  };

  private runTick = () => {
    const token = this.getToken();
    if (!token) {
      this.endSession(true);
      return;
    }

    if (typeof document !== "undefined" && document.visibilityState === "hidden") {
      if (!this.isPaused) this.pauseTracking("hidden", true);
      return;
    }

    const now = performance.now();

    // Expire transient AI mentor/tutor focus smoothly
    if (this.transientBoost && now >= this.transientBoost.expiresPerfMs) {
      this.transientBoost = null;
      this.recomputeActiveActivity();
    }

    // Idle check (60s default) — paused automatically unless video is actively playing
    if (!this.isVideoPlaying && !this.isPaused && now - this.lastInteractionPerfMs >= this.idleTimeoutMs) {
      this.pauseTracking("idle", false);
      return;
    }

    // Periodic 15s heartbeat when active
    if (!this.isPaused && now - this.lastHeartbeatPerfMs >= HEARTBEAT_INTERVAL_MS) {
      this.flushHeartbeat(false);
    }
  };

  private ensureListeners() {
    if (this.listenersAttached || typeof window === "undefined") return;
    this.listenersAttached = true;

    const activityEvents = ["mousemove", "mousedown", "keydown", "scroll", "touchstart", "click", "pointerdown"];
    activityEvents.forEach((evt) => window.addEventListener(evt, this.handleUserActivity, { passive: true }));
    document.addEventListener("visibilitychange", this.handleVisibilityChange);
    window.addEventListener("pagehide", this.handlePageHide);
    window.addEventListener("beforeunload", this.handlePageHide);

    this.tickTimer = setInterval(this.runTick, 1000);
  }

  private detachListeners() {
    if (!this.listenersAttached || typeof window === "undefined") return;
    this.listenersAttached = false;

    const activityEvents = ["mousemove", "mousedown", "keydown", "scroll", "touchstart", "click", "pointerdown"];
    activityEvents.forEach((evt) => window.removeEventListener(evt, this.handleUserActivity));
    document.removeEventListener("visibilitychange", this.handleVisibilityChange);
    window.removeEventListener("pagehide", this.handlePageHide);
    window.removeEventListener("beforeunload", this.handlePageHide);

    if (this.tickTimer) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
  }
}

export const studyTracker = new StudyTrackerManager();
