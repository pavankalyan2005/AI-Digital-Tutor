import { pool, withTransaction } from "../config/database.js";
import { initDatabase } from "../services/databaseService.js";

function toLocalDateStr(dateInput) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(d.getTime())) return new Date().toLocaleDateString("en-CA");
  return d.toLocaleDateString("en-CA");
}

function toMySqlDatetime(ms) {
  return new Date(ms).toISOString().slice(0, 19).replace("T", " ");
}

function mapLegacyFeature(feature) {
  const f = String(feature || "general").toLowerCase();
  if (f === "course" || f === "course-modules") return "course_lesson";
  if (f === "lesson") return "course_video";
  if (f === "ai_chat") return "ai_mentor";
  if (f === "quiz") return "quiz";
  if (f === "coding_arena" || f === "debugging" || f === "daily_challenges") return "coding_exercise";
  if (f === "notes") return "course_material";
  if (f === "app_usage") return "general";
  return f.slice(0, 64);
}

/**
 * Merges overlapping time intervals [start, end] in milliseconds
 * so concurrent app_usage + feature sessions are never double-counted.
 */
function mergeIntervals(intervals) {
  if (!intervals || intervals.length === 0) return [];
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const merged = [sorted[0].slice()];
  for (let i = 1; i < sorted.length; i++) {
    const [start, end] = sorted[i];
    const last = merged[merged.length - 1];
    if (start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}

export async function reconstructHistoricalStudyTime() {
  await initDatabase();

  // Add audit columns on legacy learning_sessions without deleting any data
  const [cols] = await pool.query("SHOW COLUMNS FROM learning_sessions");
  const colNames = new Set(cols.map((c) => c.Field));
  if (!colNames.has("is_corrupted")) {
    await pool.query("ALTER TABLE learning_sessions ADD COLUMN is_corrupted TINYINT(1) NOT NULL DEFAULT 0");
  }
  if (!colNames.has("audit_note")) {
    await pool.query("ALTER TABLE learning_sessions ADD COLUMN audit_note VARCHAR(255) NULL");
  }

  const [rows] = await pool.query(
    `SELECT ls.* FROM learning_sessions ls
     INNER JOIN users u ON ls.user_id = u.id
     ORDER BY ls.user_id ASC, ls.started_at ASC`
  );

  // Group intervals by (user_id, localDate)
  const userDaily = new Map();
  let corruptedCount = 0;

  for (const r of rows) {
    const dur = Number(r.duration_seconds) || 0;
    const startMs = new Date(r.started_at).getTime();

    if (isNaN(startMs) || dur <= 0 || dur > 14400) {
      corruptedCount++;
      const reason =
        dur <= 0
          ? "Zero or negative unclosed session"
          : "Exceeds 4h runaway cap; flagged during historical reconstruction";
      await pool.query("UPDATE learning_sessions SET is_corrupted = 1, audit_note = ? WHERE id = ?", [reason, r.id]);
      continue;
    }

    const endMs = startMs + dur * 1000;
    const localDate = toLocalDateStr(startMs);
    const key = `${r.user_id}::${localDate}`;

    if (!userDaily.has(key)) {
      userDaily.set(key, {
        userId: r.user_id,
        date: localDate,
        intervals: [],
        firstStartMs: startMs,
        lastEndMs: endMs,
        featureCounts: {}
      });
    }

    const bucket = userDaily.get(key);
    bucket.intervals.push([startMs, endMs]);
    bucket.firstStartMs = Math.min(bucket.firstStartMs, startMs);
    bucket.lastEndMs = Math.max(bucket.lastEndMs, endMs);

    const actType = mapLegacyFeature(r.feature);
    bucket.featureCounts[actType] = (bucket.featureCounts[actType] || 0) + dur;
  }

  let reconstructedDays = 0;
  let totalReconstructedSeconds = 0;

  await withTransaction(async (conn) => {
    for (const [, bucket] of userDaily.entries()) {
      const merged = mergeIntervals(bucket.intervals);
      const totalSeconds = merged.reduce((sum, [s, e]) => sum + Math.round((e - s) / 1000), 0);
      if (totalSeconds <= 0) continue;

      // Pick dominant non-general activity if available
      const sortedActivities = Object.entries(bucket.featureCounts).sort((a, b) => {
        if (a[0] === "general" && b[0] !== "general") return 1;
        if (b[0] === "general" && a[0] !== "general") return -1;
        return b[1] - a[1];
      });
      const primaryActivity = sortedActivities[0]?.[0] || "general";

      const clientKey = `hist-${bucket.userId}-${bucket.date}`;
      const hbKey = `hist-log-${bucket.userId}-${bucket.date}`;

      await conn.query(
        `INSERT INTO study_sessions
          (user_id, activity_type, started_at, last_heartbeat_at, ended_at, active_duration_seconds, last_heartbeat_seq, status, activity_date, client_session_key)
         VALUES (?, ?, ?, ?, ?, ?, 1, 'ended', ?, ?)
         ON DUPLICATE KEY UPDATE
           active_duration_seconds = VALUES(active_duration_seconds),
           activity_type = VALUES(activity_type),
           ended_at = VALUES(ended_at)`,
        [
          bucket.userId,
          primaryActivity,
          toMySqlDatetime(bucket.firstStartMs),
          toMySqlDatetime(bucket.lastEndMs),
          toMySqlDatetime(bucket.lastEndMs),
          totalSeconds,
          bucket.date,
          clientKey
        ]
      );

      const [sessRows] = await conn.query(
        "SELECT id FROM study_sessions WHERE client_session_key = ?",
        [clientKey]
      );
      const sessionId = sessRows[0]?.id;
      if (sessionId) {
        await conn.query(
          `INSERT INTO study_activity_logs
            (user_id, session_id, activity_type, activity_date, duration_seconds, heartbeat_key)
           VALUES (?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             duration_seconds = VALUES(duration_seconds),
             activity_type = VALUES(activity_type)`,
          [bucket.userId, sessionId, primaryActivity, bucket.date, totalSeconds, hbKey]
        );
      }

      reconstructedDays++;
      totalReconstructedSeconds += totalSeconds;
    }
  });

  console.log("===============================================================");
  console.log("Historical Study Time Reconstruction Complete");
  console.log(`  Processed legacy learning_sessions rows : ${rows.length}`);
  console.log(`  Flagged invalid/zero rows (preserved)   : ${corruptedCount}`);
  console.log(`  Reconstructed clean user-days           : ${reconstructedDays}`);
  console.log(`  Total clean study time                  : ${Math.round(totalReconstructedSeconds / 60)} min (${(totalReconstructedSeconds / 3600).toFixed(2)} hrs)`);
  console.log("===============================================================");
}

if (process.argv[1] && process.argv[1].endsWith("migrate_study_history.js")) {
  reconstructHistoricalStudyTime()
    .then(async () => {
      await pool.end();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error("❌ Reconstruction failed:", err);
      await pool.end();
      process.exit(1);
    });
}
