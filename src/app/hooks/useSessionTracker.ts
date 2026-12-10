import { useEffect, useId, useCallback } from "react";
import { studyTracker } from "../services/studyTracker";

export function useSessionTracker(feature: string = "general", referenceId?: string | number) {
  const hookId = useId();

  useEffect(() => {
    const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) return;

    const isShell = feature === "app_usage" || feature === "general";
    const isCourse = feature === "course" || feature === "course_lesson" || feature === "course-modules";

    studyTracker.registerActivity({
      id: `hook-${hookId}`,
      activityType: feature,
      courseId: isCourse && referenceId ? String(referenceId) : null,
      lessonId: feature === "lesson" && referenceId ? String(referenceId) : null,
      referenceId: referenceId ?? null,
      priority: isShell ? 1 : 2
    });

    return () => {
      studyTracker.unregisterActivity(`hook-${hookId}`);
    };
  }, [hookId, feature, referenceId]);

  const trackAction = useCallback((actionName?: string, meta?: { courseId?: string | null; lessonId?: string | null }) => {
    studyTracker.recordEngagement(actionName || feature, meta);
  }, [feature]);

  const trackPageVisit = useCallback((pageName?: string) => {
    studyTracker.recordEngagement(pageName || feature);
  }, [feature]);

  return {
    trackAction,
    trackPageVisit,
    sessionId: null,
    sessionData: null as { focusTime?: number; tasksCompleted?: number; qualityScore?: number } | null
  };
}
