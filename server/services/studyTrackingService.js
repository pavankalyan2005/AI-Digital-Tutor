import { dbGet, dbAll, withTransaction } from "./databaseService.js";

const ALLOWED_ACTIVITY_TYPES = new Set([
  "course_video",
  "course_lesson",
  "course_ai_tutor",
  "ai_mentor",
  "quiz",
  "coding_exercise",
  "project",
  "course_material",
  "general"
]);

export function normalizeActivityType(rawType) {
  const t = String(rawType || "general").trim().toLowerCase();
  if (ALLOWED_ACTIVITY_TYPES.has(t)) return t;
  if (t === "course" || t === "course-modules") return "course_lesson";
  if (t === "lesson") return "course_video";
  if (t === "ai_chat" || t === "voice_assistant") return "ai_mentor";
  if (t === "coding_arena" || t === "debugging" || t === "daily_challenges") return "coding_exercise";
  if (t === "notes") return "course_material";
  if (t === "portfolio-builder" || t === "projects") return "project";
  return "general";
}

export function getServerLocalDateStr(d = new Date()) {
  return d.toLocaleDateString("en-CA");
}

/**
 * Validates client local date (YYYY-MM-DD) within +/- 2 days of server date
 * to preserve accurate local day grouping without allowing arbitrary date spoofing.
 */
export function resolveActivityDate(clientDate) {
  if (typeof clientDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(clientDate.trim())) {
    const parsed = new Date(`${clientDate.trim()}T12:00:00Z`);
    if (!isNaN(parsed.getTime())) {
      const diffDays = Math.abs(Date.now() - parsed.getTime()) / (1000 * 60 * 60 * 24);
      if (diffDays <= 2) {
        return clientDate.trim();
      }
    }
  }
  return getServerLocalDateStr(new Date());
}

