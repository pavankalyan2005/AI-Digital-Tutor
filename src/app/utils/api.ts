import { Capacitor } from "@capacitor/core";

/**
 * AI Digital Tutor global REST API client.
 * Connects frontend screens directly to Express backend endpoints.
 */

/**
 * AI Digital Tutor global REST API client.
 * Connects frontend screens directly to Express backend endpoints.
 */

export const getCandidateUrls = (): string[] => {
  const candidates: string[] = [];

  const addCandidate = (raw: string | undefined | null) => {
    if (!raw) return;
    let url = raw.trim();
    if (!url) return;
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = `http://${url}`;
    }
    url = url.replace(/\/+$/, "");
    if (!candidates.includes(url)) {
      candidates.push(url);
    }
  };

  // 1. Saved custom URL from localStorage
  if (typeof localStorage !== "undefined") {
    addCandidate(localStorage.getItem("custom_api_url"));
  }

  // 2. Dynamic build-time environment variable
  addCandidate(import.meta.env.VITE_API_BASE_URL);

  // 3. Current window hostname (if loaded via browser or LAN IP e.g. 192.168.x.x:5173)
  if (typeof window !== "undefined" && window.location.hostname && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") {
    addCandidate(`${window.location.protocol}//${window.location.hostname}:5000`);
  }

  // 4. Primary Wi-Fi / LAN IP of host development machine
  addCandidate("http://192.168.1.32:5000");

  // 5. Loopback 127.0.0.1 for ADB reverse (avoids Capacitor local asset interception on http://localhost)
  if (typeof window !== "undefined" && (Capacitor.isNativePlatform() || !!(window as any).Capacitor?.isNativePlatform())) {
    addCandidate("http://127.0.0.1:5000");
  }

  // 6. Localhost (desktop web / fallback)
  addCandidate("http://localhost:5000");
  addCandidate("http://127.0.0.1:5000");

  // 7. Android Emulator loopback
  addCandidate("http://10.0.2.2:5000");

  return candidates;
};

let currentBaseUrl = (() => {
  if (typeof localStorage !== "undefined") {
    const saved = localStorage.getItem("custom_api_url");
    if (saved && saved.trim()) return saved.trim();
  }
  const envUrl = import.meta.env.VITE_API_BASE_URL?.trim();
  if (envUrl) return envUrl;

  const isNative = typeof window !== "undefined" && (Capacitor.isNativePlatform() || !!(window as any).Capacitor?.isNativePlatform());
  if (isNative) {
    return "http://192.168.1.32:5000";
  }
  return "http://localhost:5000";
})();

export const getBaseUrl = () => currentBaseUrl;

let autoDetectPromise: Promise<string> | null = null;

export const autoDetectBaseUrl = async (candidatesList?: string[]): Promise<string> => {
  if (autoDetectPromise) return autoDetectPromise;

  autoDetectPromise = (async () => {
    const candidates = candidatesList && candidatesList.length > 0 ? candidatesList : getCandidateUrls();
    console.log("[Auto-API] Probing backend candidate endpoints:", candidates);

    for (const target of candidates) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);
        const res = await fetch(`${target}/api/health`, {
          method: "GET",
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        if (res.ok) {
          console.log(`[Auto-API] Live backend discovered at: ${target}`);
          currentBaseUrl = target;
          if (typeof localStorage !== "undefined") {
            localStorage.setItem("custom_api_url", target);
          }
          if (typeof window !== "undefined") {
            window.dispatchEvent(new CustomEvent("api_base_url_updated", { detail: target }));
          }
          return target;
        }
      } catch {
        // Continue probing next candidate
      }
    }

    console.warn("[Auto-API] No candidate responded to /api/health. Retaining:", currentBaseUrl);
    return currentBaseUrl;
  })();

  try {
    const result = await autoDetectPromise;
    return result;
  } finally {
    autoDetectPromise = null;
  }
};

