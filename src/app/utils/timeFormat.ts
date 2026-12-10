/**
 * Formats a duration in seconds into a clear human-readable label:
 * - < 60s -> "30 seconds"
 * - 1..59 min -> "15 min", "45 min"
 * - >= 60 min -> "1 hr 20 min", "2 hr"
 */
export function formatStudyDuration(totalSecondsInput: number, zeroLabel = "0 min"): string {
  const totalSeconds = Math.max(0, Math.floor(Number(totalSecondsInput) || 0));
  if (totalSeconds === 0) return zeroLabel;

  if (totalSeconds < 60) {
    return `${totalSeconds} second${totalSeconds === 1 ? "" : "s"}`;
  }

  const totalMinutes = Math.floor(totalSeconds / 60);
  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }

  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;
  if (remainingMinutes === 0) {
    return `${hours} hr`;
  }
  return `${hours} hr ${remainingMinutes} min`;
}

/**
 * Formats Y-axis tick values (in minutes) cleanly on the Weekly Learning Activity chart.
 */
export function formatAxisMinutes(minutesInput: number): string {
  const mins = Math.max(0, Math.round(Number(minutesInput) || 0));
  if (mins === 0) return "0m";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem === 0 ? `${hrs}h` : `${hrs}h${rem}m`;
}

/**
 * Returns the student's current local calendar date in YYYY-MM-DD format.
 */
export function getClientLocalDateStr(d: Date = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