function formatSqlDate(d) {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Starts (or reconnects to) a study session for an authenticated user.
 * Automatically pauses any other active sessions for this user to guarantee zero double-counting.
 */
export async function startStudySession(userId, payload = {}) {
  const activityType = normalizeActivityType(payload.activityType || payload.feature);
  const courseId = payload.courseId ? String(payload.courseId).slice(0, 128) : null;
  const lessonId = payload.lessonId ? String(payload.lessonId).slice(0, 128) : null;
  const referenceId = payload.referenceId ? String(payload.referenceId).slice(0, 255) : (lessonId || courseId || null);
  const clientSessionKey = payload.clientSessionKey ? String(payload.clientSessionKey).slice(0, 64) : null;
  const activityDate = resolveActivityDate(payload.activityDate);

  return await withTransaction(async (conn) => {
    if (clientSessionKey) {
      const [existingRows] = await conn.query(
        "SELECT * FROM study_sessions WHERE client_session_key = ? AND user_id = ? LIMIT 1",
        [clientSessionKey, userId]
      );
      if (existingRows.length > 0 && existingRows[0].status !== "ended" && existingRows[0].status !== "invalidated") {
        // Reactivate cleanly if paused
        await conn.query(
          "UPDATE study_sessions SET status = 'active', last_heartbeat_at = NOW(), activity_type = ?, course_id = COALESCE(?, course_id), lesson_id = COALESCE(?, lesson_id) WHERE id = ?",
          [activityType, courseId, lessonId, existingRows[0].id]
        );
        return {
          sessionId: existingRows[0].id,
          activeDurationSeconds: Number(existingRows[0].active_duration_seconds) || 0,
          status: "active",
          reconnected: true
        };
      }
    }

    // Pause any other open active sessions for this user so concurrent tabs/views never double-count
    await conn.query(
      "UPDATE study_sessions SET status = 'paused' WHERE user_id = ? AND status = 'active'",
      [userId]
    );

    const [insertRes] = await conn.query(
      `INSERT INTO study_sessions
        (user_id, activity_type, course_id, lesson_id, reference_id, client_session_key, started_at, last_heartbeat_at, active_duration_seconds, last_heartbeat_seq, status, activity_date)
       VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW(), 0, 0, 'active', ?)`,
      [userId, activityType, courseId, lessonId, referenceId, clientSessionKey, activityDate]
    );

    return {
      sessionId: insertRes.insertId,
      activeDurationSeconds: 0,
      status: "active",
      reconnected: false
    };
  });
}

/**
 * Validates and persists a heartbeat delta into study_sessions and study_activity_logs.
 * Server enforces monotonic sequence numbers, unique heartbeatKey deduplication,
 * and caps delta by both max heartbeat window (120s) and actual server elapsed time.
 */
async function applyDeltaInTx(conn, session, payload = {}, newStatus = null) {
  const rawDelta = Math.floor(Number(payload.deltaSeconds) || 0);
  const seq = payload.seq !== undefined ? Math.floor(Number(payload.seq) || 0) : session.last_heartbeat_seq + 1;
  const heartbeatKey = payload.heartbeatKey ? String(payload.heartbeatKey).slice(0, 128) : null;
  const activityDate = resolveActivityDate(payload.activityDate || session.activity_date);
  const activityType = payload.activityType ? normalizeActivityType(payload.activityType) : session.activity_type;
  const courseId = payload.courseId ? String(payload.courseId).slice(0, 128) : session.course_id;
  const lessonId = payload.lessonId ? String(payload.lessonId).slice(0, 128) : session.lesson_id;

  if (session.status === "ended" || session.status === "invalidated") {
    return {
      sessionId: session.id,
      activeDurationSeconds: Number(session.active_duration_seconds) || 0,
      status: session.status,
      acceptedDeltaSeconds: 0,
      duplicateIgnored: true
    };
  }

  // Deduplicate by seq
  if (payload.seq !== undefined && seq <= Number(session.last_heartbeat_seq || 0)) {
    return {
      sessionId: session.id,
      activeDurationSeconds: Number(session.active_duration_seconds) || 0,
      status: newStatus || session.status,
      acceptedDeltaSeconds: 0,
      duplicateIgnored: true
    };
  }

  // Deduplicate by unique heartbeatKey
  if (heartbeatKey) {
    const [existingLog] = await conn.query(
      "SELECT id FROM study_activity_logs WHERE heartbeat_key = ? LIMIT 1",
      [heartbeatKey]
    );
    if (existingLog.length > 0) {
      return {
        sessionId: session.id,
        activeDurationSeconds: Number(session.active_duration_seconds) || 0,
        status: newStatus || session.status,
        acceptedDeltaSeconds: 0,
        duplicateIgnored: true
      };
    }
  }

  // Bound delta by real server elapsed time since last_heartbeat_at (+5s clock skew tolerance) and max 120s per beat.
  // Use MySQL's own TIMESTAMPDIFF(SECOND, last_heartbeat_at, NOW()) when available so connection timezone never skews elapsed time.
  const dbElapsed = session.server_elapsed_sec !== undefined && session.server_elapsed_sec !== null
    ? Number(session.server_elapsed_sec)
    : null;
  const fallbackElapsed = session.last_heartbeat_at
    ? Math.ceil((Date.now() - new Date(session.last_heartbeat_at).getTime()) / 1000)
    : 0;
  const serverElapsedSec = Math.max(
    1,
    (dbElapsed !== null && Number.isFinite(dbElapsed) ? dbElapsed : fallbackElapsed) + 5
  );
  const validDelta = Math.max(0, Math.min(rawDelta, 120, serverElapsedSec));

  const nextDuration = (Number(session.active_duration_seconds) || 0) + validDelta;
  const finalStatus = newStatus || session.status;
  const isEnding = finalStatus === "ended";

  await conn.query(
    `UPDATE study_sessions
     SET active_duration_seconds = ?,
         last_heartbeat_at = NOW(),
         last_heartbeat_seq = ?,
         activity_type = ?,
         course_id = COALESCE(?, course_id),
         lesson_id = COALESCE(?, lesson_id),
         activity_date = ?,
         status = ?,
         ended_at = ${isEnding ? "NOW()" : "ended_at"}
     WHERE id = ? AND user_id = ?`,
    [
      nextDuration,
      Math.max(seq, Number(session.last_heartbeat_seq) || 0),
      activityType,
      courseId,
      lessonId,
      activityDate,
      finalStatus,
      session.id,
      session.user_id
    ]
  );

  if (validDelta > 0) {
    await conn.query(
      `INSERT INTO study_activity_logs
        (user_id, session_id, activity_type, activity_date, duration_seconds, heartbeat_key)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [session.user_id, session.id, activityType, activityDate, validDelta, heartbeatKey]
    );
  }

  return {
    sessionId: session.id,
    activeDurationSeconds: nextDuration,
    status: finalStatus,
    acceptedDeltaSeconds: validDelta,
    duplicateIgnored: false
  };
}

export async function heartbeatStudySession(userId, sessionId, payload = {}) {
  return await withTransaction(async (conn) => {
    const [rows] = await conn.query(
      "SELECT *, GREATEST(0, TIMESTAMPDIFF(SECOND, last_heartbeat_at, NOW())) AS server_elapsed_sec FROM study_sessions WHERE id = ? AND user_id = ? FOR UPDATE",
      [sessionId, userId]
    );
    if (rows.length === 0) return null;
    // Pause other active sessions if this session is actively heartbeating
    if (rows[0].status !== "ended" && rows[0].status !== "invalidated") {
      await conn.query(
        "UPDATE study_sessions SET status = 'paused' WHERE user_id = ? AND id != ? AND status = 'active'",
        [userId, sessionId]
      );
    }
    return await applyDeltaInTx(conn, rows[0], payload, "active");
  });
}

export async function pauseStudySession(userId, sessionId, payload = {}) {
  return await withTransaction(async (conn) => {
    const [rows] = await conn.query(
      "SELECT *, GREATEST(0, TIMESTAMPDIFF(SECOND, last_heartbeat_at, NOW())) AS server_elapsed_sec FROM study_sessions WHERE id = ? AND user_id = ? FOR UPDATE",
      [sessionId, userId]
    );
    if (rows.length === 0) return null;
    if (rows[0].status === "ended" || rows[0].status === "invalidated") {
      return { sessionId: rows[0].id, activeDurationSeconds: Number(rows[0].active_duration_seconds) || 0, status: rows[0].status };
    }
    return await applyDeltaInTx(conn, rows[0], payload, "paused");
  });
}

export async function resumeStudySession(userId, sessionId, payload = {}) {
  const activityType = payload.activityType ? normalizeActivityType(payload.activityType) : null;
  return await withTransaction(async (conn) => {
    const [rows] = await conn.query(
      "SELECT * FROM study_sessions WHERE id = ? AND user_id = ? FOR UPDATE",
      [sessionId, userId]
    );
    if (rows.length === 0) return null;
    if (rows[0].status === "ended" || rows[0].status === "invalidated") {
      return { sessionId: rows[0].id, activeDurationSeconds: Number(rows[0].active_duration_seconds) || 0, status: rows[0].status, expired: true };
    }

    await conn.query(
      "UPDATE study_sessions SET status = 'paused' WHERE user_id = ? AND id != ? AND status = 'active'",
      [userId, sessionId]
    );

    // Reset last_heartbeat_at = NOW() WITHOUT adding paused/idle time!
    await conn.query(
      `UPDATE study_sessions
       SET status = 'active',
           last_heartbeat_at = NOW(),
           activity_type = COALESCE(?, activity_type)
       WHERE id = ? AND user_id = ?`,
      [activityType, sessionId, userId]
    );

    return {
      sessionId: rows[0].id,
      activeDurationSeconds: Number(rows[0].active_duration_seconds) || 0,
      status: "active",
      expired: false
    };
  });
}

export async function endStudySession(userId, sessionId, payload = {}) {
  return await withTransaction(async (conn) => {
    const [rows] = await conn.query(
      "SELECT *, GREATEST(0, TIMESTAMPDIFF(SECOND, last_heartbeat_at, NOW())) AS server_elapsed_sec FROM study_sessions WHERE id = ? AND user_id = ? FOR UPDATE",
      [sessionId, userId]
    );
    if (rows.length === 0) return null;
    return await applyDeltaInTx(conn, rows[0], payload, "ended");
  });
}

/**
 * Returns daily active study duration strictly in numeric seconds + breakdown.
 */
export async function getDailyStudyTime(userId, targetDateStr = null) {
  const dateStr = resolveActivityDate(targetDateStr);
  const rows = await dbAll(
    `SELECT activity_type, CAST(COALESCE(SUM(duration_seconds), 0) AS UNSIGNED) AS total_seconds
     FROM study_activity_logs
     WHERE user_id = ? AND activity_date = ?
     GROUP BY activity_type`,
    [userId, dateStr]
  );

  let totalSeconds = 0;
  const breakdown = {};
  for (const r of rows) {
    const sec = Number(r.total_seconds) || 0;
    totalSeconds += sec;
    breakdown[r.activity_type] = sec;
  }

  return {
    date: dateStr,
    totalSeconds,
    minutes: Math.round(totalSeconds / 60),
    hours: Math.round((totalSeconds / 3600) * 100) / 100,
    breakdown
  };
}

/**
 * Returns Monday-Sunday weekly active study activity in numeric seconds, minutes, and hours.
 */
export async function getWeeklyStudyActivity(userId, clientDateStr = null) {
  const anchorStr = resolveActivityDate(clientDateStr);
  const anchorDate = new Date(`${anchorStr}T12:00:00Z`);
  const dow = anchorDate.getUTCDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const distanceToMonday = dow === 0 ? -6 : 1 - dow;

  const monday = new Date(anchorDate);
  monday.setUTCDate(anchorDate.getUTCDate() + distanceToMonday);
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);

  const mondayStr = formatSqlDate(monday);
  const sundayStr = formatSqlDate(sunday);

  const logRows = await dbAll(
    `SELECT DATE_FORMAT(activity_date, '%Y-%m-%d') AS day_date,
            activity_type,
            CAST(COALESCE(SUM(duration_seconds), 0) AS UNSIGNED) AS total_seconds
     FROM study_activity_logs
     WHERE user_id = ? AND activity_date BETWEEN ? AND ?
     GROUP BY activity_date, activity_type`,
    [userId, mondayStr, sundayStr]
  );

  const byDate = new Map();
  for (const r of logRows) {
    const dKey = r.day_date;
    const sec = Number(r.total_seconds) || 0;
    if (!byDate.has(dKey)) {
      byDate.set(dKey, { totalSeconds: 0, breakdown: {} });
    }
    const entry = byDate.get(dKey);
    entry.totalSeconds += sec;
    entry.breakdown[r.activity_type] = (entry.breakdown[r.activity_type] || 0) + sec;
  }

  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const fullNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  return dayNames.map((dayLabel, idx) => {
    const d = new Date(monday);
    d.setUTCDate(monday.getUTCDate() + idx);
    const dateStr = formatSqlDate(d);
    const entry = byDate.get(dateStr) || { totalSeconds: 0, breakdown: {} };
    const totalSeconds = Number(entry.totalSeconds) || 0;

    return {
      day: dayLabel,
      fullDay: fullNames[idx],
      date: dateStr,
      totalSeconds,
      minutes: Math.round((totalSeconds / 60) * 10) / 10,
      hours: Math.round((totalSeconds / 3600) * 100) / 100,
      breakdown: entry.breakdown
    };
  });
}

/**
 * Returns total accumulated study time across all days in numeric seconds and hours.
 */
export async function getTotalStudyTime(userId) {
  const row = await dbGet(
    `SELECT CAST(COALESCE(SUM(duration_seconds), 0) AS UNSIGNED) AS total_seconds
     FROM study_activity_logs
     WHERE user_id = ?`,
    [userId]
  );
  const totalSeconds = Number(row?.total_seconds) || 0;
  return {
    totalSeconds,
    totalMinutes: Math.round(totalSeconds / 60),
    totalHours: Math.round((totalSeconds / 3600) * 10) / 10
  };
}
