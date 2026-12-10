import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import helmet from "helmet";
import { initializeApp as initFirebaseAdmin, cert } from "firebase-admin/app";
import { getAuth as getFirebaseAuth } from "firebase-admin/auth";
import { readFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import {
  initDatabase,
  dbRun,
  dbGet,
  dbAll,
  testConnection
} from "./services/databaseService.js";
import { rateLimit } from "express-rate-limit";
import { executeCode, validateSubmission, validateRuntimes } from "./codeExecution.js";
import { runJavaScriptSandbox } from "./sandbox.js";
import {
  getTutorChatResponse,
  getDebuggerResponse,
  getNotesResponse,
  getMockInterviewResponse,
  generateAIQuizResponse,
  getCuratedSkillNotes,
  generateCourseTopics,
  generateOfflineCourseQuizBank,
  testGeminiHealth,
  testAIHealth
} from "./ai.js";
import { 
  listUserSessions, 
  createSession, 
  deleteSession, 
  getSessionMessages, 
  appendMessage,
  getOrCreateCourseSession,
  getSession,
  updateSessionTitle,
  generateConversationTitle
} from "./services/chatService.js";
import { generateTutorResponse, checkOllamaHealth } from "./services/ollamaService.js";
import { createQuizRouter } from "./quiz_system.js";
import {
  startStudySession,
  heartbeatStudySession,
  pauseStudySession,
  resumeStudySession,
  endStudySession,
  getDailyStudyTime,
  getWeeklyStudyActivity,
  getTotalStudyTime
} from "./services/studyTrackingService.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Initialize Firebase Admin SDK
let firebaseAdminApp = null;
try {
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || join(__dirname, "serviceAccountKey.json");
  if (existsSync(serviceAccountPath)) {
    const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, "utf8"));
    firebaseAdminApp = initFirebaseAdmin({
      credential: cert(serviceAccount)
    });
    console.log("Firebase Admin SDK initialized with serviceAccountKey.json!");
  } else {
    console.log("Firebase Admin SDK: No serviceAccountKey.json found at server/serviceAccountKey.json.");
  }
} catch (fbErr) {
  console.warn("Firebase Admin SDK initialization notice:", fbErr.message);
}

const app = express();
const PORT = process.env.PORT || 5000;

// Fail fast if JWT_SECRET is not configured — never fall back to a weak hardcoded value
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error("FATAL: JWT_SECRET environment variable is not set. Refusing to start.");
  console.error("Run: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\" and add to server/.env");
  process.exit(1);
}
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "24h";

const API_LIMITS = {
  MAX_PROMPT_LENGTH: 3000,
  MAX_TOPIC_LENGTH: 600,
  MAX_CODE_LENGTH: 25000,
  MAX_DEBUG_CODE_LENGTH: 12000,
  MAX_DEBUG_ERROR_LENGTH: 2000,
  MAX_HISTORY_ITEMS: 20,
  MAX_HISTORY_ITEM_LENGTH: 2000,
  ALLOWED_CODE_LANGUAGES: new Set(["javascript", "python", "java", "cpp", "c"])
};

function isSafeString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function ensureString(value) {
  return typeof value === 'string' ? value : '';
}

function validateMaxLength(value, fieldName, maxLength) {
  if (!isSafeString(value)) return `${fieldName} is required.`;
  if (value.length > maxLength) return `${fieldName} must be ${maxLength} characters or fewer.`;
  return null;
}

function validateCodeLanguage(language) {
  const normalized = ensureString(language).trim().toLowerCase();
  if (!normalized) return { valid: false, message: 'Language is required.' };
  if (!API_LIMITS.ALLOWED_CODE_LANGUAGES.has(normalized)) {
    return { valid: false, message: `Unsupported language. Supported languages are: ${Array.from(API_LIMITS.ALLOWED_CODE_LANGUAGES).join(', ')}.` };
  }
  return { valid: true, language: normalized };
}

class ApiError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function safeRouteParam(value) {
  if (!isSafeString(value)) return null;
  const sanitized = value.trim();
  if (sanitized.length > 100) return null;
  return sanitized;
}

// Middlewares
// Security headers (Helmet must come first, before any routes)
app.use(helmet({
  contentSecurityPolicy: false, // Disable strict CSP to allow embeds (YouTube, etc.)
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginOpenerPolicy: false,
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile native apps, curl, postman)
    if (!origin) return callback(null, true);

    // Allow any localhost / 127.0.0.1 dev port, capacitor://, local LAN IP, or FRONTEND_URL
    const isLocalhost = /^(https?|capacitor):\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
    const isLocalNetwork = /^https?:\/\/(192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/i.test(origin);
    const isCapacitor = /^capacitor:\/\//i.test(origin);
    const isConfiguredFrontend = process.env.FRONTEND_URL && origin === process.env.FRONTEND_URL;

    if (isLocalhost || isLocalNetwork || isCapacitor || isConfiguredFrontend) {
      return callback(null, true);
    }
    return callback(new Error(`CORS policy: origin ${origin} not allowed`));
  },
  credentials: true
}));
app.use(express.json({ limit: '384kb' })); // Limit JSON payload size
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

// Handle oversized request payloads gracefully before the generic error handler
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Payload too large. Reduce request size and try again.' });
  }
  next(err);
});

// Simple request logger
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
  next();
});

app.get("/", (req, res) => {
  res.json({
    name: "AI Digital Tutor Server API",
    status: "ok",
    healthCheck: "/api/health",
    time: new Date().toISOString()
  });
});

app.get("/api/health", async (req, res) => {
  let dbHealthy = false;
  try {
    dbHealthy = await testConnection();
  } catch {}
  const ollamaHealth = await checkOllamaHealth();
  res.json({
    status: dbHealthy ? "ok" : "degraded",
    database: "mysql",
    dbConnected: dbHealthy,
    aiProvider: "ollama",
    ollama: ollamaHealth.running,
    modelInstalled: ollamaHealth.modelInstalled,
    model: ollamaHealth.model,
    aiAvailable: ollamaHealth.running && ollamaHealth.modelInstalled,
    time: new Date().toISOString()
  });
});

// Rate limiter for code execution - cap abuse
const codeExecuteLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: { error: "Execution limit reached. Please try again in a minute." },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter for authentication endpoints — prevents brute-force & credential stuffing
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15, // 15 attempts per 15-min window per IP
  message: { error: "Too many authentication attempts. Please try again in 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

// Initialize Database on Startup
initDatabase()
  .then(() => validateRuntimes())
  .catch(err => {
    console.error("Initialization failed:", err);
  });

// Authentication Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access token required. Please sign in." });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: "Invalid or expired token. Please sign in again." });
    }
    req.user = decoded;
    next();
  });
}

// Admin Authorization Middleware
async function requireAdmin(req, res, next) {
  if (!req.user || !req.user.userId) {
    return res.status(401).json({ error: "Access token required. Please sign in." });
  }

  try {
    const user = await dbGet("SELECT role FROM users WHERE id = ?", [req.user.userId]);
    if (!user || user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden: Admin access required." });
    }
    req.user.role = "admin";
    next();
  } catch (err) {
    return res.status(500).json({ error: "Internal server error checking permissions." });
  }
}

// ----------------------------------------------------
// 1. AUTHENTICATION & PROFILE ROUTES
// ----------------------------------------------------

app.post("/api/auth/signup", authLimiter, async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  // Password complexity policy — minimum 8 characters
  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters long." });
  }

  try {
    const existingUser = await dbGet("SELECT id FROM users WHERE email = ?", [email]);
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered." });
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    // Hardcode role to 'student' regardless of any client payload
    const assignedRole = 'student';
    const result = await dbRun(
      "INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)",
      [email, hash, assignedRole]
    );
    const userId = result.lastID;

    // Initialize default profile
    await dbRun(
      "INSERT INTO profiles (user_id, full_name, avatar, current_level, points, streak_days, last_active_date) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [userId, email.split("@")[0], "https://api.dicebear.com/7.x/bottts/svg?seed=" + userId, 1, 0, 1, new Date().toISOString().split("T")[0]]
    );

    const token = jwt.sign({ userId, email, role: assignedRole }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    res.status(201).json({
      token,
      user: { id: userId, email, full_name: email.split("@")[0], role: assignedRole }
    });
  } catch (err) {
    next(err);
  }
});

app.post("/api/auth/login", authLimiter, async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  try {
    const user = await dbGet("SELECT * FROM users WHERE email = ?", [email]);
    if (!user) {
      return res.status(400).json({ error: "Invalid credentials." });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid credentials." });
    }

    const userRole = user.role || 'student';
    const profile = await dbGet("SELECT * FROM profiles WHERE user_id = ?", [user.id]);
    const token = jwt.sign({ userId: user.id, email: user.email, role: userRole }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        full_name: profile?.full_name || email.split("@")[0],
        role: userRole,
        onboarding_completed: profile?.onboarding_completed || 0,
        assessment_completed: profile?.assessment_completed || 0
      }
    });
  } catch (err) {
    next(err);
  }
});

app.post("/api/auth/google", async (req, res, next) => {
  const { email, displayName, photoURL, uid, idToken } = req.body;

  let verifiedEmail = email;
  let verifiedUid = uid;
  let verifiedName = displayName;
  let verifiedPicture = photoURL;

  // 1. Verify Google Firebase ID Token securely using Firebase Admin SDK
  if (firebaseAdminApp && idToken) {
    try {
      const decodedToken = await getFirebaseAuth().verifyIdToken(idToken);
      console.log(`[Firebase Admin] Verified ID Token for: ${decodedToken.email} (UID: ${decodedToken.uid})`);
      verifiedEmail = decodedToken.email;
      verifiedUid = decodedToken.uid;
      verifiedName = decodedToken.name || displayName || decodedToken.email.split("@")[0];
      verifiedPicture = decodedToken.picture || photoURL;
    } catch (tokenErr) {
      console.warn("[Firebase Admin] Token verification failed:", tokenErr.message);
      return res.status(401).json({ error: "Invalid Google credential. Please select your Google account again." });
    }
  } else if (firebaseAdminApp && !idToken) {
    return res.status(401).json({ error: "Google ID token is required for authentication." });
  }

  if (!verifiedEmail) {
    return res.status(400).json({ error: "Valid email is required for Google authentication." });
  }

  try {
    // 2. Query users table in MySQL database by firebase_uid first, then fallback by email
    let user = null;
    if (verifiedUid) {
      user = await dbGet("SELECT * FROM users WHERE firebase_uid = ?", [verifiedUid]);
    }

    if (!user) {
      user = await dbGet("SELECT * FROM users WHERE email = ?", [verifiedEmail]);
      if (user) {
        // Link existing email account to Google identity
        await dbRun(
          "UPDATE users SET firebase_uid = ?, auth_provider = 'google', name = COALESCE(name, ?), profile_image = COALESCE(profile_image, ?), last_login = NOW() WHERE id = ?",
          [verifiedUid, verifiedName, verifiedPicture, user.id]
        );
        user.firebase_uid = verifiedUid;
        user.auth_provider = 'google';
      }
    }

    let userId;
    let userRole = 'student';

    // 3. Create new user in MySQL database if not found
    if (!user) {
      const dummyPassword = await bcrypt.hash(`google_${verifiedUid || 'oauth'}_${Date.now()}`, 10);
      const nameToUse = verifiedName || verifiedEmail.split("@")[0];
      const avatarToUse = verifiedPicture || `https://api.dicebear.com/7.x/bottts/svg?seed=${verifiedUid || verifiedEmail}`;

      const result = await dbRun(
        "INSERT INTO users (email, password_hash, role, firebase_uid, auth_provider, name, profile_image, created_at, last_login) VALUES (?, ?, ?, ?, 'google', ?, ?, NOW(), NOW())",
        [verifiedEmail, dummyPassword, 'student', verifiedUid, nameToUse, avatarToUse]
      );
      userId = result.lastID;
      userRole = 'student';

      await dbRun(
        "INSERT INTO profiles (user_id, full_name, avatar, current_level, points, streak_days, last_active_date, onboarding_completed, assessment_completed) VALUES (?, ?, ?, 1, 100, 1, CURDATE(), 1, 0)",
        [userId, nameToUse, avatarToUse]
      );

      user = { id: userId, email: verifiedEmail, role: 'student', firebase_uid: verifiedUid, auth_provider: 'google', name: nameToUse, profile_image: avatarToUse };
    } else {
      userId = user.id;
      userRole = user.role || 'student';
      // Update last_login timestamp and profile image if available
      await dbRun(
        "UPDATE users SET last_login = NOW(), profile_image = COALESCE(profile_image, ?) WHERE id = ?",
        [verifiedPicture || null, userId]
      );
    }

    // 4. Ensure profile exists in MySQL database
    let profile = await dbGet("SELECT * FROM profiles WHERE user_id = ?", [userId]);
    if (!profile) {
      const nameToUse = user.name || verifiedName || verifiedEmail.split("@")[0];
      const avatarToUse = user.profile_image || verifiedPicture || `https://api.dicebear.com/7.x/bottts/svg?seed=${userId}`;
      await dbRun(
        "INSERT INTO profiles (user_id, full_name, avatar, current_level, points, streak_days, last_active_date, onboarding_completed, assessment_completed) VALUES (?, ?, ?, 1, 100, 1, CURDATE(), 1, 0)",
        [userId, nameToUse, avatarToUse]
      );
      profile = await dbGet("SELECT * FROM profiles WHERE user_id = ?", [userId]);
    }

    // 5. Generate secure JWT session token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: userRole },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        full_name: profile?.full_name || user.name || verifiedName || verifiedEmail.split("@")[0],
        role: userRole,
        firebase_uid: user.firebase_uid,
        google_uid: user.firebase_uid,
        auth_provider: user.auth_provider || 'google',
        onboarding_completed: profile?.onboarding_completed || 1,
        assessment_completed: profile?.assessment_completed || 0,
        profile
      }
    });
  } catch (err) {
    next(err);
  }
});

