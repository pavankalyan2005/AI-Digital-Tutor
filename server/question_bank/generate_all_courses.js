import { ALL_COURSE_TOPICS } from './course_definitions.js';
import { generateQuestionsForTopic } from './domain_generators.js';
import { dbRun, dbGet, pool } from '../services/databaseService.js';

const runQuery = dbRun;
const getQuery = dbGet;

async function seedQuestionBank() {
  console.log("=== AI Digital Tutor — Question Bank Generator & Seeder ===");
  console.log("Starting generation of at least 200 validated questions per course across all 52 courses...\n");

  const courseIds = Object.keys(ALL_COURSE_TOPICS);
  console.log(`Loaded ${courseIds.length} course definitions.`);

  // 1. Get max quiz_id and max question_id from database
  const maxQzRow = await getQuery("SELECT MAX(id) as maxId FROM quizzes");
  let nextQuizId = (maxQzRow?.maxId || 0) + 1;

  const maxQqRow = await getQuery("SELECT MAX(id) as maxId FROM quiz_questions");
  let nextQuestionId = (maxQqRow?.maxId || 0) + 1;

  let totalQuestionsInserted = 0;
  let totalQuizzesCreated = 0;

  for (const courseId of courseIds) {
    const topics = ALL_COURSE_TOPICS[courseId];
    const courseRow = await getQuery("SELECT title, skill, category FROM courses WHERE id = ?", [courseId]);
    const courseTitle = courseRow?.title || courseId;
    const skill = courseRow?.skill || "Technical";

    // Check existing distinct questions for this course
    const existingCountRow = await getQuery(
      "SELECT COUNT(DISTINCT question) as count FROM quiz_questions WHERE course_id = ?",
      [courseId]
    );
    const existingCount = existingCountRow?.count || 0;

    // Check if we need to purge fake repetitive questions (e.g. questions starting with "[Q")
    const fakeRow = await getQuery(
      "SELECT COUNT(*) as count FROM quiz_questions WHERE course_id = ? AND question LIKE '[Q%'",
      [courseId]
    );
    if (fakeRow?.count > 0) {
      console.log(`Cleaning ${fakeRow.count} fake repetitive questions from course: ${courseId}...`);
      await runQuery("DELETE FROM quiz_questions WHERE course_id = ? AND question LIKE '[Q%'", [courseId]);
    }

    // Clean duplicate session quizzes for this course
    await runQuery(`
      DELETE q1 FROM quizzes q1
      INNER JOIN quizzes q2
      WHERE q1.course_id = ? AND q2.course_id = ?
        AND q1.session_title = q2.session_title AND q1.id > q2.id
    `, [courseId, courseId]);

    const refreshedCountRow = await getQuery(
      "SELECT COUNT(DISTINCT question) as count FROM quiz_questions WHERE course_id = ?",
      [courseId]
    );
    let currentQuestionsCount = refreshedCountRow?.count || 0;

    const neededQuestions = Math.max(0, 210 - currentQuestionsCount);
    console.log(`Course [${courseId}]: currently has ${currentQuestionsCount} questions. Generating ~${Math.max(neededQuestions, 200)} validated questions...`);

    // Target ~21 questions per topic across the 10 topics = 210 questions
    const questionsPerTopic = Math.ceil(Math.max(210, neededQuestions) / topics.length);

    for (let tIdx = 0; tIdx < topics.length; tIdx++) {
      const topicName = topics[tIdx];
      const topicId = `${courseId}-t${tIdx + 1}`;
      const sessionTitle = `Topic ${tIdx + 1}: ${topicName}`;

      // Find or create quiz record for this topic
      let quiz = await getQuery(
        "SELECT id FROM quizzes WHERE course_id = ? AND (session_title = ? OR title = ?) LIMIT 1",
        [courseId, sessionTitle, sessionTitle]
      );
      let quizId;
      if (!quiz) {
        await runQuery(
          "INSERT INTO quizzes (id, course_id, session_title, title, description, pass_score, points, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())",
          [
            nextQuizId,
            courseId,
            sessionTitle,
            `${courseTitle} — ${topicName}`,
            `Master key concepts, practical scenarios and problem-solving in ${topicName}.`,
            70,
            100
          ]
        );
        quizId = nextQuizId++;
        totalQuizzesCreated++;
      } else {
        quizId = quiz.id;
      }

      // Generate distinct questions for this topic
      const generatedQuestions = generateQuestionsForTopic(
        courseId,
        courseTitle,
        skill,
        topicId,
        topicName,
        tIdx + 1,
        questionsPerTopic
      );

      for (const q of generatedQuestions) {
        // Prevent duplicate questions within the course
        const duplicate = await getQuery(
          "SELECT id FROM quiz_questions WHERE course_id = ? AND question = ? LIMIT 1",
          [courseId, q.question]
        );

        if (!duplicate) {
          const optionsJson = JSON.stringify({
            A: q.option_a,
            B: q.option_b,
            C: q.option_c,
            D: q.option_d
          });

          await runQuery(
            `INSERT INTO quiz_questions (
              id, quiz_id, course_id, session_title, question, 
              option_a, option_b, option_c, option_d, correct_option, 
              explanation, difficulty, topic_id, topic, subtopic, 
              question_type, options, correct_answer, marks, hint, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
            [
              nextQuestionId++,
              quizId,
              courseId,
              sessionTitle,
              q.question,
              q.option_a,
              q.option_b,
              q.option_c,
              q.option_d,
              q.correct_option,
              q.explanation,
              q.difficulty,
              topicId,
              topicName,
              q.subtopic || topicName,
              q.question_type || 'mcq',
              optionsJson,
              q.correct_option,
              q.marks || 1,
              q.hint || `Review the principles of ${topicName} to answer accurately.`
            ]
          );
          totalQuestionsInserted++;
        }
      }
    }

    // Verify course question count
    const finalCountRow = await getQuery(
      "SELECT COUNT(DISTINCT question) as count FROM quiz_questions WHERE course_id = ?",
      [courseId]
    );
    console.log(`  ✓ Completed [${courseId}]: Final distinct questions = ${finalCountRow.count}`);
  }

  console.log("\n========================================================");
  console.log(`Seeding complete! Inserted ${totalQuestionsInserted} new questions, created ${totalQuizzesCreated} topic quizzes.`);
  console.log("========================================================\n");

  await pool.end();
}

seedQuestionBank().catch(async (err) => {
  console.error("Error seeding question bank:", err);
  await pool.end();
  process.exit(1);
});
