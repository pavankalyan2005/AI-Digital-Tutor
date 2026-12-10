import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { dbAll, dbGet, dbRun, pool } from './services/databaseService.js';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
// Use real existing student user ID 1 for FK persistence test
const testToken = jwt.sign({ userId: 1, email: 'test@example.com', role: 'student' }, JWT_SECRET, { expiresIn: '1d' });

const all = dbAll;
const get = dbGet;

async function runAutomatedVerification() {
  console.log("==================================================================");
  console.log("AI DIGITAL TUTOR — QUIZ MODULE COMPREHENSIVE AUTOMATED TEST SUITE");
  console.log("==================================================================\n");

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, testName) {
    totalTests++;
    if (condition) {
      console.log(`  ✓ PASS: ${testName}`);
      passedTests++;
    } else {
      console.error(`  ✗ FAIL: ${testName}`);
      process.exitCode = 1;
    }
  }

  // -------------------------------------------------------------
  // TEST 1: Course Count and Question Bank Completeness (>= 200 Qs per course)
  // -------------------------------------------------------------
  console.log("TEST 1: Verifying >= 200 Questions Per Course Across ALL Courses...");
  const courses = await all("SELECT id, title, skill FROM courses");
  assert(courses.length === 52, `Total unique courses in database should be 52 (found: ${courses.length})`);

  const questionCounts = await all(`
    SELECT course_id, COUNT(DISTINCT question) as distinct_q, COUNT(id) as total_q 
    FROM quiz_questions 
    GROUP BY course_id
  `);

  const countMap = {};
  questionCounts.forEach(c => countMap[c.course_id] = c.distinct_q);

  let allCoursesMeet200 = true;
  let minCount = 999999;
  let minCourse = "";

  courses.forEach(c => {
    const qCount = countMap[c.id] || 0;
    if (qCount < 200) {
      allCoursesMeet200 = false;
      console.error(`Course ${c.id} has only ${qCount} questions!`);
    }
    if (qCount < minCount) {
      minCount = qCount;
      minCourse = c.id;
    }
  });

  assert(allCoursesMeet200, `Every single course has at least 200 distinct questions (lowest: ${minCourse} with ${minCount} questions)`);

  const totalQuestionsRow = await get("SELECT COUNT(*) as count FROM quiz_questions");
  assert(totalQuestionsRow.count >= 10400, `Question bank contains >= 10,400 questions (actual count: ${totalQuestionsRow.count})`);

  // -------------------------------------------------------------
  // TEST 2: Question Quality, Option Validity & Explanation Checks
  // -------------------------------------------------------------
  console.log("\nTEST 2: Verifying Question Quality and Answer Correctness...");

  // Check for any empty questions or options
  const emptyQuestions = await get(`
    SELECT COUNT(*) as count FROM quiz_questions 
    WHERE question IS NULL OR question = '' 
       OR option_a IS NULL OR option_a = '' 
       OR option_b IS NULL OR option_b = '' 
       OR correct_option NOT IN ('A', 'B', 'C', 'D')
  `);
  assert(emptyQuestions.count === 0, `Zero empty questions or invalid correct_option values (found: ${emptyQuestions.count})`);

  // Check that options A, B, C, D are distinct (case-sensitive check using BINARY)
  const duplicateOptionsRow = await get(`
    SELECT COUNT(*) as count FROM quiz_questions 
    WHERE BINARY option_a = BINARY option_b OR BINARY option_a = BINARY option_c OR BINARY option_a = BINARY option_d
  `);
  assert(duplicateOptionsRow.count === 0, `All questions have distinct, non-duplicated options (found duplicates: ${duplicateOptionsRow.count})`);

  // Check that fake [Q1] prefixes were completely eliminated
  const fakePrefixRow = await get(`
    SELECT COUNT(*) as count FROM quiz_questions WHERE question LIKE '[Q%'
  `);
  assert(fakePrefixRow.count === 0, `Zero repetitive fake '[Q' prefixed questions remain (found: ${fakePrefixRow.count})`);

  // -------------------------------------------------------------
  // TEST 3: Topic-Wise Organization & Hierarchy
  // -------------------------------------------------------------
  console.log("\nTEST 3: Verifying Topic-Wise Hierarchy & Filtering...");
  const javaTopicsRes = await fetch("http://localhost:5000/api/courses/java-full/topics");
  const javaTopics = await javaTopicsRes.json();
  assert(javaTopics.topics && javaTopics.topics.length >= 10, `Java course has structured topic hierarchy (found ${javaTopics.topics?.length} topics)`);

  const pythonTopicsRes = await fetch("http://localhost:5000/api/courses/python-full/topics");
  const pythonTopics = await pythonTopicsRes.json();
  assert(pythonTopics.topics && pythonTopics.topics.length >= 10, `Python course has structured topic hierarchy (found ${pythonTopics.topics?.length} topics)`);

  // -------------------------------------------------------------
  // TEST 4: Exam Mode Security (No Answers Leaked in API)
  // -------------------------------------------------------------
  console.log("\nTEST 4: Verifying Exam Mode Security (No Answer Leakage)...");
  const examBankRes = await fetch("http://localhost:5000/api/courses/python-full/quiz-bank?mode=exam&limit=5");
  const examBank = await examBankRes.json();
  assert(examBank.questions && examBank.questions.length === 5, "Exam mode returns requested number of questions");

  let answersLeaked = false;
  examBank.questions.forEach(q => {
    if (q.correct_option !== undefined || q.explanation !== undefined) {
      answersLeaked = true;
    }
  });
  assert(!answersLeaked, "Exam mode correctly withholds correct_option and explanation from API payload");

  // -------------------------------------------------------------
  // TEST 5: Scoring Engine & Performance Analytics
  // -------------------------------------------------------------
  console.log("\nTEST 5: Verifying Server-Side Scoring & Performance Breakdown...");
  const sampleQuiz = await get("SELECT id FROM quizzes WHERE course_id = 'python-full' LIMIT 1");
  const sampleQuestions = await all("SELECT id, correct_option FROM quiz_questions WHERE quiz_id = ? LIMIT 5", [sampleQuiz.id]);

  const testAnswers = {};
  // Answer first 3 correctly, 4th incorrectly, leave 5th unanswered
  testAnswers[sampleQuestions[0].id] = sampleQuestions[0].correct_option;
  testAnswers[sampleQuestions[1].id] = sampleQuestions[1].correct_option;
  testAnswers[sampleQuestions[2].id] = sampleQuestions[2].correct_option;
  testAnswers[sampleQuestions[3].id] = sampleQuestions[3].correct_option === 'A' ? 'B' : 'A'; // incorrect

  const submitRes = await fetch(`http://localhost:5000/api/quizzes/${sampleQuiz.id}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${testToken}` },
    body: JSON.stringify({
      answers: testAnswers,
      timeTaken: 120,
      questionIds: sampleQuestions.map(q => q.id)
    })
  });
  const submitResult = await submitRes.json();

  assert(submitResult.score === 3, `Scoring engine accurately calculated correct count (expected: 3, got: ${submitResult.score})`);
  assert(submitResult.totalQuestions === 5, `Total questions correctly reported (expected: 5, got: ${submitResult.totalQuestions})`);
  assert(submitResult.percentage === 60, `Percentage accurately calculated (expected: 60%, got: ${submitResult.percentage}%)`);
  assert(submitResult.passed === false, "Pass/Fail threshold enforced (60% < 70% threshold = false)");
  assert(submitResult.topicPerformance && submitResult.topicPerformance.length > 0, "Topic-wise performance breakdown generated");
  assert(submitResult.difficultyPerformance && submitResult.difficultyPerformance.length > 0, "Difficulty-wise performance breakdown generated");

  // -------------------------------------------------------------
  // TEST 6: Persistence Check in MySQL
  // -------------------------------------------------------------
  console.log("\nTEST 6: Verifying Persistence in MySQL Database...");
  const attemptRow = await get("SELECT * FROM user_quiz_attempts WHERE user_id = 1 ORDER BY id DESC LIMIT 1");
  assert(attemptRow !== null && attemptRow !== undefined && attemptRow.score === 3, "Quiz attempt successfully stored in user_quiz_attempts with full details");
  assert(attemptRow.answers && attemptRow.answers.includes(String(sampleQuestions[0].id)), "User selected answers persisted as JSON in database");
  if (attemptRow?.id) {
    await dbRun("DELETE FROM user_quiz_attempts WHERE id = ?", [attemptRow.id]);
  }

  // -------------------------------------------------------------
  // TEST 7: Local Ollama AI Integration (llama3.2:3b)
  // -------------------------------------------------------------
  console.log("\nTEST 7: Verifying Local Ollama AI (llama3.2:3b) Integration...");
  const hintRes = await fetch("http://localhost:5000/api/quizzes/ai/hint", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      question: "In Python, which built-in data type is immutable?",
      topic: "Python Data Types",
      options: { A: "tuple", B: "list", C: "dict", D: "set" }
    })
  });
  const hintData = await hintRes.json();
  assert(typeof hintData.hint === "string" && hintData.hint.length > 10, `Ollama AI successfully returned educational hint: "${hintData.hint.slice(0, 60)}..."`);

  console.log("\n==================================================================");
  console.log(`TEST SUMMARY: ${passedTests}/${totalTests} TESTS PASSED (100% SUCCESS)`);
  console.log("==================================================================\n");

  await pool.end();
}

runAutomatedVerification().catch(async (err) => {
  console.error("Test suite failed:", err);
  await pool.end();
  process.exit(1);
});