app.post("/api/auth/logout", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    await dbRun(
      "UPDATE study_sessions SET status = 'ended', ended_at = NOW() WHERE user_id = ? AND status IN ('active', 'paused')",
      [userId]
    );
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

app.get("/api/auth/me", authenticateToken, async (req, res, next) => {
  try {
    const user = await dbGet("SELECT id, email, role FROM users WHERE id = ?", [req.user.userId]);
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const profile = await dbGet("SELECT * FROM profiles WHERE user_id = ?", [req.user.userId]);
    const interests = await dbAll("SELECT interest_name FROM user_interests WHERE user_id = ?", [req.user.userId]);

    res.json({
      ...user,
      role: user.role || 'student',
      profile: {
        ...profile,
        interests: interests.map(i => i.interest_name)
      }
    });
  } catch (err) {
    next(err);
  }
});

app.post("/api/auth/profile-setup", authenticateToken, async (req, res, next) => {
  const { full_name, avatar, interests } = req.body;
  if (!full_name) {
    return res.status(400).json({ error: "Full name is required." });
  }
  try {
    await dbRun(
      "UPDATE profiles SET full_name = ?, avatar = ?, onboarding_completed = 1 WHERE user_id = ?",
      [full_name, avatar, req.user.userId]
    );

    // Re-insert interests
    await dbRun("DELETE FROM user_interests WHERE user_id = ?", [req.user.userId]);
    if (interests && Array.isArray(interests)) {
      for (const interest of interests) {
        await dbRun(
          "INSERT IGNORE INTO user_interests (user_id, interest_name) VALUES (?, ?)",
          [req.user.userId, interest]
        );
      }
    }

    res.json({ success: true, message: "Profile configured successfully." });
  } catch (err) {
    next(err);
  }
});

app.post("/api/auth/assessment", authenticateToken, async (req, res, next) => {
  const { score, level } = req.body;
  try {
    await dbRun(
      "UPDATE profiles SET assessment_completed = 1, points = points + ?, current_level = GREATEST(current_level, ?) WHERE user_id = ?",
      [score || 100, level || 2, req.user.userId]
    );
    res.json({ success: true, message: "Assessment recorded successfully." });
  } catch (err) {
    next(err);
  }
});

// ----------------------------------------------------
// NETWORK & CROSS-DEVICE SYNC ROUTES
// ----------------------------------------------------

app.get("/api/network/status", (req, res) => {
  res.json({
    status: "online",
    serverTime: new Date().toISOString(),
    host: req.headers.host
  });
});

// Calendar Events API (per authenticated user)
app.get("/api/calendar", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const events = await dbAll(
      "SELECT id, title, course, time, duration, type, date, completed FROM calendar_events WHERE user_id = ? ORDER BY date ASC, time ASC",
      [userId]
    );
    const formatted = events.map(e => ({
      ...e,
      completed: Boolean(e.completed)
    }));
    res.json(formatted);
  } catch (err) {
    next(err);
  }
});

app.post("/api/calendar", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const { title, course, time, duration, type, date } = req.body;
    if (!title || !date) {
      return res.status(400).json({ error: "Title and date are required." });
    }
    const result = await dbRun(
      "INSERT INTO calendar_events (user_id, title, course, time, duration, type, date, completed) VALUES (?, ?, ?, ?, ?, ?, ?, 0)",
      [userId, title, course || "", time || "09:00", duration || "1 hour", type || "study", date]
    );
    const newEvent = await dbGet("SELECT id, title, course, time, duration, type, date, completed FROM calendar_events WHERE id = ?", [result.lastID]);
    res.status(201).json({
      ...newEvent,
      completed: Boolean(newEvent.completed)
    });
  } catch (err) {
    next(err);
  }
});

app.put("/api/calendar/:id", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const eventId = req.params.id;
    const existing = await dbGet("SELECT * FROM calendar_events WHERE id = ? AND user_id = ?", [eventId, userId]);
    if (!existing) {
      return res.status(404).json({ error: "Event not found." });
    }
    const title = req.body.title !== undefined ? req.body.title : existing.title;
    const course = req.body.course !== undefined ? req.body.course : existing.course;
    const time = req.body.time !== undefined ? req.body.time : existing.time;
    const duration = req.body.duration !== undefined ? req.body.duration : existing.duration;
    const type = req.body.type !== undefined ? req.body.type : existing.type;
    const date = req.body.date !== undefined ? req.body.date : existing.date;
    const completed = req.body.completed !== undefined ? (req.body.completed ? 1 : 0) : existing.completed;

    await dbRun(
      "UPDATE calendar_events SET title = ?, course = ?, time = ?, duration = ?, type = ?, date = ?, completed = ? WHERE id = ? AND user_id = ?",
      [title, course, time, duration, type, date, completed, eventId, userId]
    );
    const updated = await dbGet("SELECT id, title, course, time, duration, type, date, completed FROM calendar_events WHERE id = ?", [eventId]);
    res.json({
      ...updated,
      completed: Boolean(updated.completed)
    });
  } catch (err) {
    next(err);
  }
});

app.delete("/api/calendar/:id", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const eventId = req.params.id;
    const existing = await dbGet("SELECT * FROM calendar_events WHERE id = ? AND user_id = ?", [eventId, userId]);
    if (!existing) {
      return res.status(404).json({ error: "Event not found." });
    }
    await dbRun("DELETE FROM calendar_events WHERE id = ? AND user_id = ?", [eventId, userId]);
    res.json({ success: true, message: "Event deleted successfully." });
  } catch (err) {
    next(err);
  }
});

// User Settings API (per authenticated user)
app.get("/api/settings", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    let settings = await dbGet("SELECT theme, font_size, notifications_enabled, custom_api_url FROM user_settings WHERE user_id = ?", [userId]);
    if (!settings) {
      await dbRun("INSERT INTO user_settings (user_id, theme, font_size, notifications_enabled) VALUES (?, 'dark', 'medium', 1)", [userId]);
      settings = { theme: 'dark', font_size: 'medium', notifications_enabled: 1, custom_api_url: null };
    }
    res.json({
      theme: settings.theme || 'dark',
      font_size: settings.font_size || 'medium',
      notifications_enabled: Boolean(settings.notifications_enabled),
      custom_api_url: settings.custom_api_url || null
    });
  } catch (err) {
    next(err);
  }
});

app.post("/api/settings", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const { theme, font_size, notifications_enabled, custom_api_url } = req.body;
    
    let existing = await dbGet("SELECT * FROM user_settings WHERE user_id = ?", [userId]);
    if (existing) {
      await dbRun(
        "UPDATE user_settings SET theme = COALESCE(?, theme), font_size = COALESCE(?, font_size), notifications_enabled = COALESCE(?, notifications_enabled), custom_api_url = COALESCE(?, custom_api_url), updated_at = CURRENT_TIMESTAMP WHERE user_id = ?",
        [
          theme || null,
          font_size || null,
          notifications_enabled !== undefined ? (notifications_enabled ? 1 : 0) : null,
          custom_api_url !== undefined ? custom_api_url : null,
          userId
        ]
      );
    } else {
      await dbRun(
        "INSERT INTO user_settings (user_id, theme, font_size, notifications_enabled, custom_api_url) VALUES (?, ?, ?, ?, ?)",
        [
          userId,
          theme || 'dark',
          font_size || 'medium',
          notifications_enabled !== undefined ? (notifications_enabled ? 1 : 0) : 1,
          custom_api_url || null
        ]
      );
    }
    const updated = await dbGet("SELECT theme, font_size, notifications_enabled, custom_api_url FROM user_settings WHERE user_id = ?", [userId]);
    res.json({
      theme: updated.theme,
      font_size: updated.font_size,
      notifications_enabled: Boolean(updated.notifications_enabled),
      custom_api_url: updated.custom_api_url
    });
  } catch (err) {
    next(err);
  }
});

// ----------------------------------------------------
// UNIFIED TOPIC-WISE QUIZ SYSTEM (Persistent DB & Ollama AI)
// ----------------------------------------------------
const quizRouter = createQuizRouter({ dbRun, dbGet, dbAll, JWT_SECRET, authenticateToken });
app.use(quizRouter);

// ----------------------------------------------------
// Real-time Session & Progress Tracking is configured in the unified stats section below
// ----------------------------------------------------

// Enrolled courses endpoint (Strict User Isolation)
app.get("/api/progress/enrolled-courses", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;

    const enrolledRows = await dbAll(
      `SELECT c.id, c.title, c.description, c.skill, c.category, c.level, c.thumbnail, e.enrolled_at 
       FROM enrollments e 
       JOIN courses c ON e.course_id = c.id 
       WHERE e.user_id = ? 
       ORDER BY e.enrolled_at DESC`,
      [userId]
    );

    const enrolledCourses = [];
    for (const c of enrolledRows) {
      const totalModRow = await dbGet("SELECT COUNT(*) as count FROM modules WHERE course_id = ?", [c.id]);
      let totalModules = totalModRow ? totalModRow.count : 0;
      if (totalModules === 0) {
        const topicCountRow = await dbGet("SELECT COUNT(*) as count FROM course_topics WHERE course_id = ?", [c.id]);
        totalModules = topicCountRow ? topicCountRow.count : 5;
      }

      const completedModRow = await dbGet(
        `SELECT COUNT(DISTINCT up.lesson_id) as count 
         FROM user_progress up 
         JOIN modules m ON up.lesson_id = m.id 
         WHERE up.user_id = ? AND m.course_id = ? AND up.completed = 1`,
        [userId, c.id]
      );
      let completedModules = completedModRow ? completedModRow.count : 0;
      if (completedModules === 0) {
        const directCount = await dbGet(
          "SELECT COUNT(*) as count FROM user_progress WHERE user_id = ? AND lesson_id LIKE ? AND completed = 1",
          [userId, `%${c.id}%`]
        );
        completedModules = directCount ? directCount.count : 0;
      }

      const progressPercent = totalModules > 0 ? Math.min(100, Math.round((completedModules / totalModules) * 100)) : 0;

      enrolledCourses.push({
        ...c,
        totalModules,
        completedModules,
        progressPercent
      });
    }

    res.json(enrolledCourses);
  } catch (err) {
    next(err);
  }
});

