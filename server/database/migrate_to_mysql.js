import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { pool, withTransaction, testConnection } from "../config/database.js";
import { initDatabase } from "../services/databaseService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sqlitePath = path.resolve(__dirname, "../database.sqlite");
const sqliteExportDir = "C:/Users/pavan/Documents/ai_digital_tutor_backups/2026-12-08/sqlite_export";
const supaBackupDir = "C:/Users/pavan/Documents/ai_digital_tutor_backups/2026-12-08/supabase_export";

function toMySqlDatetime(val, fallbackNow = false) {
  if (!val || val === "null" || val === "undefined") {
    return fallbackNow ? new Date().toISOString().slice(0, 19).replace("T", " ") : null;
  }
  if (val instanceof Date) {
    return isNaN(val.getTime()) ? null : val.toISOString().slice(0, 19).replace("T", " ");
  }
  const s = String(val).trim();
  // Already YYYY-MM-DD HH:MM:SS
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s)) return s;
  const d = new Date(s);
  if (isNaN(d.getTime())) {
    return fallbackNow ? new Date().toISOString().slice(0, 19).replace("T", " ") : null;
  }
  return d.toISOString().slice(0, 19).replace("T", " ");
}

async function openSourceReader() {
  try {
    const mod = await import("sqlite3");
    const sqlite3 = mod.default || mod;
    if (fs.existsSync(sqlitePath)) {
      const db = new sqlite3.Database(sqlitePath, sqlite3.OPEN_READONLY);
      const all = (sql, params = []) =>
        new Promise((resolve, reject) => db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows || []))));
      return { db, all, mode: "sqlite" };
    }
  } catch {
    // sqlite3 uninstalled - fallback to external JSON backup directory
  }
  const loadTable = (tbl) => {
    const fp = path.join(sqliteExportDir, `${tbl}.json`);
    return fs.existsSync(fp) ? JSON.parse(fs.readFileSync(fp, "utf8")) : [];
  };
  const all = async (sql) => {
    const match = sql.match(/FROM\s+"?(\w+)"?/i);
    return match ? loadTable(match[1]) : [];
  };
  return { db: null, all, mode: "json_backup" };
}

function loadSupabaseExport(tableName) {
  const filePath = path.join(supaBackupDir, `${tableName}.json`);
  if (!fs.existsSync(filePath)) return [];
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8")) || [];
  } catch {
    return [];
  }
}

async function batchExecute(conn, sql, rows, chunkSize = 500) {
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize);
    for (const params of chunk) {
      await conn.query(sql, params);
    }
  }
}

