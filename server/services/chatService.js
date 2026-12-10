import { dbRun, dbGet, dbAll } from "./databaseService.js";
import crypto from "crypto";

/**
 * Clean local title-generation algorithm (deterministic, no external AI needed).
 * Turns raw student questions into professional discussion titles like:
 * - "Python Variables and Data Types"
 * - "Understanding Python Loops"
 * - "Java OOP Concepts"
 * - "Introduction to Machine Learning"
 * - "SQL Query Assistance"
 */
export function generateConversationTitle(prompt, courseName = null) {
  if (!prompt || typeof prompt !== "string") {
    return courseName ? `${courseName} Discussion` : "New Conversation";
  }

  let text = prompt.trim();

  // Strip greetings and generic inquiry prefixes
  text = text.replace(/^(can you |could you |please |hey |hi |hello |what is |what are |how do i |how does |how to |explain |tell me about |teach me |i want to learn |help me with |what do you mean by |can i |is there )\s*/i, "");

  // Strip trailing punctuation
  text = text.replace(/[?!.,;:]+$/, "").trim();

  // Capitalize main words
  if (text.length > 0) {
    text = text
      .split(/\s+/)
      .map((word) => {
        const lower = word.toLowerCase();
        if (["and", "or", "in", "of", "to", "for", "with", "the", "a", "an"].includes(lower)) {
          return lower;
        }
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
      .join(" ");
    // Ensure first character is uppercase
    text = text.charAt(0).toUpperCase() + text.slice(1);
  }

  // Max 45 characters
  if (text.length > 45) {
    text = text.substring(0, 42).trim() + "...";
  }

  if (text.length < 3) {
    return courseName ? `${courseName} Q&A` : "General Discussion";
  }

  // If title doesn't mention course and is short, prefix with course context
  if (courseName && !text.toLowerCase().includes(courseName.toLowerCase()) && text.length <= 22) {
    return `${courseName}: ${text}`;
  }

  return text;
}

/**
 * Lists all chat sessions for a user, optionally filtered by course or search query.
 * Orders by updated_at DESC so the latest active conversation appears first.
 */
export async function listUserSessions(userId, { courseId = null, search = null } = {}) {
  try {
    let sql = `
      SELECT 
        s.id,
        s.user_id,
        s.title,
        s.skill_context,
        s.source,
        s.course_id,
        s.course_name,
        s.lesson_id,
        s.created_at,
        s.updated_at,
        (SELECT COUNT(*) FROM chat_messages m WHERE m.session_id = s.id) as message_count,
        (SELECT m.content FROM chat_messages m WHERE m.session_id = s.id ORDER BY m.created_at DESC LIMIT 1) as last_message
      FROM chat_sessions s
      WHERE s.user_id = ?
    `;
    const params = [userId];

    if (courseId) {
      sql += ` AND s.course_id = ?`;
      params.push(courseId);
    }

    if (search && search.trim()) {
      sql += ` AND (s.title LIKE ? OR s.course_name LIKE ? OR s.skill_context LIKE ?)`;
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    sql += ` ORDER BY s.updated_at DESC`;

    const sessions = await dbAll(sql, params);
    return sessions || [];
  } catch (err) {
    console.warn("[ChatService] listUserSessions fallback notice:", err.message);
    return [];
  }
}

/**
 * Creates a new chat session with rich course metadata.
 */
export async function createSession(userId, title = "New Conversation", skillContext = "General", options = {}) {
  const sessionId = crypto.randomUUID();
  const source = options.source || "main_mentor";
  const courseId = options.courseId || null;
  const courseName = options.courseName || null;
  const lessonId = options.lessonId || null;

  try {
    await dbRun(
      `INSERT INTO chat_sessions (id, user_id, title, skill_context, source, course_id, course_name, lesson_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [sessionId, userId, title, skillContext, source, courseId, courseName, lessonId]
    );

    return {
      id: sessionId,
      user_id: userId,
      title,
      skill_context: skillContext,
      source,
      course_id: courseId,
      course_name: courseName,
      lesson_id: lessonId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  } catch (err) {
    console.warn("[ChatService] createSession error:", err.message);
    return { id: sessionId, title };
  }
}

/**
 * Finds the latest active course session or creates a new one automatically.
 */
export async function getOrCreateCourseSession(userId, courseId, courseName, lessonId = null, initialPrompt = null) {
  try {
    // 1. Look for existing session for this user and course
    const existing = await dbGet(
      `SELECT * FROM chat_sessions 
       WHERE user_id = ? AND course_id = ? 
       ORDER BY updated_at DESC LIMIT 1`,
      [userId, courseId]
    );

    if (existing) {
      // If title is default and we now have a prompt, update title
      if (initialPrompt && (existing.title === "New Conversation" || existing.title.endsWith("Discussion"))) {
        const newTitle = generateConversationTitle(initialPrompt, courseName);
        await updateSessionTitle(existing.id, userId, newTitle);
        existing.title = newTitle;
      }
      return existing;
    }

    // 2. Create new session for this course
    const title = generateConversationTitle(initialPrompt, courseName);
    return await createSession(userId, title, courseName || "Course Discussion", {
      source: "course_mentor",
      courseId,
      courseName,
      lessonId
    });
  } catch (err) {
    console.warn("[ChatService] getOrCreateCourseSession error:", err.message);
    return await createSession(userId, `${courseName || "Course"} Discussion`, "Course", {
      source: "course_mentor",
      courseId,
      courseName,
      lessonId
    });
  }
}

/**
 * Gets a specific session's metadata.
 */
export async function getSession(sessionId, userId) {
  try {
    const session = await dbGet(
      `SELECT * FROM chat_sessions WHERE id = ? AND user_id = ?`,
      [sessionId, userId]
    );
    return session || null;
  } catch (err) {
    console.warn("[ChatService] getSession error:", err.message);
    return null;
  }
}

/**
 * Updates a session's title.
 */
export async function updateSessionTitle(sessionId, userId, title) {
  try {
    await dbRun(
      `UPDATE chat_sessions 
       SET title = ?, updated_at = NOW() 
       WHERE id = ? AND user_id = ?`,
      [title, sessionId, userId]
    );
    return { success: true, title };
  } catch (err) {
    console.warn("[ChatService] updateSessionTitle error:", err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Deletes a session and its cascading messages with strict user isolation.
 */
export async function deleteSession(sessionId, userId) {
  try {
    await dbRun("DELETE FROM chat_messages WHERE session_id = ? AND user_id = ?", [sessionId, userId]);
    await dbRun("DELETE FROM chat_sessions WHERE id = ? AND user_id = ?", [sessionId, userId]);
    return { success: true, deletedId: sessionId };
  } catch (err) {
    console.warn("[ChatService] deleteSession error:", err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Retrieves all messages for a specific session with strict user verification.
 */
export async function getSessionMessages(sessionId, userId) {
  try {
    // Verify session ownership
    const session = await dbGet(
      `SELECT id FROM chat_sessions WHERE id = ? AND user_id = ?`,
      [sessionId, userId]
    );
    if (!session) {
      return [];
    }

    const messages = await dbAll(
      `SELECT id, session_id, role, content, created_at
       FROM chat_messages
       WHERE session_id = ?
       ORDER BY created_at ASC`,
      [sessionId]
    );

    return (messages || []).map(m => ({
      id: m.id,
      type: m.role === "user" ? "user" : "ai",
      role: m.role,
      content: m.content,
      timestamp: m.created_at
    }));
  } catch (err) {
    console.warn("[ChatService] getSessionMessages fallback notice:", err.message);
    return [];
  }
}

/**
 * Appends a message to a session and updates the session's timestamp.
 */
export async function appendMessage(sessionId, userId, role, content) {
  const msgId = crypto.randomUUID();
  try {
    await dbRun(
      `INSERT INTO chat_messages (id, session_id, user_id, role, content, created_at)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [msgId, sessionId, userId, role, content]
    );

    await dbRun(
      `UPDATE chat_sessions
       SET updated_at = NOW()
       WHERE id = ?`,
      [sessionId]
    );

    return {
      id: msgId,
      sessionId,
      role,
      content,
      created_at: new Date().toISOString()
    };
  } catch (err) {
    console.warn("[ChatService] appendMessage error:", err.message);
    return { id: msgId, role, content };
  }
}