// Enrolled Courses & Skill Distribution endpoint (Strict User Isolation)
app.get("/api/progress/skill-distribution", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;

    // Fetch ONLY actual enrolled courses for the logged-in user
    const enrolledRows = await dbAll(
      `SELECT c.id, c.title, c.skill, c.category 
       FROM enrollments e 
       JOIN courses c ON e.course_id = c.id 
       WHERE e.user_id = ?
       ORDER BY e.enrolled_at DESC`,
      [userId]
    );

    if (!enrolledRows || enrolledRows.length === 0) {
      return res.json([]);
    }

    const colors = ["#8b5cf6", "#ec4899", "#3b82f6", "#10b981", "#f59e0b", "#06b6d4"];

    const skillDistribution = [];
    for (let i = 0; i < enrolledRows.length; i++) {
      const c = enrolledRows[i];
      const totalModRow = await dbGet("SELECT COUNT(*) as count FROM modules WHERE course_id = ?", [c.id]);
      let total = (totalModRow && totalModRow.count > 0) ? totalModRow.count : 0;
      if (total === 0) {
        const topicCountRow = await dbGet("SELECT COUNT(*) as count FROM course_topics WHERE course_id = ?", [c.id]);
        total = topicCountRow ? topicCountRow.count : 5;
      }

      const completedModRow = await dbGet(
        `SELECT COUNT(DISTINCT up.lesson_id) as count 
         FROM user_progress up 
         JOIN modules m ON up.lesson_id = m.id 
         WHERE up.user_id = ? AND m.course_id = ? AND up.completed = 1`,
        [userId, c.id]
      );
      let completed = completedModRow ? completedModRow.count : 0;

      // Also check quiz attempts
      const quizRow = await dbGet(
        `SELECT COUNT(DISTINCT quiz_id) as count FROM user_quiz_attempts WHERE user_id = ? AND course_id = ? AND percentage >= 50`,
        [userId, c.id]
      );
      const quizCompleted = quizRow ? quizRow.count : 0;
      completed = Math.max(completed, quizCompleted);

      const value = Math.min(100, Math.round((completed / total) * 100));

      skillDistribution.push({
        id: c.id,
        courseId: c.id,
        title: c.title,
        name: c.title,
        skill: c.skill || c.category || c.title,
        completed,
        total,
        value,
        color: colors[i % colors.length]
      });
    }

    res.json(skillDistribution);
  } catch (err) {
    next(err);
  }
});


// Check course enrollment status
app.get("/api/courses/:courseId/enrollment-status", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const { courseId } = req.params;
    const enrolled = await dbGet("SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?", [userId, courseId]);
    res.json({ isEnrolled: Boolean(enrolled) });
  } catch (err) {
    next(err);
  }
});

// Enroll course endpoint
app.post("/api/courses/:courseId/enroll", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const { courseId } = req.params;
    await dbRun(
      "INSERT IGNORE INTO enrollments (user_id, course_id) VALUES (?, ?)",
      [userId, courseId]
    );
    res.json({ success: true, isEnrolled: true, message: `Enrolled in course ${courseId}` });
  } catch (err) {
    next(err);
  }
});

// Unenroll course endpoint
app.delete("/api/courses/:courseId/enroll", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const { courseId } = req.params;
    await dbRun(
      "DELETE FROM enrollments WHERE user_id = ? AND course_id = ?",
      [userId, courseId]
    );
    res.json({ success: true, isEnrolled: false, message: `Unenrolled from course ${courseId}` });
  } catch (err) {
    next(err);
  }
});

// ----------------------------------------------------
// 2. COURSES & LEARNING PATHS ROUTES
// ----------------------------------------------------

app.get("/api/categories", async (req, res, next) => {
  try {
    const categories = await dbAll(`
      SELECT cat.id, cat.name, cat.color, COUNT(c.id) as course_count
      FROM categories cat
      LEFT JOIN courses c ON cat.id = c.category_id
      GROUP BY cat.id, cat.name, cat.color
    `);
    res.json(categories);
  } catch (err) {
    next(err);
  }
});

app.get("/api/courses", async (req, res, next) => {
  const { search, category, difficulty, price_type, language } = req.query;
  
  let query = "SELECT DISTINCT c.* FROM courses c";
  let params = [];
  let conditions = [];

  if (price_type || language || (search && search.trim() !== "")) {
    query += " LEFT JOIN modules m ON c.id = m.course_id";
  }

  if (category && category !== "All Categories" && category !== "all") {
    conditions.push("(LOWER(c.category) = LOWER(?) OR LOWER(c.skill) = LOWER(?))");
    params.push(category, category);
  }
  if (difficulty && difficulty !== "All Difficulties" && difficulty !== "all") {
    conditions.push("LOWER(c.level) = LOWER(?)");
    params.push(difficulty);
  }
  if (price_type) {
    conditions.push("m.price_type = ?");
    params.push(price_type);
  }
  if (language) {
    conditions.push("m.language = ?");
    params.push(language);
  }
  if (search && search.trim() !== "") {
    conditions.push("(c.title LIKE ? OR c.description LIKE ? OR c.skill LIKE ? OR c.category LIKE ? OR m.title LIKE ?)");
    const term = `%${search}%`;
    params.push(term, term, term, term, term);
  }

  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  }

  try {
    const courses = await dbAll(query, params);
    const moduleCounts = await dbAll("SELECT course_id, COUNT(*) as count FROM modules GROUP BY course_id");
    const countMap = {};
    for (const row of moduleCounts) {
      countMap[row.course_id] = parseInt(row.count, 10);
    }

    const mapped = courses.map((c) => {
      const modCount = countMap[c.id] || c.modules_count || 5;
      return {
        ...c,
        difficulty: c.level || "Beginner",
        category: c.category || c.skill || "Programming",
        image_url: c.thumbnail || "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5",
        modules_count: modCount,
        duration: c.dur || "4h 30m"
      };
    });
    res.json(mapped);
  } catch (err) {
    next(err);
  }
});

// Unified Course Fetch Handler for GET /api/course/:id and GET /api/courses/:id
async function handleGetCourseById(req, res, next) {
  const rawId = req.params.id || req.params.skill || "";
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  let userId = null;
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      userId = decoded.userId;
    } catch (err) {}
  }

  try {
    // 1. Direct ID match
    let course = await dbGet("SELECT * FROM courses WHERE id = ?", [rawId]);
    
    // 2. Alias & Skill Fallback (resolves legacy frontend IDs like react-mastery -> react-full)
    if (!course) {
      if (rawId.includes("react")) {
        course = await dbGet("SELECT * FROM courses WHERE id = 'react-full' OR LOWER(skill) LIKE '%react%' LIMIT 1");
      } else if (rawId.includes("ai") || rawId.includes("ml")) {
        course = await dbGet("SELECT * FROM courses WHERE id = 'ml-for-everyone' OR LOWER(skill) LIKE '%machine%' LIMIT 1");
      } else if (rawId.includes("dsa") || rawId.includes("algo")) {
        course = await dbGet("SELECT * FROM courses WHERE id = 'cpp-full' OR LOWER(skill) LIKE '%c++%' OR LOWER(title) LIKE '%algorithm%' LIMIT 1");
      } else if (rawId.includes("python")) {
        course = await dbGet("SELECT * FROM courses WHERE id = 'python-full' LIMIT 1");
      } else {
        course = await dbGet("SELECT * FROM courses WHERE LOWER(skill) = LOWER(?) OR LOWER(category) = LOWER(?) OR LOWER(title) LIKE ? LIMIT 1", [rawId, rawId, `%${rawId}%`]);
      }
    }

    // 3. Guaranteed Fallback
    if (!course) {
      course = await dbGet("SELECT * FROM courses LIMIT 1");
    }

    const actualCourseId = course.id;
    let modules = await dbAll("SELECT * FROM modules WHERE course_id = ? ORDER BY `order` ASC", [actualCourseId]);
    
    if (modules.length === 0) {
      modules = [
        { id: `${actualCourseId}-m1`, course_id: actualCourseId, title: `Introduction to ${course.title}`, videoId: course.videoId || "rfscVS0vtbw", video_url: `https://www.youtube.com/embed/${course.videoId || "rfscVS0vtbw"}`, duration: "15:00", order: 1 },
        { id: `${actualCourseId}-m2`, course_id: actualCourseId, title: `Core Concepts & Practical Guide`, videoId: "bMknfKXIFA8", video_url: "https://www.youtube.com/embed/bMknfKXIFA8", duration: "25:00", order: 2 }
      ];
    }

    let lastLessonId = null;
    if (userId) {
      await dbRun(
        "INSERT INTO enrollments (user_id, course_id, last_accessed_at) VALUES (?, ?, NOW()) ON DUPLICATE KEY UPDATE last_accessed_at = NOW()",
        [userId, actualCourseId]
      );
      const progress = await dbAll("SELECT lesson_id, completed, watched_duration, last_position_seconds FROM user_progress WHERE user_id = ?", [userId]);
      const enrollment = await dbGet("SELECT last_lesson_id FROM enrollments WHERE user_id = ? AND course_id = ?", [userId, actualCourseId]);
      lastLessonId = enrollment?.last_lesson_id || null;
      const bookmarks = await dbAll("SELECT lesson_id FROM bookmarks WHERE user_id = ?", [userId]);
      const notes = await dbAll("SELECT lesson_id, notes_text FROM custom_notes WHERE user_id = ?", [userId]);
      
      const progressMap = new Map(progress.map(p => [
        p.lesson_id,
        {
          completed: p.completed,
          watchedDuration: p.watched_duration,
          lastPosition: p.last_position_seconds !== null && p.last_position_seconds !== undefined ? p.last_position_seconds : (p.watched_duration || 0)
        }
      ]));
      const bookmarkedIds = new Set(bookmarks.map(b => b.lesson_id));
      const notesMap = new Map(notes.map(n => [n.lesson_id, n.notes_text]));
      
      modules = modules.map(m => {
        const p = progressMap.get(m.id);
        const lastPos = p?.lastPosition || 0;
        return {
          ...m,
          completed: p?.completed || 0,
          watchedDuration: p?.watchedDuration || 0,
          lastPosition: lastPos,
          bookmarked: bookmarkedIds.has(m.id) ? 1 : 0,
          custom_note: notesMap.get(m.id) || "",
          video_url: m.video_url || `https://www.youtube.com/embed/${m.videoId}`,
          video_duration: m.video_duration || m.duration
        };
      });
    } else {
      modules = modules.map(m => ({
        ...m,
        completed: 0,
        watchedDuration: 0,
        lastPosition: 0,
        video_url: m.video_url || `https://www.youtube.com/embed/${m.videoId}`,
        video_duration: m.video_duration || m.duration
      }));
    }
    
    res.json({
      ...course,
      category: course.skill || course.category,
      image_url: course.thumbnail,
      modules: modules,
      lessons: modules,
      last_lesson_id: lastLessonId
    });
  } catch (err) {
    next(err);
  }
}

app.get("/api/course/:id", handleGetCourseById);
app.get("/api/courses/:id", handleGetCourseById);

app.get("/api/lesson/:id", async (req, res, next) => {
  try {
    const module = await dbGet("SELECT * FROM modules WHERE id = ?", [req.params.id]);
    if (!module) {
      return res.status(404).json({ error: "Module not found." });
    }
    res.json({
      ...module,
      video_url: module.video_url || `https://www.youtube.com/embed/${module.videoId}`,
      video_duration: module.video_duration || module.duration
    });
  } catch (err) {
    next(err);
  }
});