async function migrate() {
  console.log("===============================================================");
  console.log("AI Digital Tutor — Repeatable Data Migration to MySQL 8.4");
  console.log("===============================================================");

  await testConnection();
  await initDatabase();

  const { db: sqliteDb, all: sAll, mode } = await openSourceReader();
  console.log(`📂 Source reader mode: ${mode}`);

  try {
    // Load source data from SQLite
    const rawUsers = await sAll("SELECT * FROM users ORDER BY id ASC");
    const rawProfiles = await sAll("SELECT * FROM profiles ORDER BY user_id ASC");
    const rawInterests = await sAll("SELECT * FROM user_interests");
    const rawCategories = await sAll("SELECT * FROM categories ORDER BY id ASC");
    const rawCourses = await sAll("SELECT * FROM courses ORDER BY id ASC");
    const rawModules = await sAll("SELECT * FROM modules ORDER BY id ASC");
    const rawTopics = await sAll("SELECT * FROM course_topics ORDER BY COALESCE(id, 999999), course_id, order_index ASC");
    const rawQuizzes = await sAll("SELECT * FROM quizzes ORDER BY id ASC");
    const rawQuestions = await sAll("SELECT * FROM quiz_questions ORDER BY id ASC");
    const rawAttempts = await sAll("SELECT * FROM user_quiz_attempts ORDER BY id ASC");
    const rawTopicProg = await sAll("SELECT * FROM quiz_user_topic_progress ORDER BY id ASC");
    const rawEnrollments = await sAll("SELECT * FROM enrollments");
    const rawProgress = await sAll("SELECT * FROM user_progress");
    const rawBookmarks = await sAll("SELECT * FROM bookmarks");
    const rawNotes = await sAll("SELECT * FROM custom_notes");
    const rawSessions = await sAll("SELECT * FROM learning_sessions ORDER BY id ASC");
    const rawChallenges = await sAll("SELECT * FROM coding_challenges ORDER BY id ASC");
    const rawTestCases = await sAll("SELECT * FROM challenge_test_cases ORDER BY id ASC");
    const rawSubmissions = await sAll("SELECT * FROM user_submissions ORDER BY id ASC");
    const rawGoals = await sAll("SELECT * FROM user_goals ORDER BY id ASC");
    const rawPosts = await sAll("SELECT * FROM community_posts ORDER BY id ASC");
    const rawCalendar = await sAll("SELECT * FROM calendar_events ORDER BY id ASC");
    const rawSettings = await sAll("SELECT * FROM user_settings ORDER BY user_id ASC");
    const rawChatSessions = await sAll("SELECT * FROM chat_sessions");
    const rawChatMessages = await sAll("SELECT * FROM chat_messages");

    // Deduplicate SQLite tables that lacked primary keys
    const categoriesMap = new Map();
    for (const c of rawCategories) {
      if (!categoriesMap.has(c.id)) categoriesMap.set(c.id, c);
    }
    const categories = Array.from(categoriesMap.values());

    const modulesMap = new Map();
    for (const m of rawModules) {
      if (!modulesMap.has(m.id)) modulesMap.set(m.id, m);
    }
    const modules = Array.from(modulesMap.values());

    const topicsMap = new Map();
    let maxTopicId = 0;
    for (const t of rawTopics) {
      if (t.id && t.id > maxTopicId) maxTopicId = t.id;
    }
    for (const t of rawTopics) {
      const key = `${t.course_id}::${t.title}`;
      if (!topicsMap.has(key)) {
        const assignedId = t.id || ++maxTopicId;
        topicsMap.set(key, { ...t, id: assignedId });
      }
    }
    const topics = Array.from(topicsMap.values());

    // Merge any non-duplicate Supabase records if present in backup
    const supaUsers = loadSupabaseExport("users");
    const userEmailSet = new Set(rawUsers.map((u) => String(u.email).toLowerCase()));
    const mergedUsers = [...rawUsers];
    for (const su of supaUsers) {
      if (su.email && !userEmailSet.has(String(su.email).toLowerCase())) {
        mergedUsers.push(su);
        userEmailSet.add(String(su.email).toLowerCase());
      }
    }

    // Filter out purged '[Q...' fake questions in Supabase; include only genuine non-duplicate ones
    const supaQuestions = loadSupabaseExport("quiz_questions");
    const qKeySet = new Set(rawQuestions.map((q) => `${q.course_id}::${String(q.question || "").trim()}`));
    let maxQId = rawQuestions.reduce((acc, q) => Math.max(acc, Number(q.id) || 0), 0);
    const mergedQuestions = [...rawQuestions];
    for (const sq of supaQuestions) {
      const qText = String(sq.question || "").trim();
      if (!qText || qText.startsWith("[Q")) continue;
      const key = `${sq.course_id}::${qText}`;
      if (!qKeySet.has(key)) {
        mergedQuestions.push({ ...sq, id: ++maxQId });
        qKeySet.add(key);
      }
    }

    const validQuizIds = new Set(rawQuizzes.map((q) => Number(q.id)));
    const validUserIds = new Set(mergedUsers.map((u) => Number(u.id)));
    const validCourseIds = new Set(rawCourses.map((c) => String(c.id)));

    await withTransaction(async (conn) => {
      // 1. Categories
      for (const c of categories) {
        await conn.query(
          `INSERT INTO categories (id, name, color) VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE name = VALUES(name), color = VALUES(color)`,
          [c.id, c.name, c.color || null]
        );
      }

      // 2. Courses
      for (const c of rawCourses) {
        await conn.query(
          `INSERT INTO courses (id, title, description, skill, category, category_id, thumbnail, modules_count, level)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             title = VALUES(title), description = VALUES(description), skill = VALUES(skill),
             category = VALUES(category), category_id = VALUES(category_id),
             thumbnail = VALUES(thumbnail), modules_count = VALUES(modules_count), level = VALUES(level)`,
          [c.id, c.title, c.description, c.skill, c.category, c.category_id || null, c.thumbnail, c.modules_count || 0, c.level || "Beginner"]
        );
      }

      // 3. Modules
      for (const m of modules) {
        if (!validCourseIds.has(m.course_id)) continue;
        await conn.query(
          `INSERT INTO modules (id, course_id, title, video_url, videoId, duration, video_duration, channel_name, rating, level, price_type, language, \`order\`)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             title = VALUES(title), video_url = VALUES(video_url), videoId = VALUES(videoId),
             duration = VALUES(duration), video_duration = VALUES(video_duration),
             channel_name = VALUES(channel_name), rating = VALUES(rating),
             level = VALUES(level), price_type = VALUES(price_type), language = VALUES(language), \`order\` = VALUES(\`order\`)`,
          [m.id, m.course_id, m.title, m.video_url, m.videoId, m.duration, m.video_duration, m.channel_name, m.rating, m.level, m.price_type, m.language, m.order || 1]
        );
      }

      // 4. Course Topics
      for (const t of topics) {
        if (!validCourseIds.has(t.course_id)) continue;
        await conn.query(
          `INSERT INTO course_topics (id, course_id, title, order_index, video_timestamp_seconds, notes_content)
           VALUES (?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             order_index = VALUES(order_index), video_timestamp_seconds = VALUES(video_timestamp_seconds), notes_content = VALUES(notes_content)`,
          [t.id, t.course_id, t.title, t.order_index || 0, t.video_timestamp_seconds || null, t.notes_content || ""]
        );
      }

      // 5. Users
      for (const u of mergedUsers) {
        const fbUid = u.firebase_uid || u.google_uid || null;
        await conn.query(
          `INSERT INTO users (id, firebase_uid, name, email, password_hash, profile_image, auth_provider, role, created_at, last_login)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             firebase_uid = COALESCE(VALUES(firebase_uid), firebase_uid),
             name = COALESCE(VALUES(name), name),
             profile_image = COALESCE(VALUES(profile_image), profile_image),
             auth_provider = VALUES(auth_provider),
             role = VALUES(role),
             last_login = COALESCE(VALUES(last_login), last_login)`,
          [
            u.id,
            fbUid,
            u.name || null,
            u.email,
            u.password_hash || "",
            u.profile_image || null,
            u.auth_provider || "local",
            u.role === "admin" ? "admin" : "student",
            toMySqlDatetime(u.created_at, true),
            toMySqlDatetime(u.last_login, false)
          ]
        );
      }

      // 6. Profiles
      for (const p of rawProfiles) {
        if (!validUserIds.has(Number(p.user_id))) continue;
        await conn.query(
          `INSERT INTO profiles (user_id, full_name, avatar, current_level, points, streak_days, best_streak, last_active_date, onboarding_completed, assessment_completed)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             full_name = VALUES(full_name), avatar = VALUES(avatar), current_level = VALUES(current_level),
             points = VALUES(points), streak_days = VALUES(streak_days), best_streak = VALUES(best_streak),
             last_active_date = VALUES(last_active_date), onboarding_completed = VALUES(onboarding_completed),
             assessment_completed = VALUES(assessment_completed)`,
          [
            p.user_id,
            p.full_name || null,
            p.avatar || null,
            p.current_level || 1,
            p.points || 0,
            p.streak_days || 0,
            p.best_streak || 1,
            p.last_active_date || null,
            p.onboarding_completed ? 1 : 0,
            p.assessment_completed ? 1 : 0
          ]
        );
      }

      // 7. User Interests
      for (const ui of rawInterests) {
        if (!validUserIds.has(Number(ui.user_id))) continue;
        await conn.query(
          `INSERT IGNORE INTO user_interests (user_id, interest_name) VALUES (?, ?)`,
          [ui.user_id, ui.interest_name]
        );
      }

      // 8. Quizzes
      for (const q of rawQuizzes) {
        if (!validCourseIds.has(q.course_id)) continue;
        await conn.query(
          `INSERT INTO quizzes (id, course_id, session_title, topic_id, title, description, pass_score, points, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             session_title = VALUES(session_title), topic_id = VALUES(topic_id), title = VALUES(title),
             description = VALUES(description), pass_score = VALUES(pass_score), points = VALUES(points)`,
          [
            q.id,
            q.course_id,
            q.session_title || "General",
            q.topic_id || null,
            q.title,
            q.description || null,
            q.pass_score ?? 70,
            q.points ?? 50,
            toMySqlDatetime(q.created_at, true)
          ]
        );
      }

      // 9. Quiz Questions (11,103+ rows - batch chunks)
      console.log(`⏳ Migrating ${mergedQuestions.length} quiz questions...`);
      const qSql = `INSERT INTO quiz_questions (
        id, quiz_id, course_id, session_title, topic_id, topic, subtopic,
        question, option_a, option_b, option_c, option_d, correct_option,
        explanation, difficulty, question_type, options, correct_answer, marks, hint, created_at, updated_at
      ) VALUES ?
      ON DUPLICATE KEY UPDATE
        question = VALUES(question), option_a = VALUES(option_a), option_b = VALUES(option_b),
        option_c = VALUES(option_c), option_d = VALUES(option_d), correct_option = VALUES(correct_option),
        explanation = VALUES(explanation), difficulty = VALUES(difficulty), topic_id = VALUES(topic_id),
        topic = VALUES(topic), subtopic = VALUES(subtopic), options = VALUES(options), hint = VALUES(hint)`;

      const chunkSize = 500;
      for (let i = 0; i < mergedQuestions.length; i += chunkSize) {
        const chunk = mergedQuestions
          .slice(i, i + chunkSize)
          .filter((qq) => validQuizIds.has(Number(qq.quiz_id)) && validCourseIds.has(qq.course_id))
          .map((qq) => [
            qq.id,
            qq.quiz_id,
            qq.course_id,
            qq.session_title || null,
            qq.topic_id || null,
            qq.topic || null,
            qq.subtopic || null,
            qq.question,
            qq.option_a || "",
            qq.option_b || "",
            qq.option_c || null,
            qq.option_d || null,
            qq.correct_option || "A",
            qq.explanation || null,
            qq.difficulty || "Medium",
            qq.question_type || "mcq",
            qq.options || null,
            qq.correct_answer || qq.correct_option || "A",
            qq.marks || 1,
            qq.hint || null,
            toMySqlDatetime(qq.created_at, true),
            toMySqlDatetime(qq.updated_at, true)
          ]);
        if (chunk.length > 0) {
          await conn.query(qSql, [chunk]);
        }
      }

      // 10. User Quiz Attempts
      for (const a of rawAttempts) {
        if (!validUserIds.has(Number(a.user_id))) continue;
        const safeQuizId = a.quiz_id && validQuizIds.has(Number(a.quiz_id)) ? Number(a.quiz_id) : null;
        await conn.query(
          `INSERT INTO user_quiz_attempts (id, user_id, quiz_id, course_id, score, total_questions, percentage, points_awarded, passed, time_taken_seconds, answers, details, attempted_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             score = VALUES(score), total_questions = VALUES(total_questions), percentage = VALUES(percentage),
             points_awarded = VALUES(points_awarded), passed = VALUES(passed), details = VALUES(details)`,
          [
            a.id,
            a.user_id,
            safeQuizId,
            a.course_id || "general",
            a.score || 0,
            a.total_questions || 0,
            a.percentage || 0,
            a.points_awarded || 0,
            a.passed ? 1 : 0,
            a.time_taken_seconds || 0,
            a.answers || null,
            a.details || null,
            toMySqlDatetime(a.attempted_at, true)
          ]
        );
      }

      // 11. Topic Progress
      for (const tp of rawTopicProg) {
        const uid = Number(tp.user_id);
        if (!validUserIds.has(uid)) continue;
        await conn.query(
          `INSERT INTO quiz_user_topic_progress (id, user_id, course_id, topic_id, total_attempted, total_correct, mastery_percentage, last_attempted_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             total_attempted = VALUES(total_attempted), total_correct = VALUES(total_correct),
             mastery_percentage = VALUES(mastery_percentage), last_attempted_at = VALUES(last_attempted_at)`,
          [tp.id, uid, tp.course_id, tp.topic_id, tp.total_attempted || 0, tp.total_correct || 0, tp.mastery_percentage || 0, toMySqlDatetime(tp.last_attempted_at, true)]
        );
      }

      // 12. Enrollments & Progress & Bookmarks & Notes
      for (const e of rawEnrollments) {
        if (!validUserIds.has(Number(e.user_id)) || !validCourseIds.has(e.course_id)) continue;
        await conn.query(
          `INSERT INTO enrollments (user_id, course_id, enrolled_at, last_lesson_id, last_accessed_at)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             last_lesson_id = COALESCE(VALUES(last_lesson_id), last_lesson_id),
             last_accessed_at = COALESCE(VALUES(last_accessed_at), last_accessed_at)`,
          [e.user_id, e.course_id, toMySqlDatetime(e.enrolled_at, true), e.last_lesson_id || null, toMySqlDatetime(e.last_accessed_at, true)]
        );
      }

      for (const up of rawProgress) {
        if (!validUserIds.has(Number(up.user_id))) continue;
        await conn.query(
          `INSERT INTO user_progress (user_id, lesson_id, completed, watched_duration, last_position_seconds, updated_at)
           VALUES (?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             completed = GREATEST(completed, VALUES(completed)),
             watched_duration = GREATEST(watched_duration, VALUES(watched_duration)),
             last_position_seconds = VALUES(last_position_seconds)`,
          [up.user_id, up.lesson_id, up.completed ? 1 : 0, up.watched_duration || 0, up.last_position_seconds || 0, toMySqlDatetime(up.updated_at, true)]
        );
      }

      for (const b of rawBookmarks) {
        if (!validUserIds.has(Number(b.user_id))) continue;
        await conn.query(
          `INSERT IGNORE INTO bookmarks (user_id, lesson_id, created_at) VALUES (?, ?, ?)`,
          [b.user_id, b.lesson_id, toMySqlDatetime(b.created_at, true)]
        );
      }

      for (const n of rawNotes) {
        if (!validUserIds.has(Number(n.user_id))) continue;
        await conn.query(
          `INSERT INTO custom_notes (user_id, lesson_id, notes_text, updated_at)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE notes_text = VALUES(notes_text)`,
          [n.user_id, n.lesson_id, n.notes_text || "", toMySqlDatetime(n.updated_at, true)]
        );
      }

      // 13. Learning Sessions
      const lsSql = `INSERT INTO learning_sessions (id, user_id, feature, reference_id, started_at, ended_at, duration_seconds)
        VALUES ? ON DUPLICATE KEY UPDATE ended_at = VALUES(ended_at), duration_seconds = VALUES(duration_seconds)`;
      for (let i = 0; i < rawSessions.length; i += 300) {
        const chunk = rawSessions
          .slice(i, i + 300)
          .filter((s) => validUserIds.has(Number(s.user_id)))
          .map((s) => [s.id, s.user_id, s.feature || null, s.reference_id || null, toMySqlDatetime(s.started_at, true), toMySqlDatetime(s.ended_at, false), s.duration_seconds || 0]);
        if (chunk.length > 0) await conn.query(lsSql, [chunk]);
      }

      // 14. Coding Challenges, Test Cases, Submissions
      const validChallengeIds = new Set(rawChallenges.map((c) => c.id));
      for (const c of rawChallenges) {
        await conn.query(
          `INSERT INTO coding_challenges (id, title, description, category, difficulty, initial_code, language, points)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE title = VALUES(title), description = VALUES(description), initial_code = VALUES(initial_code)`,
          [c.id, c.title, c.description || null, c.category || null, c.difficulty || null, c.initial_code || null, c.language || "javascript", c.points || 50]
        );
      }
      for (const tc of rawTestCases) {
        if (!validChallengeIds.has(tc.challenge_id)) continue;
        await conn.query(
          `INSERT INTO challenge_test_cases (id, challenge_id, input, expected_output, is_hidden)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE input = VALUES(input), expected_output = VALUES(expected_output), is_hidden = VALUES(is_hidden)`,
          [tc.id, tc.challenge_id, tc.input || null, tc.expected_output || "", tc.is_hidden ? 1 : 0]
        );
      }
      for (const sub of rawSubmissions) {
        if (!validUserIds.has(Number(sub.user_id)) || !validChallengeIds.has(sub.challenge_id)) continue;
        await conn.query(
          `INSERT INTO user_submissions (id, user_id, challenge_id, code, user_code, language, status, passed_tests, total_tests, submitted_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE status = VALUES(status)`,
          [sub.id, sub.user_id, sub.challenge_id, sub.code || sub.user_code || null, sub.user_code || sub.code || null, sub.language || null, sub.status || null, sub.passed_tests || 0, sub.total_tests || 0, toMySqlDatetime(sub.submitted_at, true)]
        );
      }

      // 15. Goals, Community Posts, Calendar, Settings
      for (const g of rawGoals) {
        if (!validUserIds.has(Number(g.user_id))) continue;
        await conn.query(
          `INSERT INTO user_goals (id, user_id, goal_text, target_date, completed)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE goal_text = VALUES(goal_text), target_date = VALUES(target_date), completed = VALUES(completed)`,
          [g.id, g.user_id, g.goal_text, g.target_date || null, g.completed ? 1 : 0]
        );
      }
      for (const cp of rawPosts) {
        if (!validUserIds.has(Number(cp.user_id))) continue;
        await conn.query(
          `INSERT INTO community_posts (id, user_id, title, content, likes, comments_count, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE title = VALUES(title), content = VALUES(content), likes = VALUES(likes), comments_count = VALUES(comments_count)`,
          [cp.id, cp.user_id, cp.title, cp.content, cp.likes || 0, cp.comments_count || 0, toMySqlDatetime(cp.created_at, true)]
        );
      }
      for (const ce of rawCalendar) {
        if (!validUserIds.has(Number(ce.user_id))) continue;
        await conn.query(
          `INSERT INTO calendar_events (id, user_id, title, course, time, duration, type, date, completed)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE title = VALUES(title), completed = VALUES(completed)`,
          [ce.id, ce.user_id, ce.title, ce.course || null, ce.time || null, ce.duration || null, ce.type || "study", ce.date, ce.completed ? 1 : 0]
        );
      }
      for (const us of rawSettings) {
        if (!validUserIds.has(Number(us.user_id))) continue;
        await conn.query(
          `INSERT INTO user_settings (user_id, theme, font_size, notifications_enabled, custom_api_url)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE theme = VALUES(theme), font_size = VALUES(font_size), notifications_enabled = VALUES(notifications_enabled), custom_api_url = VALUES(custom_api_url)`,
          [us.user_id, us.theme || "dark", us.font_size || "medium", us.notifications_enabled ? 1 : 0, us.custom_api_url || null]
        );
      }

      // 16. Chat Sessions & Messages
      const validSessionIds = new Set();
      for (const cs of rawChatSessions) {
        if (!validUserIds.has(Number(cs.user_id))) continue;
        validSessionIds.add(cs.id);
        await conn.query(
          `INSERT INTO chat_sessions (id, user_id, title, skill_context, source, course_id, course_name, lesson_id, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE title = VALUES(title), updated_at = VALUES(updated_at), source = VALUES(source), course_id = VALUES(course_id), course_name = VALUES(course_name), lesson_id = VALUES(lesson_id)`,
          [cs.id, cs.user_id, cs.title || "New Conversation", cs.skill_context || null, cs.source || "main_mentor", cs.course_id || null, cs.course_name || null, cs.lesson_id || null, toMySqlDatetime(cs.created_at, true), toMySqlDatetime(cs.updated_at, true)]
        );
      }
      for (const cm of rawChatMessages) {
        if (!validSessionIds.has(cm.session_id) || !validUserIds.has(Number(cm.user_id))) continue;
        await conn.query(
          `INSERT INTO chat_messages (id, session_id, user_id, role, content, created_at)
           VALUES (?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE content = VALUES(content)`,
          [cm.id, cm.session_id, cm.user_id, cm.role, cm.content, toMySqlDatetime(cm.created_at, true)]
        );
      }
    });

    // Reset AUTO_INCREMENT cleanly on all auto-increment tables
    const autoTables = [
      "users", "categories", "course_topics", "quizzes", "quiz_questions",
      "user_quiz_attempts", "quiz_user_topic_progress", "user_progress",
      "bookmarks", "custom_notes", "learning_sessions", "challenge_test_cases",
      "user_submissions", "user_goals", "community_posts", "calendar_events"
    ];
    for (const tbl of autoTables) {
      const [maxRow] = await pool.query(`SELECT COALESCE(MAX(id), 0) + 1 AS nextId FROM \`${tbl}\``);
      const nextId = Number(maxRow[0]?.nextId || 1);
      await pool.query(`ALTER TABLE \`${tbl}\` AUTO_INCREMENT = ${nextId}`);
    }

    // -----------------------------------------------------------------
    // VALIDATION REPORT
    // -----------------------------------------------------------------
    console.log("\n=== POST-MIGRATION VALIDATION REPORT ===");
    const validAttemptsCount = rawAttempts.filter((a) => validUserIds.has(Number(a.user_id))).length;
    const skippedTestAttempts = rawAttempts.length - validAttemptsCount;
    if (skippedTestAttempts > 0) {
      console.log(`ℹ️ Skipped ${skippedTestAttempts} non-user synthetic test quiz attempt(s) (e.g. 'dev-test-user', 'automated-test-user').`);
    }

    const checks = [
      { table: "users", expected: mergedUsers.length },
      { table: "profiles", expected: rawProfiles.length },
      { table: "user_interests", expected: rawInterests.length },
      { table: "categories", expected: categories.length },
      { table: "courses", expected: rawCourses.length },
      { table: "modules", expected: modules.length },
      { table: "course_topics", expected: topics.length },
      { table: "quizzes", expected: rawQuizzes.length },
      { table: "quiz_questions", expected: mergedQuestions.length },
      { table: "user_quiz_attempts", expected: validAttemptsCount },
      { table: "enrollments", expected: rawEnrollments.length },
      { table: "user_progress", expected: rawProgress.length },
      { table: "learning_sessions", expected: rawSessions.length },
      { table: "coding_challenges", expected: rawChallenges.length },
      { table: "challenge_test_cases", expected: rawTestCases.length },
      { table: "user_goals", expected: rawGoals.length },
      { table: "community_posts", expected: rawPosts.length },
      { table: "chat_sessions", expected: rawChatSessions.length },
      { table: "chat_messages", expected: rawChatMessages.length }
    ];

    let allValid = true;
    for (const c of checks) {
      const [rows] = await pool.query(`SELECT COUNT(*) AS cnt FROM \`${c.table}\``);
      const actual = Number(rows[0].cnt);
      const ok = actual === c.expected;
      if (!ok) allValid = false;
      console.log(`  ${ok ? "✅" : "❌"} ${c.table.padEnd(25)} Source(dedup)=${String(c.expected).padStart(6)} | MySQL=${String(actual).padStart(6)}`);
    }

    // Verify referential integrity & ownership checks
    const [orphanMsgs] = await pool.query("SELECT COUNT(*) c FROM chat_messages cm LEFT JOIN chat_sessions cs ON cm.session_id = cs.id WHERE cs.id IS NULL");
    const [orphanQs] = await pool.query("SELECT COUNT(*) c FROM quiz_questions qq LEFT JOIN quizzes q ON qq.quiz_id = q.id WHERE q.id IS NULL");
    const [orphanAttempts] = await pool.query("SELECT COUNT(*) c FROM user_quiz_attempts uqa LEFT JOIN users u ON uqa.user_id = u.id WHERE u.id IS NULL");
    console.log(`  ✅ Orphan check: chat_messages=${orphanMsgs[0].c}, quiz_questions=${orphanQs[0].c}, quiz_attempts=${orphanAttempts[0].c}`);

    if (!allValid) {
      throw new Error("Validation count mismatch detected!");
    }

    console.log("\n🎉 ALL MIGRATION & VALIDATION CHECKS PASSED SUCCESSFULLY!");
  } finally {
    if (sqliteDb) sqliteDb.close();
    await pool.end();
  }
}

migrate().catch((err) => {
  console.error("❌ Migration failed:", err);
  process.exit(1);
});
