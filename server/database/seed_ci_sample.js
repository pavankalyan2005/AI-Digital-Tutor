import { initDatabase, dbRun, dbGet, pool } from "../services/databaseService.js";
import { ALL_COURSE_TOPICS } from "../question_bank/course_definitions.js";
import { generateQuestionsForTopic } from "../question_bank/domain_generators.js";

/**
 * Idempotent CI seed script: initializes MySQL schema and populates starter courses,
 * modules, topics, and quiz questions ONLY when the courses table is empty.
 */
async function seedCiSample() {
  await initDatabase();

  const existing = await dbGet("SELECT COUNT(*) as cnt FROM courses");
  if ((existing?.cnt || 0) > 0) {
    console.log(`Database already has ${existing.cnt} courses; skipping CI seed.`);
    await pool.end();
    return;
  }

  const starterCourses = [
    ["python-full", "Python Programming", "Master Python from fundamentals to OOP, file handling, and async workflows.", "Python", "Programming", "Beginner", "8h 30m"],
    ["webdev-full", "Full-Stack Web Development", "HTML5, CSS3, JavaScript ES6+, React, Express APIs, and MySQL.", "Web Development", "Web Development", "Beginner", "12h 00m"],
    ["dsa-full", "Data Structures & Algorithms", "Arrays, Linked Lists, Trees, Graphs, Recursion, and Dynamic Programming.", "DSA", "Programming", "Intermediate", "10h 15m"],
    ["aiml-full", "AI & Machine Learning", "Python ML, Supervised/Unsupervised Learning, Neural Networks, and LLMs.", "AI/ML", "AI & Data Science", "Intermediate", "11h 45m"],
    ["sql-full", "Database Management & SQL", "Relational design, joins, indexing, transactions, and MySQL 8 performance.", "SQL", "Databases", "Beginner", "6h 20m"],
    ["react-full", "React & TypeScript Mastery", "Components, hooks, routing, state architecture, and TypeScript safety.", "React", "Web Development", "Intermediate", "7h 40m"],
    ["java-full", "Java Programming", "Core Java, JVM internals, OOP, Collections, and Stream API.", "Java", "Programming", "Beginner", "9h 10m"],
    ["cloud-full", "Cloud Computing & DevOps", "Docker containers, Linux networking, CI/CD pipelines, and deployments.", "Cloud & DevOps", "Cloud", "Intermediate", "7h 00m"]
  ];

  for (const [id, title, desc, skill, category, level, duration] of starterCourses) {
    await dbRun(
      "INSERT IGNORE INTO categories (name, color) VALUES (?, ?)",
      [category, "#7c3aed"]
    );
    const catRow = await dbGet("SELECT id FROM categories WHERE name = ?", [category]);
    await dbRun(
      "INSERT INTO courses (id, title, description, skill, category, category_id, thumbnail, modules_count, level, duration) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [id, title, desc, skill, category, catRow?.id || null, "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5", 2, level, duration]
    );
    await dbRun(
      "INSERT INTO modules (id, course_id, title, description, video_url, videoId, duration, video_duration, channel_name, level, price_type, language, `order`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [`${id}-m1`, id, `${title} — Lesson 1`, `Introduction & hands-on walkthrough for ${title}.`, "https://www.youtube.com/watch?v=rfscVS0vtbw", "rfscVS0vtbw", "45m", "45:00", "AI Digital Tutor", level, "Free", "English", 1]
    );
    await dbRun(
      "INSERT INTO modules (id, course_id, title, description, video_url, videoId, duration, video_duration, channel_name, level, price_type, language, `order`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [`${id}-m2`, id, `${title} — Lesson 2`, `Deep dive practice & applied exercises for ${title}.`, "https://www.youtube.com/watch?v=kqtD5dpn9C8", "kqtD5dpn9C8", "50m", "50:00", "AI Digital Tutor", level, "Free", "English", 2]
    );

    // Seed topic & questions (compact CI seed: ~30+ questions for python-full, ~6 per other starter course)
    const topics = (ALL_COURSE_TOPICS[id] || ["Core Fundamentals", "Practical Applications", "Advanced Patterns"]).slice(0, id === "python-full" ? 6 : 2);
    for (let t = 0; t < topics.length; t++) {
      const topicName = topics[t];
      const topicId = `${id}-t${t + 1}`;
      await dbRun(
        "INSERT IGNORE INTO course_topics (course_id, title, order_index, video_timestamp_seconds, notes_content) VALUES (?, ?, ?, ?, ?)",
        [id, topicName, t + 1, t * 300, `## ${topicName}\n\nKey notes and code patterns for ${topicName}.`]
      );
      const qRes = await dbRun(
        "INSERT INTO quizzes (course_id, session_title, topic_id, title, description, difficulty, pass_score, points) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [id, `Topic ${t + 1}: ${topicName}`, topicId, `${title} — ${topicName}`, `Practice quiz covering ${topicName}.`, "Mixed", 70, 50]
      );
      const quizId = qRes.lastID;
      let generated = [];
      try {
        generated = generateQuestionsForTopic(id, title, skill, topicId, topicName, t + 1, id === "python-full" ? 10 : 5) || [];
      } catch {}
      if (generated.length === 0) {
        generated = [{
          question: `Which concept accurately describes a primary principle of ${topicName}?`,
          option_a: `Structured modular implementation in ${skill}`,
          option_b: "Disabling input validation completely",
          option_c: "Hardcoding plain-text secrets",
          option_d: "Skipping error handling",
          correct_option: "A",
          explanation: `${topicName} emphasizes structured, maintainable logic in ${skill}.`,
          difficulty: "Beginner"
        }];
      }
      for (const q of generated) {
        await dbRun(
          `INSERT INTO quiz_questions (quiz_id, course_id, session_title, topic_id, topic, question, option_a, option_b, option_c, option_d, correct_option, explanation, difficulty, question_type, marks)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'mcq', 1)`,
          [
            quizId,
            id,
            `Topic ${t + 1}: ${topicName}`,
            topicId,
            topicName,
            q.question || `Core question on ${topicName}`,
            q.option_a || `Correct concept for ${topicName}`,
            q.option_b || "Incorrect approach A",
            q.option_c || "Incorrect approach B",
            q.option_d || "Incorrect approach C",
            q.correct_option || "A",
            q.explanation || "Correct!",
            q.difficulty || "Medium"
          ]
        );
      }
    }
  }

  console.log(`Seeded ${starterCourses.length} starter courses & quizzes into MySQL for CI tests.`);
  await pool.end();
}

seedCiSample().catch((err) => {
  console.error("CI seed failed:", err);
  process.exit(1);
});