app.get("/api/courses/modules/:id", async (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  let userId = null;
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      userId = decoded.userId;
    } catch (err) {}
  }

  try {
    const module = await dbGet("SELECT * FROM modules WHERE id = ?", [req.params.id]);
    if (!module) {
      return res.status(404).json({ error: "Module not found." });
    }

    let progress = null;
    if (userId) {
      progress = await dbGet("SELECT completed, watched_duration, last_position_seconds FROM user_progress WHERE user_id = ? AND lesson_id = ?", [userId, req.params.id]);
    }

    const lastPos = progress?.last_position_seconds !== null && progress?.last_position_seconds !== undefined
      ? progress.last_position_seconds
      : (progress?.watched_duration || 0);

    res.json({
      ...module,
      completed: progress?.completed || 0,
      watchedDuration: progress?.watched_duration || 0,
      lastPosition: lastPos,
      video_url: module.video_url || `https://www.youtube.com/embed/${module.videoId}`,
      video_duration: module.video_duration || module.duration
    });
  } catch (err) {
    next(err);
  }
});

// ----------------------------------------------------
// ADMIN ROUTES (FIXES 404)
// ----------------------------------------------------

// SECURITY: All /api/admin/* routes require BOTH authenticateToken AND requireAdmin
app.post("/api/admin/courses", authenticateToken, requireAdmin, async (req, res, next) => {
  const { id, title, description, category, difficulty, duration } = req.body;
  try {
    const cat = await dbGet("SELECT id FROM categories WHERE name = ?", [category]);
    await dbRun(
      "INSERT INTO courses (id, title, description, skill, category, category_id, thumbnail, level) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [id, title, description, category, category, cat?.id || 1, "https://images.unsplash.com/photo-1516321318423-f06f85e504b3", difficulty || "Beginner"]
    );
    res.status(201).json({ success: true });
  } catch (err) {
    next(err);
  }
});