// Initiate non-blocking auto-probe on initial load
if (typeof window !== "undefined") {
  setTimeout(() => {
    autoDetectBaseUrl().catch(() => {});
  }, 100);
}

const getHeaders = () => {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

async function handleResponse(response: Response) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error(`API Error [${response.status}] ${response.url}:`, errorData);
    const err: any = new Error(errorData.error || `HTTP error! Status: ${response.status}`);
    err.status = response.status;
    throw err;
  }
  return response.json();
}

const getFullUrl = (path: string, base = getBaseUrl()) => {
  if (path.startsWith("http")) return path;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
};

async function executeWithAutoRecovery<T>(
  action: (activeBase: string) => Promise<T>,
  pathInfo: string
): Promise<T> {
  try {
    return await action(getBaseUrl());
  } catch (err: any) {
    const isConnError =
      err.name === "AbortError" ||
      err.message === "Failed to fetch" ||
      err.name === "TypeError" ||
      (err.message && err.message.toLowerCase().includes("network"));

    if (isConnError) {
      console.warn(`[Auto-API] Connection issue requesting ${pathInfo}. Auto-probing reachable endpoints...`);
      const recoveredUrl = await autoDetectBaseUrl();
      if (recoveredUrl) {
        console.log(`[Auto-API] Re-attempting ${pathInfo} with verified host: ${recoveredUrl}`);
        return await action(recoveredUrl);
      }
    }
    throw err;
  }
}

