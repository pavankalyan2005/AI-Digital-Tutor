import express from 'express';
import jwt from 'jsonwebtoken';
import { ALL_COURSE_TOPICS } from './question_bank/course_definitions.js';

export function createQuizRouter({ dbRun, dbGet, dbAll, JWT_SECRET, authenticateToken }) {
  const router = express.Router();

  // Helper to extract userId optionally if token is present
  const extractUserId = (req) => {
    try {
      const authHeader = req.headers['authorization'];
      const token = authHeader && authHeader.split(' ')[1];
      if (token) {
        const decoded = jwt.verify(token, JWT_SECRET);
        return decoded.userId || decoded.id || null;
      }
    } catch {
      // Token absent or invalid
    }
    return null;
  };

  // -------------------------------------------------------------
  // 1. GET ALL COURSE QUIZ BANKS
  // -------------------------------------------------------------
  router.get('/api/quizzes', async (req, res, next) => {
    try {
      const userId = extractUserId(req);

      const courses = await dbAll(`
        SELECT 
          c.id as id,
          c.id as course_id,
          c.title,
          c.description,
          c.skill,
          c.category,
          c.level,
          c.thumbnail,
          (SELECT COUNT(*) FROM quizzes q WHERE q.course_id = c.id) as total_quizzes,
          (SELECT COUNT(*) FROM quiz_questions qq WHERE qq.course_id = c.id) as total_questions,
          (SELECT MAX(percentage) FROM user_quiz_attempts uqa WHERE uqa.course_id = c.id ${userId ? 'AND uqa.user_id = ?' : 'AND 1=0'}) as best_score,
          (SELECT COUNT(*) FROM user_quiz_attempts uqa WHERE uqa.course_id = c.id ${userId ? 'AND uqa.user_id = ?' : 'AND 1=0'}) as attempts_count
        FROM courses c
        ORDER BY c.category, c.title
      `, userId ? [userId, userId] : []);

      res.json(courses);
    } catch (err) {
      next(err);
    }
  });

  // -------------------------------------------------------------
  // 2. GET COURSE TOPICS & SESSIONS
  // -------------------------------------------------------------
  router.get('/api/courses/:courseId/topics', async (req, res, next) => {
    try {
      const { courseId } = req.params;
      const topicsList = ALL_COURSE_TOPICS[courseId] || [];

      // Query question counts per topic
      const counts = await dbAll(`
        SELECT topic_id, MAX(topic) as topic, COUNT(*) as question_count,
               SUM(CASE WHEN difficulty = 'Beginner' THEN 1 ELSE 0 END) as beginner_count,
               SUM(CASE WHEN difficulty = 'Intermediate' THEN 1 ELSE 0 END) as intermediate_count,
               SUM(CASE WHEN difficulty = 'Advanced' THEN 1 ELSE 0 END) as advanced_count
        FROM quiz_questions 
        WHERE course_id = ? 
        GROUP BY topic_id
      `, [courseId]);

      const countMap = {};
      counts.forEach(c => {
        countMap[c.topic_id] = c;
        if (c.topic) countMap[c.topic] = c;
      });

      const structuredTopics = topicsList.map((tName, idx) => {
        const tid = `${courseId}-t${idx + 1}`;
        const match = countMap[tid] || countMap[tName] || {};
        return {
          id: tid,
          topic_id: tid,
          name: tName,
          order: idx + 1,
          question_count: match.question_count || 0,
          beginner_count: match.beginner_count || 0,
          intermediate_count: match.intermediate_count || 0,
          advanced_count: match.advanced_count || 0
        };
      });

      res.json({
        courseId,
        totalTopics: structuredTopics.length,
        topics: structuredTopics
      });
    } catch (err) {
      next(err);
    }
  });

  // Get all session quizzes for a course
  const handleGetCourseQuizzes = async (req, res, next) => {
    try {
      const { courseId } = req.params;
      const userId = extractUserId(req);

      const quizzes = await dbAll(`
        SELECT 
          q.id,
          q.course_id,
          q.session_title,
          q.title,
          q.description,
          q.pass_score,
          q.points,
          q.topic_id,
          (
            CASE 
              WHEN q.session_title = 'General' OR q.title LIKE '%Mastery%' OR q.title LIKE '%Complete%'
              THEN (SELECT COUNT(id) FROM quiz_questions qq WHERE qq.course_id = q.course_id)
              WHEN q.topic_id IS NOT NULL 
              THEN (SELECT COUNT(id) FROM quiz_questions qq WHERE qq.quiz_id = q.id OR qq.topic_id = q.topic_id)
              ELSE (SELECT COUNT(id) FROM quiz_questions qq WHERE qq.quiz_id = q.id)
            END
          ) as question_count,
          (SELECT MAX(percentage) FROM user_quiz_attempts uqa WHERE uqa.quiz_id = q.id ${userId ? 'AND uqa.user_id = ?' : 'AND 1=0'}) as best_score,
          (SELECT COUNT(*) FROM user_quiz_attempts uqa WHERE uqa.quiz_id = q.id ${userId ? 'AND uqa.user_id = ?' : 'AND 1=0'}) as attempts_count,
          (SELECT MAX(CASE WHEN percentage >= q.pass_score THEN 1 ELSE 0 END) FROM user_quiz_attempts uqa WHERE uqa.quiz_id = q.id ${userId ? 'AND uqa.user_id = ?' : 'AND 1=0'}) as passed
        FROM quizzes q
        WHERE q.course_id = ?
        ORDER BY q.id ASC
      `, userId ? [userId, userId, userId, courseId] : [courseId]);

      res.json(quizzes);
    } catch (err) {
      next(err);
    }
  };

  router.get('/api/courses/:courseId/quizzes', handleGetCourseQuizzes);
  router.get('/api/quizzes/course/:courseId', handleGetCourseQuizzes);

  // -------------------------------------------------------------
  // 3. DYNAMIC QUESTION BANK QUERY (Custom, Topic-Wise, Exam)
  // -------------------------------------------------------------
  router.get('/api/courses/:courseId/quiz-bank', async (req, res, next) => {
    try {
      const { courseId } = req.params;
      const { topic_id, difficulty, limit = 10, mode = 'practice', question_type } = req.query;

      let query = "SELECT * FROM quiz_questions WHERE course_id = ?";
      const params = [courseId];

      if (topic_id && topic_id !== 'all') {
        query += " AND (topic_id = ? OR topic = ?)";
        params.push(topic_id, topic_id);
      }

      if (difficulty && difficulty !== 'all') {
        query += " AND difficulty = ?";
        params.push(difficulty);
      }

      if (question_type && question_type !== 'all') {
        query += " AND question_type = ?";
        params.push(question_type);
      }

      // Randomize selection
      query += " ORDER BY RAND()";
      if (limit && limit !== 'all') {
        const numLimit = Math.max(1, parseInt(limit) || 10);
        query += " LIMIT ?";
        params.push(numLimit);
      }

      const questions = await dbAll(query, params);

      // In exam mode, never expose the correct answers or explanations in the API payload
      const sanitized = questions.map(q => {
        let options = {
          A: q.option_a,
          B: q.option_b,
          C: q.option_c,
          D: q.option_d
        };
        try {
          if (q.options) {
            const parsed = typeof q.options === 'string' ? JSON.parse(q.options) : q.options;
            options = { ...options, ...parsed };
          }
        } catch {}

        const item = {
          id: q.id,
          quiz_id: q.quiz_id,
          course_id: q.course_id,
          topic_id: q.topic_id,
          topic: q.topic,
          subtopic: q.subtopic,
          question: q.question,
          option_a: q.option_a,
          option_b: q.option_b,
          option_c: q.option_c,
          option_d: q.option_d,
          options,
          difficulty: q.difficulty,
          question_type: q.question_type || 'mcq',
          marks: q.marks || 1,
          hint: q.hint
        };

        if (mode !== 'exam') {
          item.correct_option = q.correct_option;
          item.explanation = q.explanation;
        }

        return item;
      });

      res.json({
        courseId,
        mode,
        count: sanitized.length,
        questions: sanitized
      });
    } catch (err) {
      next(err);
    }
  });

  // -------------------------------------------------------------
  // 4. USER QUIZ ATTEMPTS HISTORY (must be registered BEFORE :quizId)
  // -------------------------------------------------------------
  router.get('/api/quizzes/history', async (req, res, next) => {
    try {
      const userId = extractUserId(req);
      if (!userId) {
        return res.json([]);
      }

      const history = await dbAll(`
        SELECT 
          uqa.id,
          uqa.user_id,
          uqa.quiz_id,
          uqa.course_id,
          uqa.score,
          uqa.total_questions,
          uqa.percentage,
          uqa.points_awarded,
          uqa.passed,
          uqa.time_taken_seconds,
          uqa.details,
          uqa.attempted_at,
          COALESCE(q.title, c.title, 'Quiz Assessment') as quiz_title,
          COALESCE(c.title, uqa.course_id) as course_title,
          c.skill
        FROM user_quiz_attempts uqa
        LEFT JOIN quizzes q ON uqa.quiz_id = q.id
        LEFT JOIN courses c ON (uqa.course_id = c.id OR q.course_id = c.id)
        WHERE uqa.user_id = ?
        ORDER BY uqa.attempted_at DESC
        LIMIT 50
      `, [userId]);

      res.json(history);
    } catch (err) {
      next(err);
    }
  });

  // -------------------------------------------------------------
  // 5. GET A SPECIFIC QUIZ BY ID
  // -------------------------------------------------------------
  router.get('/api/quizzes/:quizId', async (req, res, next) => {
    try {
      const { quizId } = req.params;
      const { mode, limit } = req.query; // 'exam' or 'practice', limit

      const quiz = await dbGet("SELECT * FROM quizzes WHERE id = ?", [quizId]);
      if (!quiz) {
        return res.status(404).json({ error: "Quiz not found." });
      }

      const isFullCourseQuiz = quiz.session_title === 'General' || 
        (quiz.title && (quiz.title.toLowerCase().includes('mastery') || quiz.title.toLowerCase().includes('complete')));

      let questionsQuery = "";
      let queryParams = [];

      if (isFullCourseQuiz) {
        questionsQuery = "SELECT * FROM quiz_questions WHERE course_id = ? ORDER BY RAND()";
        queryParams = [quiz.course_id];
      } else if (quiz.topic_id) {
        questionsQuery = "SELECT * FROM quiz_questions WHERE course_id = ? AND (quiz_id = ? OR topic_id = ?) ORDER BY RAND()";
        queryParams = [quiz.course_id, quizId, quiz.topic_id];
      } else {
        questionsQuery = "SELECT * FROM quiz_questions WHERE quiz_id = ? ORDER BY id ASC";
        queryParams = [quizId];
      }

      if (limit && limit !== 'all') {
        const numLimit = Math.max(1, parseInt(limit) || 20);
        questionsQuery += " LIMIT ?";
        queryParams.push(numLimit);
      }

      let questions = await dbAll(questionsQuery, queryParams);
      if (questions.length === 0) {
        // Fallback: load available questions for this course
        questions = await dbAll("SELECT * FROM quiz_questions WHERE course_id = ? ORDER BY RAND() LIMIT 20", [quiz.course_id]);
      }

      const sanitizedQuestions = questions.map(q => {
        let options = {
          A: q.option_a,
          B: q.option_b,
          C: q.option_c,
          D: q.option_d
        };
        try {
          if (q.options) {
            const parsed = typeof q.options === 'string' ? JSON.parse(q.options) : q.options;
            options = { ...options, ...parsed };
          }
        } catch {}

        const item = {
          id: q.id,
          quiz_id: q.quiz_id,
          course_id: q.course_id,
          session_title: q.session_title,
          topic_id: q.topic_id,
          topic: q.topic,
          subtopic: q.subtopic,
          question: q.question,
          option_a: q.option_a,
          option_b: q.option_b,
          option_c: q.option_c,
          option_d: q.option_d,
          options,
          difficulty: q.difficulty,
          question_type: q.question_type || 'mcq',
          marks: q.marks || 1,
          hint: q.hint
        };

        if (mode !== 'exam') {
          item.correct_option = q.correct_option;
          item.explanation = q.explanation;
        }

        return item;
      });

      res.json({
        quiz,
        questions: sanitizedQuestions
      });
    } catch (err) {
      next(err);
    }
  });

  // -------------------------------------------------------------
  // 5. SUBMIT QUIZ (Trusted Server-Side Scoring & Analytics)
  // -------------------------------------------------------------
  const evaluateAndSaveSubmission = async (req, res, next) => {
    try {
      const quizId = req.params.quizId || req.body.quizId;
      const { answers = {}, courseId, timeTaken = 0, questionIds = [] } = req.body;
      const userId = extractUserId(req) || 'guest_user';

      let quiz = null;
      if (quizId && quizId !== 'custom-practice' && quizId !== 'ai-generated' && quizId !== 'practice') {
        quiz = await dbGet("SELECT * FROM quizzes WHERE id = ?", [quizId]);
      }

      let questions = [];
      if (questionIds && questionIds.length > 0) {
        const placeholders = questionIds.map(() => '?').join(',');
        questions = await dbAll(`SELECT * FROM quiz_questions WHERE id IN (${placeholders})`, questionIds);
      } else if (Object.keys(answers).length > 0) {
        const answeredIds = Object.keys(answers).map(k => parseInt(k)).filter(n => !isNaN(n) && n > 0);
        if (answeredIds.length > 0) {
          const placeholders = answeredIds.map(() => '?').join(',');
          questions = await dbAll(`SELECT * FROM quiz_questions WHERE id IN (${placeholders})`, answeredIds);
        }
      }
      
      if ((!questions || questions.length === 0) && quizId) {
        if (quiz?.topic_id) {
          questions = await dbAll("SELECT * FROM quiz_questions WHERE course_id = ? AND (quiz_id = ? OR topic_id = ?)", [quiz.course_id, quizId, quiz.topic_id]);
        } else {
          questions = await dbAll("SELECT * FROM quiz_questions WHERE quiz_id = ?", [quizId]);
        }
      }

      if (!questions || questions.length === 0) {
        return res.status(400).json({ error: "No questions found to evaluate." });
      }

      let correctCount = 0;
      let incorrectCount = 0;
      let unansweredCount = 0;
      let totalMarksEarned = 0;
      let totalMaxMarks = 0;

      const topicStats = {};
      const difficultyStats = {};

      const questionResults = questions.map((q) => {
        const selected = answers[q.id] || answers[String(q.id)];
        const isAnswered = selected !== undefined && selected !== null && selected !== "";
        const correct = String(q.correct_option || q.correct_answer || "A").trim().toUpperCase();
        const userChoice = isAnswered ? String(selected).trim().toUpperCase() : null;
        const isCorrect = isAnswered && userChoice === correct;

        const marks = q.marks || 1;
        totalMaxMarks += marks;

        if (isCorrect) {
          correctCount++;
          totalMarksEarned += marks;
        } else if (isAnswered) {
          incorrectCount++;
        } else {
          unansweredCount++;
        }

        // Topic stats aggregation
        const tKey = q.topic || q.session_title || "General";
        if (!topicStats[tKey]) {
          topicStats[tKey] = { topic: tKey, total: 0, correct: 0 };
        }
        topicStats[tKey].total++;
        if (isCorrect) topicStats[tKey].correct++;

        // Difficulty stats aggregation
        const dKey = q.difficulty || "Medium";
        if (!difficultyStats[dKey]) {
          difficultyStats[dKey] = { difficulty: dKey, total: 0, correct: 0 };
        }
        difficultyStats[dKey].total++;
        if (isCorrect) difficultyStats[dKey].correct++;

        return {
          questionId: q.id,
          question: q.question,
          selectedOption: userChoice || "Not Answered",
          correctOption: correct,
          isCorrect,
          explanation: q.explanation || "No explanation provided.",
          difficulty: q.difficulty || "Medium",
          topic: tKey,
          options: {
            A: q.option_a,
            B: q.option_b,
            C: q.option_c,
            D: q.option_d
          }
        };
      });

      const totalQuestions = questions.length;
      const percentage = Math.round((correctCount / totalQuestions) * 100);
      const passScore = quiz?.pass_score || 70;
      const passed = percentage >= passScore;

      // XP points calculation
      let pointsAwarded = 0;
      const basePoints = quiz?.points || 100;
      if (passed) {
        pointsAwarded = basePoints;
        if (percentage === 100) pointsAwarded += 50; // Perfect score bonus
      } else {
        pointsAwarded = Math.round((percentage / 100) * (basePoints / 2));
      }

      // Compute weak topics for revision recommendations
      const recommendedTopics = Object.values(topicStats)
        .filter(t => (t.correct / t.total) < 0.7)
        .map(t => ({
          topic: t.topic,
          accuracy: Math.round((t.correct / t.total) * 100),
          message: `Accuracy was ${Math.round((t.correct / t.total) * 100)}% (${t.correct}/${t.total}). Review core syntax and edge cases.`
        }));

      // Performance breakdown objects
      const topicPerformance = Object.values(topicStats).map(t => ({
        topic: t.topic,
        total: t.total,
        correct: t.correct,
        percentage: Math.round((t.correct / t.total) * 100)
      }));

      const difficultyPerformance = Object.values(difficultyStats).map(d => ({
        difficulty: d.difficulty,
        total: d.total,
        correct: d.correct,
        percentage: Math.round((d.correct / d.total) * 100)
      }));

      const targetCourseId = quiz?.course_id || courseId || questions[0]?.course_id || "general";

      // Persist attempt if user is logged in
      let attemptId = null;
      if (userId && userId !== 'guest_user') {
        const detailsJson = JSON.stringify({
          topicPerformance,
          difficultyPerformance,
          recommendedTopics
        });
        const answersJson = JSON.stringify(answers);

        const insertRes = await dbRun(`
          INSERT INTO user_quiz_attempts (
            user_id, quiz_id, course_id, score, total_questions, percentage, 
            points_awarded, answers, time_taken_seconds, details, passed, attempted_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
        `, [
          userId,
          quiz?.id || null,
          targetCourseId,
          correctCount,
          totalQuestions,
          percentage,
          pointsAwarded,
          answersJson,
          parseInt(timeTaken) || 0,
          detailsJson,
          passed ? 1 : 0
        ]);

        attemptId = insertRes.lastID;

        // Award points to user profile
        if (pointsAwarded > 0) {
          await dbRun(
            "UPDATE profiles SET points = COALESCE(points, 0) + ? WHERE user_id = ?",
            [pointsAwarded, userId]
          );
        }
      }

      res.json({
        attemptId,
        score: correctCount,
        totalQuestions,
        correctAnswers: correctCount,
        incorrectAnswers: incorrectCount,
        unanswered: unansweredCount,
        totalMarks: totalMarksEarned,
        maxMarks: totalMaxMarks,
        percentage,
        passed,
        passScore,
        pointsAwarded,
        timeTaken: parseInt(timeTaken) || 0,
        topicPerformance,
        difficultyPerformance,
        recommendedTopics,
        questionResults
      });
    } catch (err) {
      next(err);
    }
  };

  router.post('/api/quizzes/practice/submit', evaluateAndSaveSubmission);
  router.post('/api/quizzes/:quizId/submit', evaluateAndSaveSubmission);

  // -------------------------------------------------------------
  // 7. LOCAL OLLAMA AI ASSISTANCE (llama3.2:3b — No External Keys)
  // -------------------------------------------------------------
  // A. Generate Hint
  router.post('/api/quizzes/ai/hint', async (req, res) => {
    const { question, topic, options } = req.body;
    try {
      const response = await fetch("http://localhost:11434/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama3.2:3b",
          messages: [
            {
              role: "system",
              content: "You are an encouraging AI tutor. Provide a brief (1-2 sentence) subtle hint for this question. NEVER reveal the exact answer letter or choice directly."
            },
            {
              role: "user",
              content: `Topic: ${topic || "General"}\nQuestion: ${question}\nOptions: ${JSON.stringify(options || {})}`
            }
          ],
          stream: false
        })
      });

      if (response.ok) {
        const data = await response.json();
        return res.json({ hint: data.message?.content || "Focus on the core syntax and language specification rules." });
      }
    } catch (err) {
      console.warn("[Ollama Hint] Local model unavailable, using fallback:", err.message);
    }

    res.json({ hint: "Recall how the standard language specification rules govern execution and boundary conditions." });
  });

  // B. Simplify Explanation / Clarify Mistake
  router.post('/api/quizzes/ai/explain', async (req, res) => {
    const { question, selectedOption, correctOption, explanation } = req.body;
    try {
      const response = await fetch("http://localhost:11434/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama3.2:3b",
          messages: [
            {
              role: "system",
              content: "You are a patient AI Digital Tutor. Explain in simple, friendly terms why the correct answer is right and why the user's choice was mistaken. Keep it under 3-4 sentences."
            },
            {
              role: "user",
              content: `Question: ${question}\nUser chose: ${selectedOption}\nCorrect is: ${correctOption}\nStandard explanation: ${explanation}`
            }
          ],
          stream: false
        })
      });

      if (response.ok) {
        const data = await response.json();
        return res.json({ explanation: data.message?.content || explanation });
      }
    } catch (err) {
      console.warn("[Ollama Explain] Local model unavailable, using fallback:", err.message);
    }

    res.json({ explanation: explanation || "The correct option aligns with standard architectural and syntax specifications." });
  });

  // -------------------------------------------------------------
  // 8. ADMIN & QUESTION BANK MANAGEMENT
  // -------------------------------------------------------------
  // Summary
  router.get('/api/admin/quizzes/summary', async (req, res, next) => {
    try {
      const courseStats = await dbAll(`
        SELECT 
          c.id, c.title, c.skill, c.category,
          COUNT(DISTINCT qq.id) as question_count,
          COUNT(DISTINCT qq.topic_id) as topics_count,
          SUM(CASE WHEN qq.difficulty = 'Beginner' THEN 1 ELSE 0 END) as beginner_count,
          SUM(CASE WHEN qq.difficulty = 'Intermediate' THEN 1 ELSE 0 END) as intermediate_count,
          SUM(CASE WHEN qq.difficulty = 'Advanced' THEN 1 ELSE 0 END) as advanced_count
        FROM courses c
        LEFT JOIN quiz_questions qq ON c.id = qq.course_id
        GROUP BY c.id, c.title, c.skill, c.category
        ORDER BY c.title ASC
      `);

      const totalQuestionsRow = await dbGet("SELECT COUNT(*) as count FROM quiz_questions");

      res.json({
        totalCourses: courseStats.length,
        totalQuestions: totalQuestionsRow?.count || 0,
        courses: courseStats
      });
    } catch (err) {
      next(err);
    }
  });

  // Filter / Search Questions
  router.get('/api/admin/quizzes/questions', async (req, res, next) => {
    try {
      const { courseId, topic, difficulty, search, page = 1, limit = 50 } = req.query;
      let query = "SELECT * FROM quiz_questions WHERE 1=1";
      const params = [];

      if (courseId && courseId !== 'all') {
        query += " AND course_id = ?";
        params.push(courseId);
      }
      if (topic && topic !== 'all') {
        query += " AND (topic_id = ? OR topic LIKE ?)";
        params.push(topic, `%${topic}%`);
      }
      if (difficulty && difficulty !== 'all') {
        query += " AND difficulty = ?";
        params.push(difficulty);
      }
      if (search) {
        query += " AND (question LIKE ? OR explanation LIKE ?)";
        params.push(`%${search}%`, `%${search}%`);
      }

      const offset = (parseInt(page) - 1) * parseInt(limit);
      query += " ORDER BY id DESC LIMIT ? OFFSET ?";
      params.push(parseInt(limit), offset);

      const questions = await dbAll(query, params);
      const totalCountRow = await dbGet("SELECT COUNT(*) as total FROM quiz_questions");

      res.json({
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCountRow?.total || 0,
        questions
      });
    } catch (err) {
      next(err);
    }
  });

  // Create Question
  router.post('/api/admin/quizzes/questions', async (req, res, next) => {
    try {
      const {
        course_id, topic, subtopic, question, option_a, option_b, option_c, option_d,
        correct_option, explanation, difficulty = "Medium", question_type = "mcq", hint, marks = 1
      } = req.body;

      if (!course_id || !question || !option_a || !option_b || !correct_option) {
        return res.status(400).json({ error: "Missing required question fields." });
      }

      const optionsJson = JSON.stringify({ A: option_a, B: option_b, C: option_c, D: option_d });
      const insertRes = await dbRun(`
        INSERT INTO quiz_questions (
          course_id, session_title, question, option_a, option_b, option_c, option_d,
          correct_option, explanation, difficulty, topic, subtopic, question_type,
          options, correct_answer, hint, marks, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `, [
        course_id, topic || "General", question, option_a, option_b, option_c, option_d,
        correct_option.toUpperCase(), explanation || "", difficulty, topic || "General",
        subtopic || topic || "General", question_type, optionsJson, correct_option.toUpperCase(),
        hint || "", parseInt(marks) || 1
      ]);

      res.json({ success: true, id: insertRes.lastID, message: "Question created successfully." });
    } catch (err) {
      next(err);
    }
  });

  // Delete Question
  router.delete('/api/admin/quizzes/questions/:id', async (req, res, next) => {
    try {
      const { id } = req.params;
      await dbRun("DELETE FROM quiz_questions WHERE id = ?", [id]);
      res.json({ success: true, message: `Question ${id} deleted successfully.` });
    } catch (err) {
      next(err);
    }
  });

  // Export Question Bank as JSON
  router.get('/api/admin/quizzes/export', async (req, res, next) => {
    try {
      const { courseId } = req.query;
      let query = "SELECT * FROM quiz_questions";
      const params = [];
      if (courseId) {
        query += " WHERE course_id = ?";
        params.push(courseId);
      }
      query += " ORDER BY course_id, id ASC";

      const rows = await dbAll(query, params);
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename=quiz_bank_${courseId || 'all'}.json`);
      res.json(rows);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