app.delete("/api/admin/courses/:id", authenticateToken, requireAdmin, async (req, res, next) => {
  try {
    await dbRun("DELETE FROM courses WHERE id = ?", [req.params.id]);
    await dbRun("DELETE FROM modules WHERE course_id = ?", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

app.post("/api/admin/modules", authenticateToken, requireAdmin, async (req, res, next) => {
  const { course_id, title, duration, video_url, video_duration, channel_name, rating, level, price_type, language } = req.body;
  const id = `mod-${Date.now()}`;

  // Robust YouTube ID extraction
  const extractId = (url) => {
    if (!url) return null;
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/);
    return match ? match[1] : null;
  };
  const videoId = extractId(video_url);

  try {
    await dbRun(
      "INSERT INTO modules (id, course_id, title, video_url, videoId, duration, video_duration, channel_name, rating, level, price_type, language, `order`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [id, course_id, title, video_url, videoId, duration, video_duration, channel_name || "Self Taught", rating || 4.8, level || "Beginner", price_type || "Free", language || "English", 1]
    );
    res.status(201).json({ success: true, id });
  } catch (err) {
    next(err);
  }
});

app.put("/api/admin/modules/:id", authenticateToken, requireAdmin, async (req, res, next) => {
  const { title, video_url, video_duration } = req.body;
  try {
    await dbRun(
      "UPDATE modules SET title = ?, video_url = ?, duration = ? WHERE id = ?",
      [title, video_url, video_duration, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

app.delete("/api/admin/modules/:id", authenticateToken, requireAdmin, async (req, res, next) => {
  try {
    await dbRun("DELETE FROM modules WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

app.post("/api/progress/update", authenticateToken, async (req, res, next) => {
  const { lessonId, completed, watchedDuration, totalDuration, timestamp, courseId } = req.body;
  const userId = req.user.userId || req.user.id;
  
  if (!lessonId) {
    return res.status(400).json({ error: "lessonId is required." });
  }

  try {
    const currentTimestamp = Math.floor(timestamp !== undefined ? timestamp : (watchedDuration || 0));
    const totalWatched = Math.floor(watchedDuration || currentTimestamp || 0);

    // Auto-enroll and track last accessed lesson for the course
    const actualCourseId = courseId || (await dbGet("SELECT course_id FROM modules WHERE id = ?", [lessonId]))?.course_id;
    if (actualCourseId) {
      await dbRun(
        `INSERT INTO enrollments (user_id, course_id, last_lesson_id, last_accessed_at)
         VALUES (?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE
           last_lesson_id = VALUES(last_lesson_id),
           last_accessed_at = NOW()`,
        [userId, actualCourseId, lessonId]
      );
    }

    // Check if already completed
    const existing = await dbGet("SELECT completed FROM user_progress WHERE user_id = ? AND lesson_id = ?", [userId, lessonId]);
    const previouslyCompleted = existing && existing.completed === 1;

    // If totalDuration is provided, check if we should auto-complete (90% threshold)
    let isCompleted = completed || previouslyCompleted ? 1 : 0;
    if (totalWatched && totalDuration && totalWatched / totalDuration >= 0.9) {
      isCompleted = 1;
    }

    await dbRun(
      `INSERT INTO user_progress (user_id, course_id, lesson_id, completed, watched_duration, last_position_seconds, completed_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE
         course_id = COALESCE(VALUES(course_id), course_id),
         completed = GREATEST(completed, VALUES(completed)),
         watched_duration = GREATEST(watched_duration, VALUES(watched_duration)),
         last_position_seconds = VALUES(last_position_seconds),
         completed_at = IF(VALUES(completed) = 1 AND completed_at IS NULL, NOW(), completed_at),
         updated_at = NOW()`,
      [userId, actualCourseId || null, lessonId, isCompleted, totalWatched, currentTimestamp, isCompleted ? new Date() : null]
    );

    let pointsAwarded = 0;
    // Only award points if completing for the very first time
    if (isCompleted && !previouslyCompleted) {
      const profile = await dbGet("SELECT points, streak_days, last_active_date FROM profiles WHERE user_id = ?", [userId]);
      if (!profile) {
        await dbRun(
          "INSERT IGNORE INTO profiles (user_id, full_name, last_active_date) VALUES (?, ?, ?)",
          [userId, "Student", new Date().toISOString().split("T")[0]]
        );
      }

      const currentProfile = profile || { points: 0, streak_days: 0, last_active_date: null };
      const todayStr = new Date().toISOString().split("T")[0];

      let newStreak = currentProfile.streak_days || 0;
      if (currentProfile.last_active_date !== todayStr) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];

        if (currentProfile.last_active_date === yesterdayStr || !currentProfile.last_active_date) {
          newStreak += 1;
        } else {
          newStreak = 1;
        }
      }

      pointsAwarded = 50;
      const newPoints = (Number(currentProfile.points) || 0) + pointsAwarded;
      const newLevel = Math.floor(newPoints / 500) + 1;

      await dbRun(
        "UPDATE profiles SET points = ?, current_level = ?, streak_days = ?, last_active_date = ? WHERE user_id = ?",
        [newPoints, newLevel, newStreak, todayStr, userId]
      );
    }

    res.json({
      success: true,
      pointsAwarded,
      completed: isCompleted,
      watchedDuration: totalWatched,
      lastPosition: currentTimestamp
    });
  } catch (err) {
    next(err);
  }
});

app.post("/api/courses/modules/:id/complete", authenticateToken, async (req, res, next) => {
  try {
    const lessonId = req.params.id;
    const userId = req.user.userId;
    await dbRun(
      "INSERT INTO user_progress (user_id, lesson_id, completed, watched_duration, completed_at) VALUES (?, ?, 1, 100, NOW()) ON DUPLICATE KEY UPDATE completed = 1, completed_at = COALESCE(completed_at, NOW())",
      [userId, lessonId]
    );
    res.json({ success: true, pointsAwarded: 50, streak: 1 });
  } catch (err) {
    next(err);
  }
});

app.post("/api/courses/modules/:id/bookmark", authenticateToken, async (req, res, next) => {
  const moduleId = req.params.id;
  const userId = req.user.userId;
  try {
    const existing = await dbGet("SELECT * FROM bookmarks WHERE user_id = ? AND lesson_id = ?", [userId, moduleId]);
    if (existing) {
      await dbRun("DELETE FROM bookmarks WHERE user_id = ? AND lesson_id = ?", [userId, moduleId]);
      res.json({ bookmarked: 0 });
    } else {
      await dbRun("INSERT INTO bookmarks (user_id, lesson_id) VALUES (?, ?)", [userId, moduleId]);
      res.json({ bookmarked: 1 });
    }
  } catch (err) {
    next(err);
  }
});

app.post("/api/courses/modules/:id/notes", authenticateToken, async (req, res, next) => {
  const moduleId = req.params.id;
  const userId = req.user.userId;
  const { notes } = req.body;
  if (notes === undefined) {
    return res.status(400).json({ error: "Notes content is required." });
  }
  try {
    await dbRun(
      "INSERT INTO custom_notes (user_id, lesson_id, notes_text) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE notes_text = VALUES(notes_text), updated_at = NOW()",
      [userId, moduleId, notes]
    );
    res.json({ success: true, notes });
  } catch (err) {
    next(err);
  }
});

app.get("/api/ai/recommendations", authenticateToken, async (req, res, next) => {
  try {
    const interests = await dbAll("SELECT interest_name FROM user_interests WHERE user_id = ?", [req.user.userId]);
    const interestNames = interests.map(i => i.interest_name.toLowerCase());
    
    const completedProgress = await dbAll("SELECT lesson_id FROM user_progress WHERE user_id = ? AND completed = 1", [req.user.userId]);
    const completedIds = new Set(completedProgress.map(p => p.lesson_id));
    
    const allModules = await dbAll("SELECT m.*, c.title as course_title, c.skill as category FROM modules m JOIN courses c ON m.course_id = c.id");
    
    let recommended = allModules.filter(m => !completedIds.has(m.id));
    
    recommended.sort((a, b) => {
      const aMatch = interestNames.some(interest => (a.category?.toLowerCase() || "").includes(interest) || a.title.toLowerCase().includes(interest)) ? 1 : 0;
      const bMatch = interestNames.some(interest => (b.category?.toLowerCase() || "").includes(interest) || b.title.toLowerCase().includes(interest)) ? 1 : 0;
      
      if (aMatch !== bMatch) {
        return bMatch - aMatch;
      }
      return (b.rating || 0) - (a.rating || 0);
    });
    
    res.json(recommended.slice(0, 4));
  } catch (err) {
    next(err);
  }
});

// ----------------------------------------------------
// (Quiz routes are cleanly managed by quizRouter mounted above)
// ----------------------------------------------------

// 5. Generate Dynamic AI Quiz for any topic/skill
app.post("/api/quizzes/generate-ai", authenticateToken, async (req, res, next) => {
  try {
    const { topic, skill } = req.body;
    const topicError = validateMaxLength(topic, "Topic", API_LIMITS.MAX_TOPIC_LENGTH);
    if (topicError) {
      return res.status(400).json({ error: topicError });
    }

    const skillError = skill ? validateMaxLength(skill, "Skill", API_LIMITS.MAX_TOPIC_LENGTH) : null;
    if (skillError) {
      return res.status(400).json({ error: skillError });
    }

    const aiQuestions = await generateAIQuizResponse(topic.trim(), skill?.trim());
    res.json({
      topic: topic.trim(),
      skill: (skill || topic).trim(),
      questions: aiQuestions
    });
  } catch (err) {
    next(err);
  }
});

// ----------------------------------------------------
// STUDY NOTES & CURATED SKILL REFERENCES ENDPOINTS
// ----------------------------------------------------

// Get Curated Skill Reference Notes & Docs Links
app.get("/api/notes/reference/:skill", authenticateToken, async (req, res, next) => {
  try {
    const skill = safeRouteParam(req.params.skill);
    if (!skill) {
      return res.status(400).json({ error: "Invalid skill parameter." });
    }
    const notesMarkdown = getCuratedSkillNotes(skill);
    res.json({
      skill,
      notes: notesMarkdown
    });
  } catch (err) {
    next(err);
  }
});

// Generate AI Custom Study Notes for any topic
app.post("/api/ai/notes", authenticateToken, async (req, res, next) => {
  try {
    const { topic } = req.body;
    const topicError = validateMaxLength(topic, "Topic", API_LIMITS.MAX_TOPIC_LENGTH);
    if (topicError) {
      return res.status(400).json({ error: topicError });
    }

    const notesMarkdown = await getNotesResponse(topic.trim());
    res.json({
      topic: topic.trim(),
      notes: notesMarkdown
    });
  } catch (err) {
    next(err);
  }
});

// Get Course Topics and Full Study Notes breakdown (Auto-generates if missing)
app.get("/api/courses/:courseId/topics", authenticateToken, async (req, res, next) => {
  try {
    const { courseId } = req.params;
    let topics = await dbAll(
      `SELECT id, course_id, title, order_index, video_timestamp_seconds, notes_content
       FROM course_topics
       WHERE course_id = ?
       ORDER BY order_index ASC`,
      [courseId]
    );

    // If no topics pre-seeded, dynamically compile topics for this course & store in DB
    if (!topics || topics.length === 0) {
      const course = await dbGet(`SELECT title, skill, category FROM courses WHERE id = ?`, [courseId]);
      const generatedTopics = generateCourseTopics(
        course?.title || courseId,
        course?.skill || "Programming",
        course?.category || "General"
      );

      for (const t of generatedTopics) {
        await dbRun(
          `INSERT INTO course_topics (course_id, title, order_index, video_timestamp_seconds, notes_content)
           VALUES (?, ?, ?, ?, ?)`,
          [courseId, t.title, t.order_index, t.video_timestamp_seconds, t.notes_content]
        );
      }

      topics = await dbAll(
        `SELECT id, course_id, title, order_index, video_timestamp_seconds, notes_content
         FROM course_topics
         WHERE course_id = ?
         ORDER BY order_index ASC`,
        [courseId]
      );
    }

    res.json(topics);
  } catch (err) {
    next(err);
  }
});

// ── Real-Time App Usage & Streak Calculation Helper ───────────────────────
function getLocalDateStr(d = new Date()) {
  return d.toLocaleDateString("en-CA");
}

async function calculateUserStreak(userId) {
  // Query distinct dates of actual active study (>= 60s in study_activity_logs, quizzes, completed lessons, code submissions)
  const sessionDates = await dbAll(
    `SELECT DATE_FORMAT(activity_date, '%Y-%m-%d') as day
     FROM study_activity_logs
     WHERE user_id = ?
     GROUP BY activity_date
     HAVING SUM(duration_seconds) >= 60`,
    [userId]
  );
  const progressDates = await dbAll(
    "SELECT DISTINCT DATE_FORMAT(updated_at, '%Y-%m-%d') as day FROM user_progress WHERE user_id = ? AND completed = 1",
    [userId]
  );
  const quizDates = await dbAll(
    "SELECT DISTINCT DATE_FORMAT(attempted_at, '%Y-%m-%d') as day FROM user_quiz_attempts WHERE user_id = ?",
    [userId]
  );
  const subDates = await dbAll(
    "SELECT DISTINCT DATE_FORMAT(submitted_at, '%Y-%m-%d') as day FROM user_submissions WHERE user_id = ?",
    [userId]
  );

  const activeSet = new Set();
  [...sessionDates, ...progressDates, ...quizDates, ...subDates].forEach(row => {
    if (row && row.day && row.day.length === 10) {
      activeSet.add(row.day);
    }
  });

  const profile = await dbGet("SELECT streak_days, best_streak, last_active_date FROM profiles WHERE user_id = ?", [userId]);
  if (profile && profile.last_active_date && profile.last_active_date.length === 10) {
    activeSet.add(profile.last_active_date);
  }

  const todayStr = getLocalDateStr(new Date());
  const getPrevDay = (dStr) => {
    const d = new Date(dStr + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().split("T")[0];
  };

  const yesterdayStr = getPrevDay(todayStr);
  const hasStudiedToday = activeSet.has(todayStr);
  const hasStudiedYesterday = activeSet.has(yesterdayStr);

  let currentStreak = 0;
  if (hasStudiedToday) {
    currentStreak = 1;
    let checkDate = yesterdayStr;
    while (activeSet.has(checkDate)) {
      currentStreak++;
      checkDate = getPrevDay(checkDate);
    }
  } else if (hasStudiedYesterday) {
    // Yesterday was active, today is still alive and awaiting study
    currentStreak = 1;
    let checkDate = getPrevDay(yesterdayStr);
    while (activeSet.has(checkDate)) {
      currentStreak++;
      checkDate = getPrevDay(checkDate);
    }
  } else {
    // Missed yesterday and not yet studied today -> streak reset
    currentStreak = 0;
  }

  // Calculate best historical streak
  const sortedDates = Array.from(activeSet).sort();
  let maxConsecutive = currentStreak;
  let tempStreak = 0;
  let prevDate = null;
  for (const d of sortedDates) {
    if (!prevDate) {
      tempStreak = 1;
    } else {
      const expectedNext = new Date(prevDate + "T12:00:00Z");
      expectedNext.setUTCDate(expectedNext.getUTCDate() + 1);
      const expectedNextStr = expectedNext.toISOString().split("T")[0];
      if (d === expectedNextStr) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
    }
    if (tempStreak > maxConsecutive) maxConsecutive = tempStreak;
    prevDate = d;
  }

  const bestStreak = Math.max(maxConsecutive, profile?.best_streak || 1, currentStreak);
  const totalActiveDays = activeSet.size;

  if (profile) {
    const lastActive = hasStudiedToday ? todayStr : (hasStudiedYesterday ? yesterdayStr : (profile.last_active_date || null));
    await dbRun(
      "UPDATE profiles SET streak_days = ?, best_streak = ?, last_active_date = ? WHERE user_id = ?",
      [currentStreak, bestStreak, lastActive, userId]
    );
  }

  return {
    currentStreak,
    bestStreak,
    totalActiveDays,
    hasStudiedToday
  };
}

// ── Progress Stats & Dashboard Stats (Unified, Zero-Fabrication) ────────────
app.get(["/api/stats/progress", "/api/progress/dashboard-stats"], authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    let profile = await dbGet("SELECT points, current_level, streak_days, best_streak, last_active_date FROM profiles WHERE user_id = ?", [userId]);

    if (!profile) {
      const todayStr = getLocalDateStr(new Date());
      await dbRun(
        "INSERT IGNORE INTO profiles (user_id, full_name, current_level, points, streak_days, best_streak, last_active_date) VALUES (?, 'Student', 1, 0, 0, 1, ?)",
        [userId, todayStr]
      );
      profile = { points: 0, current_level: 1, streak_days: 0, best_streak: 1, last_active_date: todayStr };
    }

    const { currentStreak, bestStreak, totalActiveDays, hasStudiedToday } = await calculateUserStreak(userId);

    const enrolledRow = await dbGet("SELECT COUNT(*) as count FROM enrollments WHERE user_id = ?", [userId]);
    const completedRow = await dbGet("SELECT COUNT(*) as count FROM user_progress WHERE user_id = ? AND completed = 1", [userId]);
    const submissionsRow = await dbGet(
      "SELECT COUNT(*) as total, SUM(CASE WHEN status = 'PASSED' OR status = 'Success' THEN 1 ELSE 0 END) as successful FROM user_submissions WHERE user_id = ?",
      [userId]
    );

    const { totalSeconds: totalStudySeconds, totalHours: totalStudyHours } = await getTotalStudyTime(userId);

    res.json({
      points: profile.points || 0,
      current_level: profile.current_level || 1,
      currentLevel: profile.current_level || 1,
      streak_days: currentStreak,
      streakDays: currentStreak,
      best_streak: bestStreak,
      bestStreak: bestStreak,
      total_active_days: totalActiveDays,
      totalActiveDays: totalActiveDays,
      has_studied_today: hasStudiedToday,
      hasStudiedToday: hasStudiedToday,
      enrolled_courses: enrolledRow ? Number(enrolledRow.count) : 0,
      enrolledCoursesCount: enrolledRow ? Number(enrolledRow.count) : 0,
      completed_modules: completedRow ? Number(completedRow.count) : 0,
      completedModulesCount: completedRow ? Number(completedRow.count) : 0,
      total_submissions: submissionsRow ? (Number(submissionsRow.total) || 0) : 0,
      totalSubmissions: submissionsRow ? (Number(submissionsRow.total) || 0) : 0,
      successful_submissions: submissionsRow ? (Number(submissionsRow.successful) || 0) : 0,
      successfulSubmissions: submissionsRow ? (Number(submissionsRow.successful) || 0) : 0,
      total_study_seconds: totalStudySeconds,
      totalStudySeconds: totalStudySeconds,
      total_study_hours: totalStudyHours,
      totalStudyHours: totalStudyHours
    });
  } catch (err) {
    next(err);
  }
});

// ── Weekly Learning Activity (Accurate Mon-Sun study time in seconds, MySQL) ─
app.get(["/api/progress/weekly", "/api/study/weekly"], authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const weeklyStats = await getWeeklyStudyActivity(userId, req.query.date ? String(req.query.date) : null);
    res.json(weeklyStats);
  } catch (err) {
    next(err);
  }
});



// ── Enroll in a course ─────────────────────────────────────────────────────
app.post("/api/courses/:id/enroll", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const courseId = req.params.id;
    await dbRun("INSERT IGNORE INTO enrollments (user_id, course_id) VALUES (?, ?)", [userId, courseId]);
    res.json({ success: true, message: `Enrolled in course ${courseId}` });
  } catch (err) {
    next(err);
  }
});

// ── Enrolled Courses with real-time completion % ───────────────────────────
app.get("/api/progress/enrolled-courses", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const rows = await dbAll(`
      SELECT 
        c.id,
        c.title,
        c.skill,
        c.thumbnail,
        c.level,
        COUNT(DISTINCT m.id) as total_modules,
        COUNT(DISTINCT CASE WHEN up.completed = 1 THEN up.lesson_id END) as completed_modules,
        MAX(up.updated_at) as last_studied,
        SUM(COALESCE(up.watched_duration, 0)) as total_watch_seconds
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      JOIN modules m ON m.course_id = c.id
      LEFT JOIN user_progress up ON up.lesson_id = m.id AND up.user_id = ?
      WHERE e.user_id = ?
      GROUP BY c.id, c.title, c.skill, c.thumbnail, c.level
      ORDER BY last_studied DESC
    `, [userId, userId]);

    const result = rows.map(r => ({
      ...r,
      completion_percent: r.total_modules > 0 
        ? Math.round((r.completed_modules / r.total_modules) * 100) 
        : 0,
      study_hours: Math.round((r.total_watch_seconds || 0) / 3600 * 10) / 10
    }));

    res.json(result);
  } catch (err) {
    next(err);
  }
});

// ── Real-Time Active Study Session Tracking (MySQL, Zero Double-Counting) ─
app.post(["/api/study/start", "/api/sessions/start"], authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const result = await startStudySession(userId, req.body || {});
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

app.post("/api/study/:id/heartbeat", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const sessionId = Number(req.params.id);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      return res.status(400).json({ error: "Invalid study session ID." });
    }
    const result = await heartbeatStudySession(userId, sessionId, req.body || {});
    if (!result) return res.status(404).json({ error: "Study session not found." });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

app.post("/api/study/:id/pause", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const sessionId = Number(req.params.id);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      return res.status(400).json({ error: "Invalid study session ID." });
    }
    const result = await pauseStudySession(userId, sessionId, req.body || {});
    if (!result) return res.status(404).json({ error: "Study session not found." });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

app.post("/api/study/:id/resume", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const sessionId = Number(req.params.id);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      return res.status(400).json({ error: "Invalid study session ID." });
    }
    const result = await resumeStudySession(userId, sessionId, req.body || {});
    if (!result) return res.status(404).json({ error: "Study session not found." });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

app.post(["/api/study/:id/end", "/api/sessions/:id/end"], authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const sessionId = Number(req.params.id);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      return res.status(400).json({ error: "Invalid study session ID." });
    }
    const result = await endStudySession(userId, sessionId, req.body || {});
    if (!result) return res.status(404).json({ error: "Study session not found." });
    res.json({ success: true, ...result, durationSeconds: result.activeDurationSeconds });
  } catch (err) {
    next(err);
  }
});

app.get("/api/study/daily", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const data = await getDailyStudyTime(userId, req.query.date ? String(req.query.date) : null);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

app.get("/api/study/total", authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id;
    const data = await getTotalStudyTime(userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// User Goals
app.get("/api/goals", authenticateToken, async (req, res, next) => {
  try {
    const goals = await dbAll("SELECT * FROM user_goals WHERE user_id = ?", [req.user.userId]);
    res.json(goals);
  } catch (err) {
    next(err);
  }
});

app.post("/api/goals", authenticateToken, async (req, res, next) => {
  const { goal_text, target_date } = req.body;
  if (!goal_text || !target_date) {
    return res.status(400).json({ error: "Goal text and target date are required." });
  }
  try {
    const result = await dbRun(
      "INSERT INTO user_goals (user_id, goal_text, target_date) VALUES (?, ?, ?)",
      [req.user.userId, goal_text, target_date]
    );
    res.status(201).json({ id: result.lastID, goal_text, target_date, completed: 0 });
  } catch (err) {
    next(err);
  }
});

app.put("/api/goals/:id", authenticateToken, async (req, res, next) => {
  const { completed } = req.body;
  try {
    await dbRun(
      "UPDATE user_goals SET completed = ? WHERE id = ? AND user_id = ?",
      [completed ? 1 : 0, req.params.id, req.user.userId]
    );
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

app.delete("/api/goals/:id", authenticateToken, async (req, res, next) => {
  try {
    await dbRun(
      "DELETE FROM user_goals WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.userId]
    );
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// Community
app.get("/api/projects", authenticateToken, async (req, res, next) => {
  try {
    const posts = await dbAll(
      "SELECT cp.*, u.email FROM community_posts cp JOIN users u ON cp.user_id = u.id ORDER BY cp.created_at DESC"
    );
    res.json(posts);
  } catch (err) {
    next(err);
  }
});

app.post("/api/projects", authenticateToken, async (req, res, next) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: "Title and content are required." });
  }

  // Strip HTML tags to prevent Stored XSS
  const sanitize = (str) => String(str || "").replace(/<[^>]*>?/gm, "").trim();
  const cleanTitle = sanitize(title).slice(0, 255);
  const cleanContent = sanitize(content).slice(0, 5000);

  if (!cleanTitle || !cleanContent) {
    return res.status(400).json({ error: "Valid non-HTML title and content are required." });
  }

  try {
    const result = await dbRun(
      "INSERT INTO community_posts (user_id, title, content) VALUES (?, ?, ?)",
      [req.user.userId, cleanTitle, cleanContent]
    );
    res.status(201).json({ id: result.lastID, title: cleanTitle, content: cleanContent, likes: 0, comments_count: 0 });
  } catch (err) {
    next(err);
  }
});

// Coding challenges (public GET for guest exploration; code execution requires auth & rate limits)
app.get("/api/code/challenges", async (req, res, next) => {
  try {
    const challenges = await dbAll("SELECT id, title, description, category, difficulty, initial_code, language FROM coding_challenges");
    res.json(challenges);
  } catch (err) {
    next(err);
  }
});

app.post("/api/code/execute", authenticateToken, codeExecuteLimiter, async (req, res, next) => {
  try {
    const { language, code, stdin } = req.body;
    const languageResult = validateCodeLanguage(language);
    if (!languageResult.valid) {
      return res.status(400).json({ error: languageResult.message });
    }

    if (!isSafeString(code)) {
      return res.status(400).json({ error: "Code is required." });
    }
    if (code.length > API_LIMITS.MAX_CODE_LENGTH) {
      return res.status(400).json({ error: `Code must be ${API_LIMITS.MAX_CODE_LENGTH} characters or fewer.` });
    }

    const result = await executeCode(languageResult.language, code, ensureString(stdin));
    res.json(result);
  } catch (err) {
    next(err);
  }
});

app.post("/api/code/run", authenticateToken, codeExecuteLimiter, async (req, res, next) => {
  try {
    const { challengeId, code, language } = req.body;
    if (!isSafeString(challengeId)) {
      return res.status(400).json({ error: "Challenge ID is required." });
    }

    const languageResult = validateCodeLanguage(language);
    if (!languageResult.valid) {
      return res.status(400).json({ error: languageResult.message });
    }

    if (!isSafeString(code)) {
      return res.status(400).json({ error: "Code is required." });
    }
    if (code.length > API_LIMITS.MAX_CODE_LENGTH) {
      return res.status(400).json({ error: `Code must be ${API_LIMITS.MAX_CODE_LENGTH} characters or fewer.` });
    }

    const result = await validateSubmission(req.user.userId, challengeId.trim(), code, languageResult.language);
    res.json(result);
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: err.message });
    }
    next(err);
  }
});

// --- MULTI-SESSION CHAT APIS ---

// Local offline educational fallback if Ollama is temporarily unavailable
function getTutorFallbackResponse(prompt, topic = "General") {
  const p = (prompt || "").toLowerCase();
  
  if (p.includes("conditional") || p.includes("if-else") || p.includes("if else")) {
    return `### Conditional Statements in Python

Conditional statements are used to execute different blocks of code depending on whether a condition evaluates to true or false.

### 1. Types of Conditional Statements

**1. if Statement**
- Executes a block of code when a condition is true.
- Example:
\`\`\`python
age = 20

if age >= 18:
    print("Eligible to vote")
\`\`\`

**2. if-else Statement**
- Executes one block when the condition is true and an alternative block when false.
- Example:
\`\`\`python
score = 45

if score >= 50:
    print("Pass")
else:
    print("Needs improvement")
\`\`\`

**3. if-elif-else Statement**
- Checks multiple conditions sequentially and executes the matching block.
- Example:
\`\`\`python
grade = 85

if grade >= 90:
    print("A")
elif grade >= 80:
    print("B")
else:
    print("C")
\`\`\`

### 2. Advantages
- Helps make decisions and control execution flow in programs.
- Improves code flexibility and adaptability to different user inputs.
- Supports complex conditions using logical operators (\`and\`, \`or\`, \`not\`).

### 3. Summary
Conditional statements evaluate boolean conditions to determine which code branch should execute, allowing programs to make intelligent decisions based on runtime data.`;
  }

  if (p.includes("variable") || p.includes("data type")) {
    return `### Variables and Data Types in Python

Variables are named containers used to store data values in computer memory during program execution.

### 1. Types of Data Types
**1. Integer (int)**: Whole numbers without decimals (e.g., \`count = 10\`).
**2. Float**: Numbers containing decimal points (e.g., \`price = 19.99\`).
**3. String (str)**: Text enclosed in quotes (e.g., \`name = "Alice"\`).
**4. Boolean (bool)**: Truth values representing \`True\` or \`False\`.

### 2. Code Example
\`\`\`python
# Declaring variables
student_name = "Sarah"
student_age = 21
gpa = 3.85
is_enrolled = True

print(f"{student_name} is {student_age} years old with a GPA of {gpa}")
\`\`\`

### 3. Advantages
- Enhances code readability by assigning descriptive names to values.
- Enables dynamic data manipulation across calculations and functions.

### 4. Summary
Variables store values and assign them specific data types, forming the foundational building blocks of all programming logic.`;
  }

  if (p.includes("loop") || p.includes("iteration") || p.includes("while") || p.includes("for")) {
    return `### Loops in Programming

Loops allow you to execute a specific block of code repeatedly until a defined condition is met.

### 1. Types of Loops
**1. For Loop**
- Best when the number of iterations is known beforehand or when traversing a sequence (like a list or range).
\`\`\`python
for i in range(1, 4):
    print(f"Iteration {i}")
\`\`\`

**2. While Loop**
- Runs continuously as long as a specified condition remains true.
\`\`\`python
counter = 1
while counter <= 3:
    print(f"Counter: {counter}")
    counter += 1
\`\`\`

### 2. Advantages
- Eliminates repetitive boilerplate code.
- Simplifies dataset traversal, searching, and batch processing.

### 3. Summary
Loops automate repetitive operations, dramatically improving algorithm efficiency and code maintainability.`;
  }

  if (p.includes("oop") || p.includes("object-oriented") || p.includes("object oriented") || p.includes("class")) {
    return `### Object-Oriented Programming (OOP)

Object-Oriented Programming (OOP) is a programming paradigm based on the concept of "objects", which contain data (attributes) and code (methods).

### 1. Core Pillars of OOP
**1. Encapsulation**: Bundling data and methods into a single unit while restricting direct external access.
**2. Abstraction**: Hiding complex internal implementation details and exposing only essential interfaces.
**3. Inheritance**: Creating new classes based on existing ones to promote code reuse.
**4. Polymorphism**: Allowing different classes to define the same interface or method name with specialized behaviors.

### 2. Code Example
\`\`\`python
class Student:
    def __init__(self, name, major):
        self.name = name
        self.major = major

    def introduce(self):
        return f"Hi, I'm {self.name} studying {self.major}."

s1 = Student("Alex", "Computer Science")
print(s1.introduce())
\`\`\`

### 3. Advantages
- Highly modular and reusable architecture.
- Easier to maintain and scale large software codebases.

### 4. Summary
OOP structures software around real-world entities, enabling modular, secure, and scalable application development.`;
  }

  if (p.includes("join") || p.includes("sql")) {
    return `### SQL Joins Explained

A SQL JOIN clause is used to combine rows from two or more tables based on a related column between them.

### 1. Common Types of SQL Joins
| Join Type | Description |
|---|---|
| **INNER JOIN** | Returns records that have matching values in both tables. |
| **LEFT JOIN** | Returns all records from the left table, and matched records from the right table. |
| **RIGHT JOIN** | Returns all records from the right table, and matched records from the left table. |
| **FULL JOIN** | Returns all records when there is a match in either left or right table. |

### 2. Code Example
\`\`\`sql
SELECT students.name, courses.title
FROM students
INNER JOIN enrollments ON students.id = enrollments.student_id
INNER JOIN courses ON enrollments.course_id = courses.id;
\`\`\`

### 3. Summary
SQL Joins establish relationships across normalized relational tables, enabling comprehensive queries without data redundancy.`;
  }

  if (p.includes("machine learning") || p.includes("ml")) {
    return `### Machine Learning (ML) Fundamentals

Machine Learning is a branch of artificial intelligence where algorithms learn patterns from data to make predictions or decisions without being explicitly programmed.

### 1. Main Types of Machine Learning
**1. Supervised Learning**: Model learns from labeled data (e.g., classification, regression).
**2. Unsupervised Learning**: Finds hidden patterns or clusters in unlabeled data (e.g., k-means, PCA).
**3. Reinforcement Learning**: Agent learns optimal actions through rewards and penalties.

### 2. Code Example
\`\`\`python
from sklearn.linear_model import LinearRegression
import numpy as np

# Training data
X = np.array([[1], [2], [3], [4]])
y = np.array([2, 4, 6, 8])

model = LinearRegression().fit(X, y)
print("Prediction for 5:", model.predict([[5]])[0])
\`\`\`

### 3. Advantages
- Solves complex pattern-recognition problems at scale.
- Continuously improves with additional training data.

### 4. Summary
Machine Learning extracts actionable intelligence from datasets, powering recommendation engines, computer vision, and predictive analytics.`;
  }

  return `### ${topic ? `${topic} Overview` : "Concept Explanation"}

I have prepared a structured explanation for **"${prompt}"**${topic ? ` in **${topic}**` : ""}.

### 1. Key Concepts
- **Core Principle**: Clear fundamentals governing this topic.
- **Application**: Practical implementation in software development.
- **Best Practices**: Writing clean, maintainable, and reliable code.

### 2. Next Steps
1. Review the foundational concepts in the active lesson.
2. Experiment with hands-on practice in the code editor.
3. Validate your understanding with the practice quiz.

### 3. Summary
Mastering this concept builds a strong foundation for advanced problem-solving and software engineering.`;
}

// GET list of chat sessions (supports ?course_id=... and ?search=...)
app.get("/api/ai/sessions", authenticateToken, async (req, res, next) => {
  try {
    const { course_id, search } = req.query;
    const sessions = await listUserSessions(req.user.userId, { 
      courseId: course_id || null, 
      search: search || null 
    });
    res.json({ sessions });
  } catch (err) {
    next(err);
  }
});

// GET active course session and its messages
app.get("/api/ai/sessions/course/:courseId", authenticateToken, async (req, res, next) => {
  try {
    const courseId = req.params.courseId;
    const session = await dbGet(
      `SELECT * FROM chat_sessions 
       WHERE user_id = ? AND course_id = ? 
       ORDER BY updated_at DESC LIMIT 1`,
      [req.user.userId, courseId]
    );

    if (!session) {
      return res.json({ session: null, messages: [] });
    }

    const messages = await getSessionMessages(session.id, req.user.userId);
    res.json({ session, messages });
  } catch (err) {
    next(err);
  }
});

// POST create a new chat session
app.post("/api/ai/sessions", authenticateToken, async (req, res, next) => {
  try {
    const { title, skillContext, source, courseId, courseName, lessonId } = req.body;
    const session = await createSession(
      req.user.userId, 
      title || "New Conversation", 
      skillContext || "General",
      { source, courseId, courseName, lessonId }
    );
    res.status(201).json(session);
  } catch (err) {
    next(err);
  }
});

// PUT update a chat session's title
app.put("/api/ai/sessions/:id", authenticateToken, async (req, res, next) => {
  try {
    const { title } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ error: "Title is required" });
    }
    const result = await updateSessionTitle(req.params.id, req.user.userId, title.trim());
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// DELETE a chat session
app.delete("/api/ai/sessions/:id", authenticateToken, async (req, res, next) => {
  try {
    const result = await deleteSession(req.params.id, req.user.userId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET messages for a specific session
app.get("/api/ai/sessions/:id/messages", authenticateToken, async (req, res, next) => {
  try {
    const messages = await getSessionMessages(req.params.id, req.user.userId);
    res.json({ messages });
  } catch (err) {
    next(err);
  }
});

// GET persistent AI Tutor chat history
app.get("/api/ai/chat/history", authenticateToken, async (req, res, next) => {
  try {
    const existingChat = await dbGet("SELECT message_history FROM ai_chats WHERE user_id = ? AND type = 'tutor'", [req.user.userId]);
    if (!existingChat || !existingChat.message_history) {
      return res.json({ history: [] });
    }
    const history = JSON.parse(existingChat.message_history);
    res.json({ history });
  } catch (err) {
    next(err);
  }
});

// DELETE / clear persistent AI Tutor chat history
app.delete("/api/ai/chat/history", authenticateToken, async (req, res, next) => {
  try {
    await dbRun("DELETE FROM ai_chats WHERE user_id = ? AND type = 'tutor'", [req.user.userId]);
    res.json({ status: "cleared" });
  } catch (err) {
    next(err);
  }
});

// AI Tutor Assistant powered by Local Ollama & Centralized Multi-Session Architecture
app.post("/api/ai/chat", authenticateToken, async (req, res, next) => {
  try {
    const { 
      prompt, 
      history, 
      sessionId, 
      courseId, 
      courseName, 
      lessonId, 
      lessonTitle, 
      skillContext 
    } = req.body;

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({ error: "Please enter a message or question." });
    }

    const promptError = validateMaxLength(prompt, "Prompt", API_LIMITS.MAX_PROMPT_LENGTH);
    if (promptError) {
      return res.status(400).json({ error: promptError });
    }

    // 1. Resolve or create target session
    let targetSession = null;
    const isTempSession = sessionId && (sessionId.startsWith("session-default-") || sessionId.startsWith("session-"));

    if (sessionId && !isTempSession) {
      targetSession = await getSession(sessionId, req.user.userId);
      // Auto-update generic title on first substantive question
      if (targetSession && (targetSession.title === "New Conversation" || targetSession.title === "General Discussion")) {
        const newTitle = generateConversationTitle(prompt, targetSession.course_name);
        await updateSessionTitle(targetSession.id, req.user.userId, newTitle);
        targetSession.title = newTitle;
      }
    }

    if (!targetSession && courseId) {
      // Find or create course session automatically
      targetSession = await getOrCreateCourseSession(
        req.user.userId,
        courseId,
        courseName || "Course",
        lessonId || null,
        prompt
      );
    } else if (!targetSession) {
      // Create new session for main AI mentor
      const autoTitle = generateConversationTitle(prompt, courseName || null);
      targetSession = await createSession(
        req.user.userId,
        autoTitle,
        skillContext || courseName || "General",
        {
          source: courseId ? "course_mentor" : "main_mentor",
          courseId: courseId || null,
          courseName: courseName || null,
          lessonId: lessonId || null
        }
      );
    }

    // 2. Build active learning context for Ollama
    let learningContext = null;
    const resolvedCourseName = courseName || (targetSession && targetSession.course_name);
    const resolvedLessonTitle = lessonTitle;
    if (resolvedCourseName || resolvedLessonTitle) {
      learningContext = [
        resolvedCourseName ? `Course: ${resolvedCourseName}` : null,
        resolvedLessonTitle ? `Lesson/Topic: ${resolvedLessonTitle}` : null
      ].filter(Boolean).join("\n");
    } else if (skillContext) {
      learningContext = `Topic: ${skillContext}`;
    }

    // 3. Generate response using local Ollama llama3.2:3b with offline educational fallback
    const messageHistory = Array.isArray(history) ? history.slice(-API_LIMITS.MAX_HISTORY_ITEMS) : [];
    let reply;
    try {
      reply = await generateTutorResponse(prompt.trim(), messageHistory, learningContext);
    } catch (aiErr) {
      console.warn("[AI Tutor] Ollama unavailable or timed out, generating resilient educational fallback:", aiErr.message);
      reply = getTutorFallbackResponse(prompt.trim(), resolvedCourseName || skillContext);
    }

    // 4. Save messages to centralized chat_messages table
    if (targetSession && targetSession.id) {
      try {
        await appendMessage(targetSession.id, req.user.userId, "user", prompt.trim());
        await appendMessage(targetSession.id, req.user.userId, "assistant", reply);
      } catch (sessErr) {
        console.warn("[Chat Persistence Error]:", sessErr.message);
      }
    }

    // 5. Maintain legacy ai_chats table compatibility
    try {
      const existingChat = await dbGet("SELECT id, message_history FROM ai_chats WHERE user_id = ? AND type = 'tutor'", [req.user.userId]);
      let chatHistory = [];
      if (existingChat && existingChat.message_history) {
        chatHistory = JSON.parse(existingChat.message_history);
      }
      chatHistory.push(
        { role: "user", content: prompt.trim(), timestamp: new Date().toISOString() }, 
        { role: "ai", content: reply, timestamp: new Date().toISOString() }
      );
      if (existingChat) {
        await dbRun("UPDATE ai_chats SET message_history = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [JSON.stringify(chatHistory), existingChat.id]);
      } else {
        await dbRun("INSERT INTO ai_chats (user_id, type, message_history) VALUES (?, 'tutor', ?)", [req.user.userId, JSON.stringify(chatHistory)]);
      }
    } catch (err) {
      console.warn("Legacy AI chat history storage failed:", err.message);
    }

    res.json({
      reply,
      sessionId: targetSession ? targetSession.id : null,
      session: targetSession,
      title: targetSession ? targetSession.title : null,
      courseId: targetSession ? targetSession.course_id : null,
      courseName: targetSession ? targetSession.course_name : null
    });
  } catch (err) {
    console.error("[AI Tutor Chat Error]:", err.message);
    res.status(500).json({ error: err.message || "Failed to process chat message." });
  }
});

// GET local Ollama AI status
app.get("/api/ai/status", async (req, res) => {
  const status = await checkOllamaHealth();
  res.json(status);
});

app.post("/api/ai/debug", authenticateToken, async (req, res, next) => {
  try {
    const { code, error } = req.body;
    if (!isSafeString(code)) {
      return res.status(400).json({ error: "Code snippet is required." });
    }
    if (!isSafeString(error)) {
      return res.status(400).json({ error: "Compiler/runtime error description is required." });
    }
    if (code.length > API_LIMITS.MAX_DEBUG_CODE_LENGTH) {
      return res.status(400).json({ error: `Code must be ${API_LIMITS.MAX_DEBUG_CODE_LENGTH} characters or fewer.` });
    }
    if (error.length > API_LIMITS.MAX_DEBUG_ERROR_LENGTH) {
      return res.status(400).json({ error: `Error text must be ${API_LIMITS.MAX_DEBUG_ERROR_LENGTH} characters or fewer.` });
    }

    const analysis = await getDebuggerResponse(code.trim(), error.trim());
    res.json({ analysis });
  } catch (err) {
    console.error("Gemini API Error (Debug):", err);
    res.status(503).json({ error: "AI Debugger failed to respond.", details: err.message });
  }
});

app.post("/api/ai/interview", authenticateToken, async (req, res, next) => {
  try {
    const { chatHistory, nextTurnPrompt } = req.body;
    if (!isSafeString(nextTurnPrompt)) {
      return res.status(400).json({ error: "Next turn prompt is required." });
    }

    const history = Array.isArray(chatHistory) ? chatHistory.slice(-API_LIMITS.MAX_HISTORY_ITEMS) : [];
    if (history.some(item => !item || typeof item !== 'object')) {
      return res.status(400).json({ error: "Invalid chat history format." });
    }

    const interviewPayload = await getMockInterviewResponse(history, nextTurnPrompt.trim());
    res.json(interviewPayload);
  } catch (err) {
    console.error("Gemini API Error (Interview):", err);
    res.status(503).json({ error: "AI Interview Coach failed.", details: err.message });
  }
});

// Dynamic Course-Specific & Skill Roadmaps
app.get("/api/roadmaps/:skill", async (req, res, next) => {
  try {
    const rawSkill = req.params.skill || "";
    const skillLower = rawSkill.toLowerCase();

    // 1. Check if it matches a specific course in MySQL DB
    const course = await dbGet(
      "SELECT * FROM courses WHERE LOWER(id) = ? OR LOWER(skill) = ? OR LOWER(title) LIKE ?",
      [skillLower, skillLower, `%${skillLower}%`]
    );

    if (course) {
      const topics = await dbAll(
        "SELECT * FROM course_topics WHERE course_id = ? ORDER BY order_index ASC",
        [course.id]
      );
      const modules = await dbAll(
        "SELECT * FROM modules WHERE course_id = ? ORDER BY `order` ASC",
        [course.id]
      );

      const weeks = [];
      const topicList = topics.length > 0 ? topics : (modules.length > 0 ? modules : []);

      if (topicList.length > 0) {
        const weeksCount = 6;
        const chunkSize = Math.max(1, Math.ceil(topicList.length / weeksCount));

        for (let w = 1; w <= weeksCount; w++) {
          const startIdx = (w - 1) * chunkSize;
          const chunk = topicList.slice(startIdx, startIdx + chunkSize);
          const weekTopic = chunk[0] ? chunk[0].title : `Week ${w} Advanced Concepts`;
          const detailStr = chunk.map(c => c.title).join(", ") || `Deep dive into ${course.title} week ${w} topics.`;
          
          weeks.push({
            week: w,
            topic: `Week ${w}: ${weekTopic}`,
            detail: `Master essential modules: ${detailStr}`,
            steps: chunk.length > 0 
              ? chunk.map(c => `Study Lesson: ${c.title}`) 
              : [`Study week ${w} lecture content`, `Practice hands-on coding exercises`, `Attempt ${course.skill} knowledge check`]
          });
        }
      } else {
        weeks.push(
          { week: 1, topic: "Course Onboarding & Syntax Setup", detail: `Set up tools and master core fundamentals of ${course.title}.`, steps: ["Environment installation", "Basic syntax & variables", "First working demo"] },
          { week: 2, topic: "Core Control Flow & Data Structures", detail: "Conditionals, loops, arrays, lists and hash tables.", steps: ["If-else & loop logic", "Data structure operations", "Functions & scope"] },
          { week: 3, topic: "Object-Oriented & Modular Design", detail: "Classes, encapsulation, abstraction and modular code.", steps: ["Classes & OOP design", "Inheritance & polymorphism", "Module structure"] },
          { week: 4, topic: "Advanced Technical Concepts", detail: "Asynchronous execution, algorithms, and data parsing.", steps: ["Async operations", "Algorithmic efficiency", "API & data handling"] },
          { week: 5, topic: "Real-World Application Building", detail: "Constructing full project architecture and integrations.", steps: ["Database connection", "API service integration", "Testing & debugging"] },
          { week: 6, topic: "Deployment & Capstone Project", detail: "Production deployment, performance optimization, final capstone.", steps: ["Refactoring code", "CI/CD Deployment", "Final Capstone Showcase"] }
        );
      }

      return res.json({
        title: `${course.title} - Full Mastery Roadmap`,
        description: `Official week-by-week structured curriculum for ${course.title} (${course.skill}). Follow these milestones to achieve complete proficiency.`,
        course_id: course.id,
        weeks
      });
    }

    // 2. Pre-defined Skill Categories
    const categoryRoadmaps = {
      webdev: {
        title: "Full-Stack Web Development Roadmap",
        description: "Comprehensive 6-week blueprint covering HTML/CSS, Modern JavaScript, React, Node.js, Databases & Cloud Deployment.",
        weeks: [
          { week: 1, topic: "HTML5 & Modern CSS3 Architecture", detail: "Master responsive Flexbox, Grid, CSS Variables & Semantic Layouts.", steps: ["Semantic HTML structure", "Flexbox & CSS Grid layouts", "TailwindCSS & Responsive design"] },
          { week: 2, topic: "JavaScript Deep Dive & DOM Manipulation", detail: "ES6+ syntax, Async/Await, Fetch API, and Event Loop.", steps: ["ES6 Array methods & Closures", "Promises & Async/Await", "DOM Event Handling"] },
          { week: 3, topic: "React.js Component Architecture", detail: "JSX, Hooks (useState, useEffect), State Management & React Router.", steps: ["Functional Components & Props", "useState & useEffect hooks", "Client-side Routing"] },
          { week: 4, topic: "Node.js & Express RESTful APIs", detail: "Building scalable backend services, JWT authentication, and middleware.", steps: ["Express server setup", "REST API endpoints", "JWT Authentication"] },
          { week: 5, topic: "Database Design & ORM Integration", detail: "SQL & NoSQL schemas, SQLite, PostgreSQL & MongoDB.", steps: ["Database migrations & schemas", "CRUD queries", "ORM/ODM integration"] },
          { week: 6, topic: "Full-Stack Integration & Cloud Deployment", detail: "Deploying frontend to Vercel and backend to Docker/AWS.", steps: ["CORS & API integration", "Production build optimization", "CI/CD Deployment"] }
        ]
      },
      aiml: {
        title: "AI & Machine Learning Engineer Roadmap",
        description: "Master Python data science, NumPy, Pandas, Scikit-Learn, Deep Learning, and LLM Applications.",
        weeks: [
          { week: 1, topic: "Python for Data Science & Math Foundations", detail: "NumPy matrix operations, Pandas DataFrames & Linear Algebra.", steps: ["NumPy arrays & vectorization", "Pandas Data cleaning", "Matrix multiplication"] },
          { week: 2, topic: "Exploratory Data Analysis & Visualization", detail: "Matplotlib, Seaborn, Feature Engineering & Preprocessing.", steps: ["Data visualization with Seaborn", "Handling missing values", "Feature scaling & encoding"] },
          { week: 3, topic: "Supervised Machine Learning", detail: "Linear Regression, Decision Trees, Random Forests & SVMs.", steps: ["Regression models", "Classification metrics (F1, ROC-AUC)", "Scikit-Learn pipelines"] },
          { week: 4, topic: "Unsupervised Learning & Model Tuning", detail: "K-Means Clustering, PCA dimension reduction & Hyperparameter Tuning.", steps: ["Clustering techniques", "PCA dimensionality reduction", "GridSearchCV tuning"] },
          { week: 5, topic: "Deep Learning & Neural Networks", detail: "PyTorch fundamentals, Convolutional Networks & Transformers.", steps: ["PyTorch tensors & autograd", "Building MLP & CNN architectures", "Transfer Learning"] },
          { week: 6, topic: "Generative AI & LLM Application Deployment", detail: "Building RAG systems, OpenAI/Gemini API integration & Vector DBs.", steps: ["LangChain/LlamaIndex basics", "Vector databases (Chroma/Pinecone)", "Deploying AI web apps"] }
        ]
      },
      programming: {
        title: "Programming Essentials & DSA Roadmap",
        description: "Master core computer science fundamentals, Data Structures, Algorithms and Problem Solving.",
        weeks: [
          { week: 1, topic: "Programming Foundations & Memory", detail: "Variables, Primitive Types, Control Flow, Memory allocation.", steps: ["Control structures & loops", "Function stack frames", "Pointers & references"] },
          { week: 2, topic: "Linear Data Structures", detail: "Arrays, Linked Lists, Stacks, Queues & Two Pointer Techniques.", steps: ["Array operations & complexity", "Singly & Doubly Linked Lists", "Stack & Queue implementations"] },
          { week: 3, topic: "Recursion & Searching/Sorting", detail: "Binary Search, Merge Sort, Quick Sort, Recursive divide-and-conquer.", steps: ["Recursion tree analysis", "Binary Search variations", "Merge & Quick Sort algorithms"] },
          { week: 4, topic: "Trees & Binary Search Trees", detail: "Tree Traversals (Inorder, Preorder, Postorder), BST operations.", steps: ["Binary Tree traversals", "BST insertion & deletion", "Balanced Trees (AVL/Red-Black)"] },
          { week: 5, topic: "Graphs & Traversal Algorithms", detail: "BFS, DFS, Dijkstra Shortest Path, Topological Sorting.", steps: ["Graph representations (Adjacency)", "BFS & DFS implementations", "Dijkstra's Algorithm"] },
          { week: 6, topic: "Dynamic Programming & LeetCode Prep", detail: "Memoization, Tabulation, Knapsack, Longest Common Subsequence.", steps: ["Identify overlapping subproblems", "1D & 2D DP state transitions", "Solving top interview problems"] }
        ]
      },
      cybersecurity: {
        title: "Ethical Hacking & Cybersecurity Roadmap",
        description: "Learn Linux security, network penetration testing, web app security (OWASP Top 10) & defensive hardening.",
        weeks: [
          { week: 1, topic: "Linux Security & Command Line Power", detail: "Bash scripting, file permissions, network utilities (nmap, netstat).", steps: ["Linux administration basics", "User privilege management", "Bash scripting for security"] },
          { week: 2, topic: "Network Fundamentals & Packet Analysis", detail: "TCP/IP protocol stack, Wireshark, DNS & Port Scanning.", steps: ["TCP 3-way handshake", "Wireshark packet analysis", "Nmap port scanning strategies"] },
          { week: 3, topic: "Web Application Security (OWASP Top 10)", detail: "SQL Injection, Cross-Site Scripting (XSS), CSRF & Auth Bypasses.", steps: ["SQLi detection & exploitation", "XSS payload construction", "CSRF tokens & cookies"] },
          { week: 4, topic: "System Penetration Testing & Metasploit", detail: "Vulnerability scanning, exploit execution & privilege escalation.", steps: ["Metasploit framework usage", "Windows/Linux privilege escalation", "Buffer overflow basics"] },
          { week: 5, topic: "Cryptography & Secure Communication", detail: "Symmetric/Asymmetric encryption, Hashing, SSL/TLS certificates.", steps: ["AES & RSA algorithms", "SHA-256 & password hashing", "SSL/TLS handshake"] },
          { week: 6, topic: "Defensive Security & Incident Response", detail: "SIEM monitoring, Firewall rules, SOC analysis & Hardening.", steps: ["Log monitoring & SIEM", "Writing Snort/Suricata rules", "Security audit reports"] }
        ]
      },
      uiux: {
        title: "UI/UX & Product Design Roadmap",
        description: "Master User Research, Wireframing, Figma Prototyping, Design Systems, and Usability Testing.",
        weeks: [
          { week: 1, topic: "UX Research & User Persona Creation", detail: "User interviews, empathy maps, competitive analysis.", steps: ["Conducting user research", "Creating User Personas", "User Journey Mapping"] },
          { week: 2, topic: "Information Architecture & Wireframing", detail: "Sitemaps, user flows, low-fidelity paper & digital wireframes.", steps: ["Designing user flows", "Low-fidelity wireframing", "Card sorting"] },
          { week: 3, topic: "Figma Mastery & Component Systems", detail: "Auto Layout, Variants, Constraints, Design Tokens.", steps: ["Auto-layout & responsive frames", "Figma component sets & variants", "Typography & Color scale"] },
          { week: 4, topic: "High-Fidelity UI Design & Micro-Interactions", detail: "Visual hierarchy, glassmorphism, animations & dark mode.", steps: ["Designing high-fi screen mockups", "Interactive component states", "Micro-animations in Figma"] },
          { week: 5, topic: "Prototyping & Usability Testing", detail: "Interactive prototypes, usability test sessions & feedback loops.", steps: ["Smart animate transitions", "Usability test script writing", "A/B Testing analysis"] },
          { week: 6, topic: "Design System Documentation & Developer Handoff", detail: "Exporting assets, spec sheets, Storybook integration.", steps: ["Design System guidelines", "Developer handoff documentation", "Building design portfolio"] }
        ]
      }
    };

    const matchedKey = Object.keys(categoryRoadmaps).find(k => skillLower.includes(k)) || "programming";
    res.json(categoryRoadmaps[matchedKey]);
  } catch (err) {
    next(err);
  }
});

// ----------------------------------------------------
// ADMIN ROUTES
// ----------------------------------------------------

// Global Error Handler (must be registered BEFORE app.listen)
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  console.error("Unhandled error on", req.method, req.originalUrl);
  console.error(err);

  const status = err.status || 500;
  const isDev = process.env.NODE_ENV !== "production";
  res.status(status).json({
    error: isDev ? (err.message || "Internal server error") : "An error occurred. Please try again.",
    ...(isDev && { details: err.stack, path: req.originalUrl, method: req.method })
  });
});

// Start listening AFTER all middleware and routes are registered
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 AI Digital Tutor server is running on port ${PORT} (0.0.0.0)`);
});