export const api = {
  get BASE_URL() {
    return getBaseUrl();
  },
  setBaseUrl: (newUrl: string) => {
    if (newUrl) {
      const formatted = newUrl.startsWith("http") ? newUrl : `http://${newUrl}`;
      const clean = formatted.replace(/\/+$/, "");
      currentBaseUrl = clean;
      localStorage.setItem("custom_api_url", clean);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("api_base_url_updated", { detail: clean }));
      }
    }
  },
  autoDetectBaseUrl,
  getCandidateUrls,

  get: async (url: string, options?: { timeoutMs?: number }) => {
    const timeoutMs = options?.timeoutMs || 10000;
    return executeWithAutoRecovery(async (activeBase) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(getFullUrl(url, activeBase), {
          method: "GET",
          headers: getHeaders(),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        return handleResponse(res);
      } catch (e) {
        clearTimeout(timeoutId);
        throw e;
      }
    }, `GET ${url}`);
  },

  post: async (url: string, body: any, options?: { timeoutMs?: number }) => {
    const timeoutMs = options?.timeoutMs || 30000;
    return executeWithAutoRecovery(async (activeBase) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(getFullUrl(url, activeBase), {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(body),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        return handleResponse(res);
      } catch (e) {
        clearTimeout(timeoutId);
        throw e;
      }
    }, `POST ${url}`);
  },

  put: async (url: string, body: any) => {
    return executeWithAutoRecovery(async (activeBase) => {
      const res = await fetch(getFullUrl(url, activeBase), {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(body),
      });
      return handleResponse(res);
    }, `PUT ${url}`);
  },

  delete: async (url: string) => {
    return executeWithAutoRecovery(async (activeBase) => {
      const res = await fetch(getFullUrl(url, activeBase), {
        method: "DELETE",
        headers: getHeaders(),
      });
      return handleResponse(res);
    }, `DELETE ${url}`);
  },

  uploadFile: async (url: string, formData: FormData) => {
    return executeWithAutoRecovery(async (activeBase) => {
      const token = localStorage.getItem("token");
      const headers: Record<string, string> = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
      const res = await fetch(getFullUrl(url, activeBase), {
        method: "POST",
        headers,
        body: formData,
      });
      return handleResponse(res);
    }, `UPLOAD ${url}`);
  },

  // High-level endpoints mappings

  auth: {
    login: async (email: string, password: string) => {
      const data = await api.post("/api/auth/login", { email, password });
      if (data.token) {
        localStorage.setItem("token", data.token);
      }
      return data;
    },
    signup: async (email: string, password: string) => {
      const data = await api.post("/api/auth/signup", { email, password });
      if (data.token) {
        localStorage.setItem("token", data.token);
      }
      return data;
    },
    googleLogin: async (googleUser: any) => {
      const data = await api.post("/api/auth/google", googleUser);
      if (data.token) {
        localStorage.setItem("token", data.token);
      }
      return data;
    },
    loginWithGoogle: async (googleUser: any) => {
      const data = await api.post("/api/auth/google", googleUser);
      if (data.token) {
        localStorage.setItem("token", data.token);
      }
      return data;
    },
    me: async () => {
      return api.get("/api/auth/me");
    },
    getMe: async () => {
      return api.get("/api/auth/me");
    },
    setupProfile: async (fullName: string, avatar: string, interests: string[]) => {
      return api.post("/api/auth/profile-setup", { full_name: fullName, avatar, interests });
    },
    submitAssessment: async (score: number, level: number) => {
      return api.post("/api/auth/assessment", { score, level });
    },
    completeAssessment: async (score: number, level: number) => {
      return api.post("/api/auth/assessment", { score, level });
    },
    logout: () => {
      const token = localStorage.getItem("token");
      if (token) {
        fetch(`${api.BASE_URL}/api/auth/logout`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          keepalive: true
        }).catch(() => {});
      }
      localStorage.removeItem("token");
    }
  },

  courses: {
    getAll: async (filterOrCategory?: string | { category?: string; search?: string; difficulty?: string; price_type?: string; language?: string }, search?: string) => {
      let url = "/api/courses";
      const params = new URLSearchParams();
      if (typeof filterOrCategory === "object" && filterOrCategory !== null) {
        if (filterOrCategory.category) params.append("category", filterOrCategory.category);
        if (filterOrCategory.search) params.append("search", filterOrCategory.search);
        if (filterOrCategory.difficulty) params.append("difficulty", filterOrCategory.difficulty);
        if (filterOrCategory.price_type) params.append("price_type", filterOrCategory.price_type);
        if (filterOrCategory.language) params.append("language", filterOrCategory.language);
      } else {
        if (filterOrCategory) params.append("category", filterOrCategory);
        if (search) params.append("search", search);
      }
      const queryString = params.toString();
      if (queryString) {
        url += `?${queryString}`;
      }
      return api.get(url);
    },
    getCategories: async () => {
      return api.get("/api/categories");
    },
    getById: async (id: string) => {
      return api.get(`/api/course/${id}`);
    },
    getModules: async (id: string) => {
      return api.get(`/api/courses/modules/${id}`);
    },
    getModuleById: async (id: string) => {
      return api.get(`/api/courses/modules/${id}`);
    },
    completeModule: async (id: string) => {
      return api.post(`/api/courses/modules/${id}/complete`, {});
    },
    bookmarkModule: async (id: string) => {
      return api.post(`/api/courses/modules/${id}/bookmark`, {});
    },
    saveNotes: async (id: string, notes: string) => {
      return api.post(`/api/courses/modules/${id}/notes`, { notes });
    },
    saveModuleNotes: async (id: string, notes: string) => {
      return api.post(`/api/courses/modules/${id}/notes`, { notes });
    },
    updateProgress: async (
      lessonId: string,
      completed: boolean,
      watchedDuration: number,
      totalDuration?: number,
      courseId?: string,
      timestamp?: number
    ) => {
      return api.post("/api/progress/update", {
        lessonId,
        completed,
        watchedDuration,
        totalDuration,
        courseId,
        timestamp: timestamp !== undefined ? timestamp : watchedDuration
      });
    },
    getRoadmap: async (skill: string) => {
      return api.get(`/api/roadmaps/${skill}`);
    },
    getTopics: async (courseId: string) => {
      return api.get(`/api/courses/${courseId}/topics`);
    },
    getCourseTopics: async (courseId: string) => {
      return api.get(`/api/courses/${courseId}/topics`);
    },
    enroll: async (courseId: string) => {
      return api.post(`/api/courses/${courseId}/enroll`, {});
    }
  },

  code: {
    getChallenges: async () => {
      return api.get("/api/code/challenges");
    },
    getLanguages: async () => {
      return api.get("/api/code/languages");
    },
    execute: async (language: string, code: string, stdin?: string) => {
      return api.post("/api/code/execute", { language, code, stdin });
    },
    executeCode: async (language: string, code: string, stdin?: string) => {
      return api.post("/api/code/execute", { language, code, stdin });
    },
    runChallenge: async (challengeId: string, code: string, language: string) => {
      return api.post("/api/code/run", { challengeId, code, language });
    },
    runCode: async (challengeId: string, code: string, language: string) => {
      return api.post("/api/code/run", { challengeId, code, language });
    }
  },

  quizzes: {
    getAll: async () => {
      return api.get("/api/quizzes");
    },
    getByCourse: async (courseId: string) => {
      return api.get(`/api/courses/${courseId}/quizzes`);
    },
    getTopics: async (courseId: string) => {
      return api.get(`/api/courses/${courseId}/topics`);
    },
    getQuizBank: async (courseId: string, params: { topic_id?: string; difficulty?: string; limit?: number | string; mode?: string; question_type?: string } = {}) => {
      const q = new URLSearchParams();
      if (params.topic_id) q.set("topic_id", params.topic_id);
      if (params.difficulty) q.set("difficulty", params.difficulty);
      if (params.limit !== undefined) q.set("limit", String(params.limit));
      if (params.mode) q.set("mode", params.mode);
      if (params.question_type) q.set("question_type", params.question_type);
      return api.get(`/api/courses/${courseId}/quiz-bank?${q.toString()}`);
    },
    getById: async (quizId: string | number, mode?: string, limit?: number | string) => {
      const q = new URLSearchParams();
      if (mode) q.set("mode", mode);
      if (limit !== undefined) q.set("limit", String(limit));
      const qs = q.toString() ? `?${q.toString()}` : "";
      return api.get(`/api/quizzes/${quizId}${qs}`);
    },
    submit: async (quizId: string | number, answers: Record<string, string>, courseId?: string, timeTaken?: number) => {
      return api.post(`/api/quizzes/${quizId}/submit`, { answers, courseId, timeTaken });
    },
    submitPractice: async (payload: { answers: Record<string, string>; courseId: string; timeTaken?: number; questionIds?: (string | number)[] }) => {
      return api.post("/api/quizzes/practice/submit", payload);
    },
    getHistory: async () => {
      return api.get("/api/quizzes/history");
    },
    getAiHint: async (payload: { question: string; topic?: string; options?: any }) => {
      return api.post("/api/quizzes/ai/hint", payload);
    },
    getAiExplain: async (payload: { question: string; selectedOption: string; correctOption: string; explanation: string }) => {
      return api.post("/api/quizzes/ai/explain", payload);
    },
    generateAIQuiz: async (topic: string, skill?: string) => {
      return api.post("/api/quizzes/generate-ai", { topic, skill }, { timeoutMs: 60000 });
    },
    generateAiQuiz: async (topic: string, skill?: string) => {
      return api.post("/api/quizzes/generate-ai", { topic, skill }, { timeoutMs: 60000 });
    },
    getAdminSummary: async () => {
      return api.get("/api/admin/quizzes/summary");
    },
    getAdminQuestions: async (params: { courseId?: string; topic?: string; difficulty?: string; search?: string; page?: number; limit?: number } = {}) => {
      const q = new URLSearchParams();
      if (params.courseId) q.set("courseId", params.courseId);
      if (params.topic) q.set("topic", params.topic);
      if (params.difficulty) q.set("difficulty", params.difficulty);
      if (params.search) q.set("search", params.search);
      if (params.page) q.set("page", String(params.page));
      if (params.limit) q.set("limit", String(params.limit));
      return api.get(`/api/admin/quizzes/questions?${q.toString()}`);
    },
    createAdminQuestion: async (data: any) => {
      return api.post("/api/admin/quizzes/questions", data);
    },
    deleteAdminQuestion: async (id: number | string) => {
      return api.delete(`/api/admin/quizzes/questions/${id}`);
    }
  },

  ai: {
    chat: async (
      prompt: string, 
      history: { role: string; content: string }[], 
      skillContext?: string, 
      sessionId?: string,
      meta?: { courseId?: string; courseName?: string; lessonId?: string; lessonTitle?: string }
    ) => {
      return api.post("/api/ai/chat", { 
        prompt, 
        history, 
        skillContext, 
        sessionId,
        courseId: meta?.courseId,
        courseName: meta?.courseName,
        lessonId: meta?.lessonId,
        lessonTitle: meta?.lessonTitle
      }, { timeoutMs: 60000 });
    },
    getSessions: async (params?: { course_id?: string; search?: string }) => {
      const q = new URLSearchParams();
      if (params?.course_id) q.set("course_id", params.course_id);
      if (params?.search) q.set("search", params.search);
      const qs = q.toString() ? `?${q.toString()}` : "";
      return api.get(`/api/ai/sessions${qs}`);
    },
    getCourseSession: async (courseId: string) => {
      return api.get(`/api/ai/sessions/course/${encodeURIComponent(courseId)}`);
    },
    createSession: async (title: string, skillContext?: string, meta?: { source?: string; courseId?: string; courseName?: string; lessonId?: string }) => {
      return api.post("/api/ai/sessions", { title, skillContext, ...meta });
    },
    updateSessionTitle: async (sessionId: string, title: string) => {
      return api.put(`/api/ai/sessions/${sessionId}`, { title });
    },
    deleteSession: async (sessionId: string) => {
      return api.delete(`/api/ai/sessions/${sessionId}`);
    },
    getSessionMessages: async (sessionId: string) => {
      return api.get(`/api/ai/sessions/${sessionId}/messages`);
    },
    getChatHistory: async () => {
      return api.get("/api/ai/chat/history");
    },
    clearChatHistory: async () => {
      return api.delete("/api/ai/chat/history");
    },
    debug: async (code: string, error: string) => {
      return api.post("/api/ai/debug", { code, error }, { timeoutMs: 60000 });
    },
    notes: async (topic: string) => {
      return api.post("/api/ai/notes", { topic }, { timeoutMs: 60000 });
    },
    getSkillReferenceNotes: async (skill: string) => {
      return api.get(`/api/notes/reference/${encodeURIComponent(skill)}`);
    },
    interview: async (chatHistory: any[], nextTurnPrompt: string) => {
      return api.post("/api/ai/interview", { chatHistory, nextTurnPrompt }, { timeoutMs: 60000 });
    },
    getRecommendations: async () => {
      return api.get("/api/ai/recommendations");
    }
  },

  stats: {
    getProgress: async () => {
      return api.get("/api/stats/progress");
    },
    getWeeklyProgress: async (date?: string) => {
      const targetDate = date || new Date().toLocaleDateString("en-CA");
      return api.get(`/api/progress/weekly?date=${encodeURIComponent(targetDate)}`);
    },
    getSkillDistribution: async () => {
      return api.get("/api/progress/skill-distribution");
    },
    getEnrolledCourses: async () => {
      return api.get("/api/progress/enrolled-courses");
    },
    getDashboardStats: async () => {
      return api.get("/api/progress/dashboard-stats");
    },
    getGoals: async () => {
      return api.get("/api/goals");
    },
    addGoal: async (goalText: string, targetDate: string) => {
      return api.post("/api/goals", { goal_text: goalText, target_date: targetDate });
    },
    updateGoal: async (id: number, completed: boolean) => {
      return api.put(`/api/goals/${id}`, { completed });
    },
    deleteGoal: async (id: number) => {
      return api.delete(`/api/goals/${id}`);
    }
  },

  sessions: {
    start: async (feature: string, referenceId?: string | number) => {
      return api.post("/api/sessions/start", { feature, reference_id: referenceId });
    },
    end: async (sessionId: number) => {
      return api.post(`/api/sessions/${sessionId}/end`, {});
    }
  },

  study: {
    start: async (payload: {
      activityType: string;
      courseId?: string | null;
      lessonId?: string | null;
      referenceId?: string | number | null;
      clientSessionKey?: string;
      activityDate?: string;
    }) => {
      return api.post("/api/study/start", payload);
    },
    heartbeat: async (sessionId: number, payload: {
      deltaSeconds: number;
      seq: number;
      heartbeatKey: string;
      activityDate: string;
      activityType?: string;
      courseId?: string | null;
      lessonId?: string | null;
    }) => {
      return api.post(`/api/study/${sessionId}/heartbeat`, payload);
    },
    pause: async (sessionId: number, payload: {
      deltaSeconds?: number;
      seq?: number;
      heartbeatKey?: string;
      activityDate?: string;
    }) => {
      return api.post(`/api/study/${sessionId}/pause`, payload);
    },
    resume: async (sessionId: number, payload?: { activityType?: string }) => {
      return api.post(`/api/study/${sessionId}/resume`, payload || {});
    },
    end: async (sessionId: number, payload?: {
      deltaSeconds?: number;
      seq?: number;
      heartbeatKey?: string;
      activityDate?: string;
    }) => {
      return api.post(`/api/study/${sessionId}/end`, payload || {});
    },
    getDaily: async (date?: string) => {
      const qs = date ? `?date=${encodeURIComponent(date)}` : "";
      return api.get(`/api/study/daily${qs}`);
    },
    getWeekly: async (date?: string) => {
      const qs = date ? `?date=${encodeURIComponent(date)}` : "";
      return api.get(`/api/study/weekly${qs}`);
    },
    getTotal: async () => {
      return api.get("/api/study/total");
    }
  },

  projects: {
    getAll: async () => {
      return api.get("/api/projects");
    },
    create: async (title: string, content: string) => {
      return api.post("/api/projects", { title, content });
    }
  },

  admin: {
    createCourse: async (courseData: any) => {
      return api.post("/api/admin/courses", courseData);
    },
    deleteCourse: async (id: string) => {
      return api.delete(`/api/admin/courses/${id}`);
    },
    addModule: async (moduleData: any) => {
      return api.post("/api/admin/modules", moduleData);
    },
    updateModule: async (id: string, moduleData: any) => {
      return api.put(`/api/admin/modules/${id}`, moduleData);
    },
    deleteModule: async (id: string) => {
      return api.delete(`/api/admin/modules/${id}`);
    }
  },

  calendar: {
    getAll: async () => {
      return api.get("/api/calendar");
    },
    create: async (event: { title: string; course: string; time: string; duration: string; type: string; date: string }) => {
      return api.post("/api/calendar", event);
    },
    update: async (id: number, data: Partial<{ title: string; course: string; time: string; duration: string; type: string; date: string; completed: boolean }>) => {
      return api.put(`/api/calendar/${id}`, data);
    },
    delete: async (id: number) => {
      return api.delete(`/api/calendar/${id}`);
    }
  },

  settings: {
    get: async () => {
      return api.get("/api/settings");
    },
    save: async (settings: { theme?: string; font_size?: string; notifications_enabled?: boolean; custom_api_url?: string }) => {
      return api.post("/api/settings", settings);
    }
  },

  network: {
    checkStatus: async () => {
      return api.get("/api/network/status", { timeoutMs: 5000 });
    }
  }
};
