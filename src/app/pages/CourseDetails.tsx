import React, { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { 
  Play, BookOpen, Clock, ChevronRight, Sparkles, AlertTriangle, 
  Star, Bookmark, FileText, Send, Bot, CheckCircle, Save, Loader2,
  Tv, Compass, HelpCircle, ExternalLink, RefreshCw, Volume2, ShieldCheck, Search,
  Trophy, Target, Sliders, Shuffle, Timer, Flag, Lightbulb, CheckSquare, Layers, Eye, ChevronLeft, ArrowRight, Zap, Award
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { Textarea } from "../components/ui/textarea";
import { Switch } from "../components/ui/switch";
import { Input } from "../components/ui/input";
import { MarkdownRenderer } from "../components/MarkdownRenderer";
import { api } from "../utils/api";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";
import { studyTracker } from "../services/studyTracker";
import { YouTubeCoursePlayer } from "../components/YouTubeCoursePlayer";

interface Lesson {
  id: string;
  courseId: string;
  title: string;
  youtubeUrl: string;
  videoId: string;
  duration: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  order: number;
  completed: number;
  watchedDuration: number;
  bookmarked?: number;
  custom_note?: string;
}

interface Course {
  id: string;
  title: string;
  description: string;
  skill: string;
  thumbnail: string;
  lessons?: Lesson[];
}

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: any;
  }
}

// React ErrorBoundary Component (Task 1 & 8)
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 text-center max-w-lg mx-auto space-y-4 min-h-[400px] flex flex-col justify-center items-center">
          <AlertTriangle className="h-16 w-16 text-rose-500 animate-pulse" />
          <h3 className="text-xl font-bold text-rose-500 uppercase tracking-wider">Something went wrong</h3>
          <p className="text-muted-foreground text-sm">
            Failed to load the course video stream correctly. Please try reloading the page.
          </p>
          <Button onClick={() => window.location.reload()} className="rounded-xl bg-rose-500 hover:bg-rose-600 text-white">
            Reload Page
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

import { extractVideoId } from "../utils/youtube";

// Beautiful Futuristic Loading Skeleton (Task 7)
function CourseSkeleton() {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-pulse">
      {/* Skill Banner Skeleton */}
      <div className="relative overflow-hidden rounded-3xl border border-border/30 bg-card/40 p-6 h-48 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex gap-2">
            <div className="h-5 w-20 bg-muted rounded-full" />
            <div className="h-5 w-16 bg-muted rounded-full" />
          </div>
          <div className="h-8 w-2/3 bg-muted rounded-xl" />
          <div className="h-4 w-1/2 bg-muted rounded-lg" />
        </div>
        <div className="space-y-2 max-w-md pt-2">
          <div className="h-3 w-1/4 bg-muted rounded" />
          <div className="h-2 w-full bg-muted rounded-full" />
        </div>
      </div>

      {/* Main Grid Skeleton */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column Skeleton */}
        <div className="lg:col-span-2 space-y-6">
          <div className="aspect-video w-full bg-muted rounded-3xl border border-border/30" />
          <div className="h-24 bg-card/40 border border-border/30 rounded-2xl" />
          <div className="h-40 bg-card/40 border border-border/30 rounded-2xl" />
        </div>

        {/* Right Column Skeleton */}
        <div className="space-y-6">
          <div className="h-[300px] bg-card/40 border border-border/30 rounded-3xl" />
          <div className="h-64 bg-card/40 border border-border/30 rounded-3xl" />
        </div>
      </div>
    </div>
  );
}

function CourseDetailsContent() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);

  // Task 10 & 11: Ensure lessons array exists with working dummy data fallback
  const rawLessons = course?.lessons || course?.modules || [];
  const dummyLessons = [
    {
      id: 1,
      title: "Introduction to AI",
      youtubeUrl: "https://www.youtube.com/watch?v=aircAruvnKk",
    },
    {
      id: 2,
      title: "Machine Learning Basics",
      youtubeUrl: "https://www.youtube.com/watch?v=GwIo3gDZCVQ",
    },
  ];

  const baseLessons = rawLessons.length > 0 ? rawLessons : dummyLessons;

  // Task 6: Validate all lesson data before rendering and map video IDs
  const lessons = baseLessons.map((lesson) => {
    const videoUrl = (lesson as any).video_url || (lesson as any).youtubeUrl || "";
    const videoId = extractVideoId(videoUrl) || (lesson as any).videoId || "";

    return {
      id: String(lesson.id),
      courseId: (lesson as any).courseId || id || "",
      title: lesson.title || "Untitled Lesson",
      youtubeUrl: videoUrl,
      videoId: videoId,
      duration: (lesson as any).duration || (lesson as any).video_duration || "12 mins",
      level: ((lesson as any).level || "Beginner") as "Beginner" | "Intermediate" | "Advanced",
      order: Number((lesson as any).order) || 1,
      completed: Number((lesson as any).completed) || 0,
      watchedDuration: Number((lesson as any).watchedDuration) || 0,
      lastPosition: Number((lesson as any).lastPosition ?? (lesson as any).watchedDuration) || 0,
      bookmarked: Number((lesson as any).bookmarked) || 0,
      custom_note: (lesson as any).custom_note || "",
    };
  });

  // Task 3: Ensure default lesson exists
  const defaultLesson = lessons?.[0] || null;

  const [selectedLesson, setSelectedLesson] = useState<any>(null);
  const [activeLevel, setActiveLevel] = useState<"Beginner" | "Intermediate" | "Advanced">("Beginner");
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const playerRef = useRef<any>(null);
  const intervalRef = useRef<any>(null);
  const [watchedSec, setWatchedSec] = useState<number>(0);
  const [showResumeBadge, setShowResumeBadge] = useState<boolean>(false);
  const [selectedTimestamp, setSelectedTimestamp] = useState<number | null>(null);

  // Sync selectedLesson with lessons once data is loaded (resuming last active module)
  useEffect(() => {
    if (!loading && !selectedLesson && lessons.length > 0) {
      let targetLesson = null;
      const lastLessonId = (course as any)?.last_lesson_id || localStorage.getItem(`course_last_lesson_${id}`);
      if (lastLessonId) {
        targetLesson = lessons.find((l: any) => l.id === String(lastLessonId));
      }
      if (!targetLesson) {
        targetLesson = lessons.find((l: any) => l.completed === 0) || lessons[0];
      }

      setSelectedLesson(targetLesson);
      setActiveLevel(targetLesson.level);
      setUserNotes(targetLesson.custom_note || "");

      const localTimestamp = localStorage.getItem(`video_timestamp_${targetLesson.id}`);
      const savedSec = Math.max(
        Number(localTimestamp) || 0,
        Number(targetLesson.lastPosition) || 0,
        Number(targetLesson.watchedDuration) || 0
      );
      setWatchedSec(savedSec);
      if (savedSec > 2) setShowResumeBadge(true);
    }
  }, [loading, lessons, selectedLesson, course, id]);

  const saveCourseVideoProgress = async (currTime: number, duration: number) => {
    if (!selectedLesson || currTime < 0) return;
    const sec = Math.floor(currTime);
    localStorage.setItem(`video_timestamp_${selectedLesson.id}`, String(sec));
    if (id) localStorage.setItem(`course_last_lesson_${id}`, selectedLesson.id);

    try {
      const isDone = duration > 0 && currTime / duration >= 0.9;
      await api.courses.updateProgress(
        selectedLesson.id,
        isDone,
        sec,
        Math.floor(duration),
        id,
        sec
      );
    } catch (e) {
      console.warn("Failed to auto-save course video progress:", e);
    }
  };

  // Sync saved playback progress & lifecycle flush when switching lessons
  useEffect(() => {
    if (!selectedLesson || !selectedLesson.videoId) return;

    const localTimestamp = localStorage.getItem(`video_timestamp_${selectedLesson.id}`);
    const savedSec = Math.max(
      Number(localTimestamp) || 0,
      Number(selectedLesson.lastPosition) || 0,
      Number(selectedLesson.watchedDuration) || 0
    );
    setWatchedSec(savedSec);
    if (savedSec > 2) setShowResumeBadge(true);

    const handleBeforeUnload = () => {
      if (playerRef.current && typeof playerRef.current.getCurrentTime === "function") {
        const curr = playerRef.current.getCurrentTime() || 0;
        const dur = playerRef.current.getDuration() || 0;
        if (curr > 0) {
          saveCourseVideoProgress(curr, dur);
        }
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      studyTracker.setVideoPlaying(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      window.removeEventListener("beforeunload", handleBeforeUnload);
      if (playerRef.current && typeof playerRef.current.getCurrentTime === "function") {
        const curr = playerRef.current.getCurrentTime() || 0;
        const dur = playerRef.current.getDuration() || 0;
        if (curr > 0) {
          saveCourseVideoProgress(curr, dur);
        }
      }
    };
  }, [selectedLesson?.id, selectedLesson?.videoId]);

  // Seek immediately if user picks a Quick Reference timestamp while player is active
  useEffect(() => {
    if (selectedTimestamp !== null && playerRef.current && typeof playerRef.current.seekTo === "function") {
      playerRef.current.seekTo(selectedTimestamp, true);
      playerRef.current.playVideo?.();
    }
  }, [selectedTimestamp]);

  const handleVideoPlayerReady = (player: any) => {
    playerRef.current = player;
    const localTimestamp = selectedLesson ? localStorage.getItem(`video_timestamp_${selectedLesson.id}`) : null;
    const savedSec = Math.max(
      Number(localTimestamp) || 0,
      Number(selectedLesson?.lastPosition) || 0,
      Number(selectedLesson?.watchedDuration) || 0
    );
    if (selectedTimestamp !== null) {
      player.seekTo?.(selectedTimestamp, true);
    } else if (savedSec > 2) {
      player.seekTo?.(savedSec, true);
      setShowResumeBadge(true);
    }
  };

  const handleVideoPlayerStateChange = (state: number, player: any) => {
    playerRef.current = player;
    if (state === 1) {
      studyTracker.setVideoPlaying(true, { courseId: id, lessonId: selectedLesson?.id });
      let prevTime = typeof player?.getCurrentTime === "function" ? player.getCurrentTime() || 0 : 0;
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        if (playerRef.current && typeof playerRef.current.getCurrentTime === "function") {
          const curr = playerRef.current.getCurrentTime() || 0;
          const dur = playerRef.current.getDuration() || 0;
          if (Math.abs(curr - prevTime) > 4.5) {
            studyTracker.notifyVideoSeek();
          }
          prevTime = curr;
          setWatchedSec(Math.floor(curr));
          saveCourseVideoProgress(curr, dur);
        }
      }, 3000);
    } else {
      studyTracker.setVideoPlaying(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (player && typeof player.getCurrentTime === "function") {
        const curr = player.getCurrentTime() || 0;
        const dur = player.getDuration() || 0;
        setWatchedSec(Math.floor(curr));
        saveCourseVideoProgress(curr, dur);
      }
    }
  };

  // Custom Notes State
  const [userNotes, setUserNotes] = useState("");
  const [isSavingNotes, setIsSavingNotes] = useState(false);

  // Autoplay next lesson configuration
  const [autoplayNext, setAutoplayNext] = useState<boolean>(() => {
    const saved = localStorage.getItem("autoplay_lessons_switch");
    return saved ? saved === "true" : true;
  });

  // Watch duration simulation state
  const [watchProgress, setWatchProgress] = useState(0);
  const [isWatching, setIsWatching] = useState(false);

  // ── Unified Quiz System State ──────────────────────────────────────────
  const [isCourseHubOpen, setIsCourseHubOpen] = useState(false);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [quizData, setQuizData] = useState<any>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string | number, string>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<string | number, boolean>>({});
  const [quizResult, setQuizResult] = useState<any>(null);

  // Exam / Practice Mode Configuration
  const [selectedQuizMode, setSelectedQuizMode] = useState<"practice" | "exam">("practice");
  const [selectedQuestionCount, setSelectedQuestionCount] = useState<number | "all">(20);
  const [quizTimerRemaining, setQuizTimerRemaining] = useState<number>(0);
  const [quizTimerActive, setQuizTimerActive] = useState<boolean>(false);
  const [quizStartTime, setQuizStartTime] = useState<number>(0);

  // Hub Modal Tabs & Topics
  const [activeHubTab, setActiveHubTab] = useState<"modes" | "topics" | "sessions">("modes");
  const [quizTopics, setQuizTopics] = useState<any[]>([]);

  // Local Ollama AI Hints & Explanations (llama3.2:3b)
  const [aiHint, setAiHint] = useState<string | null>(null);
  const [loadingAiHint, setLoadingAiHint] = useState(false);
  const [expandedAiExplains, setExpandedAiExplains] = useState<Record<string | number, string>>({});
  const [loadingAiExplain, setLoadingAiExplain] = useState<Record<string | number, boolean>>({});

  // Session Quizzes list state
  const [courseQuizzes, setCourseQuizzes] = useState<any[]>([]);

  // Helper: format seconds to mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const loadCourseQuizzes = async () => {
    if (!id) return;
    try {
      const data = await api.quizzes.getByCourse(id);
      if (Array.isArray(data)) {
        setCourseQuizzes(data);
      }
      const topicRes = await api.quizzes.getTopics(id);
      if (topicRes?.topics && Array.isArray(topicRes.topics)) {
        setQuizTopics(topicRes.topics);
      }
    } catch (err) {
      console.warn("Failed to load course quizzes/topics:", err);
    }
  };

  useEffect(() => {
    loadCourseQuizzes();
  }, [id]);

  // Timer countdown hook for Exam Mode
  useEffect(() => {
    let interval: any = null;
    if (quizTimerActive && quizTimerRemaining > 0) {
      interval = setInterval(() => {
        setQuizTimerRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setQuizTimerActive(false);
            toast.warning("⏰ Time is up! Submitting your exam automatically...");
            handleSubmitQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [quizTimerActive, quizTimerRemaining]);

  // Launch Full Course Quiz (10, 20, 30, 50, all questions)
  const startFullCourseQuiz = async (mode: "practice" | "exam" = selectedQuizMode, limit: number | "all" = selectedQuestionCount) => {
    if (!id) return;
    setIsCourseHubOpen(false);
    setIsQuizOpen(true);
    setLoadingQuiz(true);
    setQuizResult(null);
    setCurrentQuestionIdx(0);
    setUserAnswers({});
    setMarkedForReview({});
    setAiHint(null);
    setSelectedQuizMode(mode);

    try {
      const bankData = await api.quizzes.getQuizBank(id, { limit, mode });
      const questions = bankData.questions || [];
      if (questions.length === 0) {
        toast.error("No questions found in course bank.");
        setIsQuizOpen(false);
        return;
      }

      setQuizData({
        quiz: {
          id: "course-full-quiz",
          course_id: id,
          title: `${course?.title || "Course"} — ${mode === "exam" ? "Timed Exam" : "Comprehensive Practice"}`,
          description: `Practicing ${questions.length} questions from the centralized SQL question bank.`,
          pass_score: 70,
          points: Math.min(200, questions.length * 5),
          session_title: "Full Course Bank"
        },
        questions
      });

      setQuizStartTime(Date.now());
      if (mode === "exam") {
        setQuizTimerRemaining(questions.length * 60); // 1 minute per question
        setQuizTimerActive(true);
      } else {
        setQuizTimerRemaining(0);
        setQuizTimerActive(false);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load course quiz bank.");
      setIsQuizOpen(false);
    } finally {
      setLoadingQuiz(false);
    }
  };

  // Launch Topic-Wise Practice Quiz
  const startTopicQuiz = async (topicId: string, topicName: string, limit: number | "all" = 15, mode: "practice" | "exam" = "practice") => {
    if (!id) return;
    setIsCourseHubOpen(false);
    setIsQuizOpen(true);
    setLoadingQuiz(true);
    setQuizResult(null);
    setCurrentQuestionIdx(0);
    setUserAnswers({});
    setMarkedForReview({});
    setAiHint(null);
    setSelectedQuizMode(mode);

    try {
      const bankData = await api.quizzes.getQuizBank(id, { topic_id: topicId, limit, mode });
      const questions = bankData.questions || [];
      if (questions.length === 0) {
        toast.error(`No questions found for topic: ${topicName}`);
        setIsQuizOpen(false);
        return;
      }

      setQuizData({
        quiz: {
          id: `topic-${topicId}`,
          course_id: id,
          topic_id: topicId,
          title: `${topicName} — Topic Practice`,
          description: `Targeted quiz covering ${topicName} (${questions.length} questions).`,
          pass_score: 70,
          points: 100,
          session_title: topicName
        },
        questions
      });

      setQuizStartTime(Date.now());
      if (mode === "exam") {
        setQuizTimerRemaining(questions.length * 60);
        setQuizTimerActive(true);
      } else {
        setQuizTimerRemaining(0);
        setQuizTimerActive(false);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to start topic quiz.");
      setIsQuizOpen(false);
    } finally {
      setLoadingQuiz(false);
    }
  };

  // Launch Specific Session Quiz
  const handleOpenSpecificQuiz = async (quizId: number | string, mode: "practice" | "exam" = "practice") => {
    setIsCourseHubOpen(false);
    setIsQuizOpen(true);
    setLoadingQuiz(true);
    setQuizResult(null);
    setCurrentQuestionIdx(0);
    setUserAnswers({});
    setMarkedForReview({});
    setAiHint(null);
    setSelectedQuizMode(mode);

    try {
      const data = await api.quizzes.getById(quizId, mode, "all");
      setQuizData(data);
      const questions = data.questions || [];
      setQuizStartTime(Date.now());
      if (mode === "exam") {
        setQuizTimerRemaining(questions.length * 60);
        setQuizTimerActive(true);
      } else {
        setQuizTimerRemaining(0);
        setQuizTimerActive(false);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load session quiz.");
      setIsQuizOpen(false);
    } finally {
      setLoadingQuiz(false);
    }
  };

  // Open Course Hub Modal
  const handleOpenQuiz = () => {
    setIsCourseHubOpen(true);
  };

  const handleSelectOption = (questionId: string | number, optionKey: string) => {
    setUserAnswers(prev => ({ ...prev, [questionId]: optionKey }));
  };

  const handleSubmitQuiz = async () => {
    if (!quizData?.questions || quizData.questions.length === 0) return;
    setSubmittingQuiz(true);
    setQuizTimerActive(false);

    const timeSpentSeconds = quizStartTime > 0 ? Math.round((Date.now() - quizStartTime) / 1000) : 0;
    const questionIds = quizData.questions.map((q: any) => q.id);

    try {
      let res: any;
      if (typeof quizData.quiz?.id === "number") {
        res = await api.quizzes.submit(quizData.quiz.id, userAnswers as any, id, timeSpentSeconds);
      } else {
        res = await api.quizzes.submitPractice({
          answers: userAnswers as any,
          courseId: id || quizData.quiz?.course_id || "general",
          timeTaken: timeSpentSeconds,
          questionIds
        });
      }

      setQuizResult(res);
      loadCourseQuizzes(); // Refresh scores

      if (res.passed) {
        toast.success(`🏆 Quiz Passed! Score: ${res.percentage}% | +${res.pointsAwarded} XP`);
      } else {
        toast.info(`Quiz Finished! Score: ${res.percentage}%. Target pass rate is ${res.passScore}%.`);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to submit quiz.");
    } finally {
      setSubmittingQuiz(false);
    }
  };

  // Request AI Hint (via local Ollama llama3.2:3b)
  const handleRequestAiHint = async (q: any) => {
    if (!q) return;
    setLoadingAiHint(true);
    setAiHint(null);
    try {
      const res = await api.quizzes.getAiHint({
        question: q.question,
        topic: q.topic || q.session_title,
        options: q.options || { A: q.option_a, B: q.option_b, C: q.option_c, D: q.option_d }
      });
      setAiHint(res.hint || "Review the key syntax rules and parameter types.");
    } catch (err: any) {
      setAiHint("Think about the expected data types and order of execution.");
    } finally {
      setLoadingAiHint(false);
    }
  };

  // Request AI Explanation for a question result (via local Ollama llama3.2:3b)
  const handleRequestAiExplain = async (qRes: any) => {
    if (!qRes || expandedAiExplains[qRes.questionId]) return;
    setLoadingAiExplain(prev => ({ ...prev, [qRes.questionId]: true }));
    try {
      const res = await api.quizzes.getAiExplain({
        question: qRes.question,
        selectedOption: qRes.selectedOption,
        correctOption: qRes.correctOption,
        explanation: qRes.explanation
      });
      setExpandedAiExplains(prev => ({ ...prev, [qRes.questionId]: res.explanation }));
    } catch (err: any) {
      setExpandedAiExplains(prev => ({ ...prev, [qRes.questionId]: qRes.explanation || "Focus on the definition and test with a code example." }));
    } finally {
      setLoadingAiExplain(prev => ({ ...prev, [qRes.questionId]: false }));
    }
  };

  // Total verified questions in bank
  const totalCourseQuestions = quizTopics.reduce((acc, t) => acc + (t.question_count || 0), 0) || 
    courseQuizzes.reduce((acc, q) => acc + (q.question_count || 0), 0) || 200;

  // Skill Reference Notes State
  const [referenceNotes, setReferenceNotes] = useState<string>("");
  const [loadingRefNotes, setLoadingRefNotes] = useState<boolean>(false);
  const [activeNotesTab, setActiveNotesTab] = useState<"topics" | "personal" | "reference" | "quizzes">("topics");

  const loadSkillReferenceNotes = async () => {
    const targetSkill = course?.skill || course?.title || "programming";
    setLoadingRefNotes(true);
    try {
      const res = await api.ai.getSkillReferenceNotes(targetSkill);
      setReferenceNotes(res.notes);
      setActiveNotesTab("reference");
      toast.success(`Loaded official study notes & reference docs for ${targetSkill}!`);
    } catch (err: any) {
      toast.error("Failed to load reference study notes.");
    } finally {
      setLoadingRefNotes(false);
    }
  };

  const copyRefNotesToPersonal = () => {
    if (!referenceNotes) return;
    setUserNotes(prev => prev ? `${prev}\n\n---\n${referenceNotes}` : referenceNotes);
    setActiveNotesTab("personal");
    toast.success("Copied reference notes into your study notepad!");
  };

  // Course Topics Breakdown State
  const [courseTopics, setCourseTopics] = useState<any[]>([]);
  const [topicSearchQuery, setTopicSearchQuery] = useState<string>("");
  const [expandedTopicId, setExpandedTopicId] = useState<number | null>(null);

  const handleJumpToTimestamp = (seconds: number) => {
    setSelectedTimestamp(seconds);
    toast.info(`▶ Seeking video to timestamp ${Math.floor(seconds / 60)}m ${seconds % 60}s`);
  };

  // AI Tutor Chat State
  const [chatSessionId, setChatSessionId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "ai"; content: string }[]>([
    { role: "ai", content: "Hello! I am your AI Skill Tutor. Ask me any conceptual question or write a code snippet related to this skill, and I will help you master it!" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Restore persistent course chat session from SQL database
  useEffect(() => {
    async function loadCourseChatSession() {
      if (!id) return;
      try {
        const res = await api.ai.getCourseSession(id);
        if (res && res.session) {
          setChatSessionId(res.session.id);
          if (Array.isArray(res.messages) && res.messages.length > 0) {
            setChatMessages(res.messages.map((m: any) => ({
              role: (m.role === "assistant" || m.role === "ai") ? "ai" : "user",
              content: m.content
            })));
          }
        }
      } catch (err) {
        console.warn("Could not load course chat history:", err);
      }
    }
    loadCourseChatSession();
  }, [id]);

  // Load course details & topics from database
  useEffect(() => {
    async function loadCourseDetails() {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const [data, topicsData] = await Promise.all([
          api.courses.getById(id),
          api.courses.getCourseTopics(id).catch(() => [])
        ]);
        setCourse(data);
        setCourseTopics(topicsData);
        if (topicsData && topicsData.length > 0) {
          setExpandedTopicId(topicsData[0].id);
        }
      } catch (err: any) {
        setError(err.message || "Failed to load learning curriculum.");
        toast.error("Failed to load curated course pathways.");
      } finally {
        setLoading(false);
      }
    }
    loadCourseDetails();
  }, [id]);

  // ── Auto session tracking via global studyTracker (prevents double-counting) ──
  useSessionTracker("course_lesson", id);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // ── Mark lesson as completed ───────────────────────────────────────────────
  const triggerCompletion = async (lesson: any) => {
    if (!lesson || lesson.completed === 1) return;
    try {
      const res = await api.courses.updateProgress(lesson.id, true, 100);
      toast.success(`🎉 Module Completed! +${res?.pointsAwarded ?? 100} XP`);
      setSelectedLesson((prev: any) => prev ? { ...prev, completed: 1 } : prev);
    } catch (err: any) {
      toast.error(err.message || "Failed to mark as complete.");
    }
  };

  // ── Toggle bookmark ────────────────────────────────────────────────────────
  const toggleBookmark = async (lesson: any) => {
    if (!lesson) return;
    try {
      await api.courses.bookmarkModule(lesson.id);
      const newVal = lesson.bookmarked === 1 ? 0 : 1;
      setSelectedLesson((prev: any) => prev ? { ...prev, bookmarked: newVal } : prev);
      toast.success(newVal === 1 ? "📌 Bookmarked!" : "Bookmark removed.");
    } catch (err: any) {
      toast.error(err.message || "Failed to toggle bookmark.");
    }
  };

  // ── Save user study notes ──────────────────────────────────────────────────
  const saveNotes = async () => {
    if (!selectedLesson) return;
    setIsSavingNotes(true);
    try {
      await api.courses.saveModuleNotes(selectedLesson.id, userNotes);
      toast.success("✅ Notes saved!");
    } catch (err: any) {
      toast.error(err.message || "Failed to save notes.");
    } finally {
      setIsSavingNotes(false);
    }
  };

  // ── Send AI chat message ───────────────────────────────────────────────────
  const sendChatMessage = async () => {
    if (!chatInput.trim() || isAiLoading) return;
    studyTracker.recordEngagement("course_ai_tutor", {
      courseId: id || null,
      lessonId: selectedLesson?.id ? String(selectedLesson.id) : null
    });
    const userMsg = chatInput.trim();
    setChatInput("");
    setChatMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setIsAiLoading(true);
    try {
      const skillCtx = selectedLesson?.title || course?.title || "programming";
      const historyPayload = chatMessages.map(m => ({
        role: m.role === "ai" ? "assistant" : "user",
        content: m.content
      }));

      const res = await api.ai.chat(
        userMsg,
        historyPayload,
        skillCtx,
        chatSessionId || undefined,
        {
          courseId: id,
          courseName: course?.title,
          lessonId: selectedLesson?.id ? String(selectedLesson.id) : undefined,
          lessonTitle: selectedLesson?.title
        }
      );

      if (res.sessionId && !chatSessionId) {
        setChatSessionId(res.sessionId);
      }

      setChatMessages(prev => [...prev, { role: "ai", content: res.reply || res.message || "I'm here to help!" }]);
    } catch (err: any) {
      setChatMessages(prev => [...prev, { role: "ai", content: "Sorry, I couldn't reach the AI right now. Please try again." }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Simulate watch duration updates when playing video
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isWatching && selectedLesson && selectedLesson.completed === 0) {
      interval = setInterval(() => {
        setWatchProgress(prev => {
          const next = Math.min(100, prev + 5);
          if (next >= 100) {
            setIsWatching(false);
            triggerCompletion(selectedLesson);
          } else if (next % 20 === 0) {
            api.courses.updateProgress(selectedLesson.id, false, next).catch(() => {});
          }
          return next;
        });
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isWatching, selectedLesson]);

  // Loading state fallback (Task 7)
  if (loading) {
    return <CourseSkeleton />;
  }

  // Error fallback card UI (Task 8)
  if (error || !course) {
    return (
      <div className="p-6 text-center max-w-lg mx-auto space-y-6 min-h-[400px] flex flex-col justify-center items-center">
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-full animate-bounce">
          <AlertTriangle className="h-12 w-12 text-rose-500" />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-black text-rose-500 uppercase tracking-wide">System Malfunction</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {error || "The requested digital learning pathway was not found in our database system."}
          </p>
        </div>
        <div className="flex gap-4 w-full justify-center">
          <Button onClick={() => window.location.reload()} variant="outline" className="rounded-xl border-border/60 hover:bg-muted/10 text-foreground">
            <RefreshCw className="h-4 w-4 mr-2" /> Retry Sync
          </Button>
          <Link to="/app/skills">
            <Button className="rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground">
              Back to Skills Hub
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const allLessons = lessons;
  const totalCompleted = allLessons.filter((l: Lesson) => l.completed === 1).length;
  const progressPercent = allLessons.length > 0 ? (totalCompleted / allLessons.length) * 100 : 0;

  const selectLesson = (lesson: any) => {
    setSelectedLesson(lesson);
    setUserNotes(lesson.custom_note || "");
    setWatchProgress(lesson.watchedDuration || 0);
    setIsWatching(false);
  };

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hrs > 0) return `${hrs}h ${mins}m`;
    return `${mins}m`;
  };

  const parseDurationToSeconds = (dur: string) => {
    if (!dur) return 0;
    const parts = dur.split(':').map(Number);
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    return parseInt(dur) || 0;
  };

  const totalSec = parseDurationToSeconds(selectedLesson?.duration);
  const currentProgressPercent = totalSec > 0 ? (watchedSec / totalSec) * 100 : watchProgress;

  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6 w-full max-w-full overflow-x-hidden">
      {/* Skill Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-border/50 bg-gradient-to-r from-card to-card/60 backdrop-blur p-4 sm:p-6 shadow-2xl"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-primary/15 via-accent/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-3 sm:space-y-4 max-w-4xl">
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            <Badge className="bg-gradient-to-r from-primary to-accent border-0 text-primary-foreground text-xs">{course?.skill}</Badge>
            <Badge variant="secondary" className="bg-background/80 text-xs">{course?.level}</Badge>
            <Badge variant="outline" className="flex items-center gap-1 bg-background/40 uppercase text-[9px] sm:text-[10px]">
              <Compass className="h-3 w-3 text-accent" />
              One Shot Full Course
            </Badge>
          </div>

          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text break-words">
            {course?.title}
          </h1>

          <p className="text-muted-foreground text-xs sm:text-sm lg:text-base leading-relaxed break-words">
            {course?.description}
          </p>

          {/* Progress Bar */}
          <div className="space-y-2 max-w-md pt-1 sm:pt-2">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-muted-foreground uppercase tracking-wider text-[10px] sm:text-xs">Overall Progress</span>
              <span className="text-primary font-extrabold text-[11px] sm:text-xs">{Math.round(currentProgressPercent)}% Complete</span>
            </div>
            <Progress value={currentProgressPercent} className="h-2 rounded-full" />
          </div>
        </div>
      </motion.div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-4 sm:gap-6 w-full">
        
        {/* Left Column: Secure Streaming IFrame Player */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6 min-w-0">
          
          <Card className="border-border/50 bg-card/60 backdrop-blur overflow-hidden rounded-2xl sm:rounded-3xl shadow-xl flex flex-col relative w-full">
            <div className="bg-gradient-to-r from-primary/20 via-accent/15 to-transparent px-3 sm:px-4 py-2 border-b border-border/30 flex flex-wrap items-center justify-between text-xs gap-1.5">
              <span className="font-semibold flex items-center gap-1.5 text-foreground/85 text-[11px] sm:text-xs">
                <ShieldCheck className="h-3.5 w-3.5 text-accent animate-pulse shrink-0" />
                University Grade Educational Stream
              </span>
              {selectedLesson && <span className="text-[9px] sm:text-[10px] text-muted-foreground font-mono">ID: {selectedLesson?.videoId}</span>}
            </div>

            {/* Saved Video Progress Resume Banner */}
            {showResumeBadge && watchedSec > 2 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="m-3 bg-primary/15 border border-primary/40 rounded-2xl px-3 sm:px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-md"
              >
                <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-primary">
                  <Play className="h-4 w-4 fill-current animate-pulse shrink-0" />
                  <span>
                    Resumed where you left off: {Math.floor(watchedSec / 60)}:{(watchedSec % 60).toString().padStart(2, '0')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      if (playerRef.current && typeof playerRef.current.seekTo === 'function') {
                        playerRef.current.seekTo(watchedSec, true);
                        playerRef.current.playVideo();
                      }
                      setShowResumeBadge(false);
                    }}
                    className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl text-xs font-bold px-3 py-1 cursor-pointer"
                  >
                    ▶ Resume Playback
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      if (playerRef.current && typeof playerRef.current.seekTo === 'function') {
                        playerRef.current.seekTo(0, true);
                        playerRef.current.playVideo();
                      }
                      setWatchedSec(0);
                      setShowResumeBadge(false);
                      if (selectedLesson) {
                        localStorage.removeItem(`video_timestamp_${selectedLesson.id}`);
                      }
                    }}
                    className="text-xs text-muted-foreground hover:text-foreground cursor-pointer px-2"
                  >
                    Start Over
                  </Button>
                </div>
              </motion.div>
            )}

            {/* YouTube Embed Rendering */}
            {selectedLesson?.videoId ? (
              <YouTubeCoursePlayer
                videoId={selectedLesson.videoId}
                title={selectedLesson?.title || course?.title || "Course Video"}
                startSeconds={selectedTimestamp !== null ? selectedTimestamp : watchedSec}
                autoplay={selectedTimestamp !== null}
                onPlayerReady={handleVideoPlayerReady}
                onPlayerStateChange={handleVideoPlayerStateChange}
                onPlayerInstance={(p) => {
                  playerRef.current = p;
                }}
              />
            ) : (
              <div className="video-aspect-box flex items-center justify-center">
                <div className="video-fill flex items-center justify-center text-gray-400 text-xs">
                  No video available for this lesson
                </div>
              </div>
            )}

            {/* Direct Study Link Notice */}
            {selectedLesson && (
              <div className="p-3 bg-primary/5 border-b border-border/30 flex items-start gap-2 text-[10px] text-muted-foreground break-words overflow-hidden">
                <ExternalLink className="h-3 w-3 shrink-0 mt-0.5" />
                <div className="break-words max-w-full">
                  <span className="font-bold">Pro Tip: </span>
                  For the best experience, you can also
                  <a 
                    href={`https://youtube.com/watch?v=${selectedLesson?.videoId}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary font-bold hover:underline mx-1 inline-block break-all"
                  >
                    watch this course directly on YouTube
                  </a>. All progress made here is automatically saved to your profile.
                </div>
              </div>
            )}

            {/* Metadata Card Info */}
            {selectedLesson && (
              <CardHeader className="pb-4 border-b border-border/30 p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-4 w-full">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg sm:text-xl font-bold leading-tight break-words">{selectedLesson.title}</CardTitle>
                    <CardDescription className="flex flex-wrap items-center gap-3 sm:gap-4 mt-2 text-xs">
                      <span className="font-semibold text-foreground/80 flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Duration: {selectedLesson.duration}
                      </span>
                      <span className="text-muted-foreground font-medium italic">
                        Tutorial by freeCodeCamp.org
                      </span>
                    </CardDescription>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                    <Button
                      variant="outline"
                      onClick={handleOpenQuiz}
                      className="rounded-xl text-xs font-bold cursor-pointer border-accent/40 bg-accent/10 text-accent hover:bg-accent/20 shadow-sm flex items-center gap-1.5 flex-1 sm:flex-none"
                    >
                      <HelpCircle className="h-4 w-4" />
                      Take Course Quiz
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => toggleBookmark(selectedLesson)}
                      className={`rounded-xl border-border/60 cursor-pointer shrink-0 ${
                        selectedLesson.bookmarked === 1 ? "bg-accent/20 text-accent border-accent animate-pulse" : "hover:bg-accent/10"
                      }`}
                    >
                      <Bookmark className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => triggerCompletion(selectedLesson)}
                      disabled={selectedLesson.completed === 1}
                      className={`rounded-xl text-xs font-bold cursor-pointer flex-1 sm:flex-none ${
                        selectedLesson.completed === 1 
                          ? "bg-green-500/20 text-green-500 border-green-500 hover:bg-green-500/20" 
                          : "border-green-500/30 text-green-500 hover:bg-green-500/10"
                      }`}
                    >
                      <CheckCircle className="h-4 w-4 mr-1.5" />
                      {selectedLesson.completed === 1 ? "Finished" : "Mark as Completed (+100 XP)"}
                    </Button>
                  </div>
                </div>
              </CardHeader>
            )}

            {/* Smart Notepad & Course Topics Panel */}
            {selectedLesson && (
              <CardContent className="pt-4 bg-background/30 space-y-4 border-t border-border/30 p-3 sm:p-6">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 border-b border-border/30 pb-3 w-full">
                  <Button
                    variant={activeNotesTab === "quizzes" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setActiveNotesTab("quizzes")}
                    className="rounded-xl text-[11px] sm:text-xs font-bold px-2.5 sm:px-3 py-1 cursor-pointer text-emerald-400 hover:text-emerald-300"
                  >
                    <HelpCircle className="h-3.5 w-3.5 mr-1" />
                    Session Quizzes ({courseQuizzes.length})
                  </Button>
                  <Button
                    variant={activeNotesTab === "topics" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setActiveNotesTab("topics")}
                    className="rounded-xl text-[11px] sm:text-xs font-bold px-2.5 sm:px-3 py-1 cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5 mr-1" />
                    Topics ({(Array.isArray(courseTopics) ? courseTopics : []).length})
                  </Button>
                  <Button
                    variant={activeNotesTab === "personal" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setActiveNotesTab("personal")}
                    className="rounded-xl text-[11px] sm:text-xs font-bold px-2.5 sm:px-3 py-1 cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5 mr-1" />
                    My Notes
                  </Button>
                  <Button
                    variant={activeNotesTab === "reference" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => {
                      if (!referenceNotes) loadSkillReferenceNotes();
                      else setActiveNotesTab("reference");
                    }}
                    className="rounded-xl text-[11px] sm:text-xs font-bold px-2.5 sm:px-3 py-1 cursor-pointer text-accent hover:text-accent"
                  >
                    <Sparkles className="h-3.5 w-3.5 mr-1" />
                    📚 Quick Reference
                  </Button>
                </div>

                {/* TAB 1: COURSE TOPICS BREAKDOWN WITH TIMESTAMP JUMP */}
                {activeNotesTab === "topics" && (
                  <div className="space-y-4">
                    {/* Search / Filter Box */}
                    <div className="relative">
                      <Input
                        placeholder="Search topics within this course..."
                        value={topicSearchQuery}
                        onChange={(e) => setTopicSearchQuery(e.target.value)}
                        className="bg-card/70 border-border/40 text-xs rounded-xl py-4 pl-9 text-foreground"
                      />
                      <Search className="h-3.5 w-3.5 absolute left-3 top-3 text-muted-foreground" />
                    </div>

                    {/* Topics List / Accordion */}
                    <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                      {(!Array.isArray(courseTopics) || courseTopics.length === 0) ? (
                        <div className="py-8 text-center text-xs text-muted-foreground space-y-2">
                          <BookOpen className="h-8 w-8 text-muted-foreground mx-auto" />
                          <p>Detailed topic notes for this course are being compiled.</p>
                        </div>
                      ) : (
                        courseTopics
                          .filter(t => t && (!topicSearchQuery || (t.title || "").toLowerCase().includes(topicSearchQuery.toLowerCase()) || (t.notes_content || "").toLowerCase().includes(topicSearchQuery.toLowerCase())))
                          .map((topic) => {
                            const isExpanded = expandedTopicId === topic.id;
                            const hasTimestamp = topic.video_timestamp_seconds !== null && topic.video_timestamp_seconds !== undefined;
                            const mins = hasTimestamp ? Math.floor(topic.video_timestamp_seconds / 60) : 0;
                            const secs = hasTimestamp ? topic.video_timestamp_seconds % 60 : 0;
                            const timeFormatted = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

                            return (
                              <div
                                key={topic.id}
                                className={`border rounded-2xl transition-all overflow-hidden ${
                                  isExpanded 
                                    ? "bg-card/85 border-primary/40 shadow-md" 
                                    : "bg-card/50 border-border/30 hover:border-border/70"
                                }`}
                              >
                                {/* Topic Header Bar */}
                                <div className="p-3.5 flex flex-wrap items-center justify-between gap-2">
                                  <button
                                    onClick={() => setExpandedTopicId(isExpanded ? null : topic.id)}
                                    className="flex-1 text-left flex items-center gap-2.5 cursor-pointer font-bold text-xs text-foreground"
                                  >
                                    <Badge variant="outline" className="text-[10px] shrink-0 font-mono">
                                      #{topic.order_index}
                                    </Badge>
                                    <span className="leading-snug">{topic.title}</span>
                                  </button>

                                  <div className="flex items-center gap-2">
                                    {hasTimestamp && (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleJumpToTimestamp(topic.video_timestamp_seconds)}
                                        className="rounded-xl text-[10px] font-bold border-primary/40 text-primary hover:bg-primary/10 cursor-pointer py-1 h-7"
                                      >
                                        <Play className="h-3 w-3 mr-1 fill-current" />
                                        Jump to {timeFormatted}
                                      </Button>
                                    )}

                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => setExpandedTopicId(isExpanded ? null : topic.id)}
                                      className="text-xs h-7 px-2 text-muted-foreground hover:text-foreground"
                                    >
                                      {isExpanded ? "Collapse" : "Read Notes"}
                                    </Button>
                                  </div>
                                </div>

                                {/* Expanded Notes Body */}
                                {isExpanded && (
                                  <div className="p-4 border-t border-border/30 bg-background/50 text-xs leading-relaxed space-y-3 font-sans whitespace-pre-wrap text-foreground">
                                    {topic.notes_content}
                                  </div>
                                )}
                              </div>
                            );
                          })
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 2: PERSONAL STUDY NOTES */}
                {activeNotesTab === "personal" && (
                  <div className="relative">
                    <Textarea
                      placeholder={`Capture key concepts, algorithms, and code snippets for ${course?.skill} here. Notes are saved securely.`}
                      value={userNotes}
                      onChange={(e) => setUserNotes(e.target.value)}
                      className="min-h-[140px] bg-card/65 rounded-xl border-border/40 focus:border-primary/40 focus:ring-0 text-sm py-3 text-foreground font-mono"
                    />
                    <Button
                      size="sm"
                      onClick={saveNotes}
                      disabled={isSavingNotes}
                      className="absolute bottom-3 right-3 rounded-lg bg-gradient-to-r from-primary to-accent text-primary-foreground font-semibold px-4 py-1 cursor-pointer flex items-center gap-1.5 shadow"
                    >
                      {isSavingNotes ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                      Save Notes
                    </Button>
                  </div>
                )}

                {/* TAB 0: COURSE SESSION QUIZZES (DB-Backed) */}
                {activeNotesTab === "quizzes" && (
                  <div className="space-y-4">
                    {/* Header Banner & Stats */}
                    <div className="p-4 bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-primary/10 border border-emerald-500/30 rounded-2xl space-y-3">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                        <div>
                          <h4 className="text-base font-extrabold text-emerald-400 flex items-center gap-2">
                            <span>⚡ 200+ Course Session Knowledge Checks</span>
                          </h4>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Curated 200+ database questions across all sessions. Score 70%+ per session to pass & earn XP!
                          </p>
                        </div>
                        <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shrink-0 font-bold">
                          MySQL Question Bank
                        </Badge>
                      </div>

                      {/* Summary Metrics Bar */}
                      {courseQuizzes.length > 0 && (
                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-emerald-500/20 text-center">
                          <div className="p-2 rounded-xl bg-background/50 border border-border/30">
                            <span className="text-[10px] text-muted-foreground block uppercase font-bold">Total Bank</span>
                            <span className="text-xs font-black text-emerald-400">
                              {courseQuizzes.reduce((acc, q) => acc + (q.question_count || 0), 0)} Questions
                            </span>
                          </div>
                          <div className="p-2 rounded-xl bg-background/50 border border-border/30">
                            <span className="text-[10px] text-muted-foreground block uppercase font-bold">Sessions</span>
                            <span className="text-xs font-black text-primary">
                              {courseQuizzes.length} Modules
                            </span>
                          </div>
                          <div className="p-2 rounded-xl bg-background/50 border border-border/30">
                            <span className="text-[10px] text-muted-foreground block uppercase font-bold">Passed</span>
                            <span className="text-xs font-black text-amber-400">
                              {courseQuizzes.filter(q => q.passed).length} / {courseQuizzes.length} Passed
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Quick Actions to Launch Hub */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Button
                          onClick={() => {
                            setActiveHubTab("modes");
                            setIsCourseHubOpen(true);
                          }}
                          className="flex-1 rounded-xl text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow cursor-pointer"
                        >
                          <Trophy className="h-3.5 w-3.5 mr-1.5" />
                          Complete Course Quiz ({totalCourseQuestions} Qs)
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setActiveHubTab("topics");
                            setIsCourseHubOpen(true);
                          }}
                          className="flex-1 rounded-xl text-xs font-bold border-accent/40 text-accent hover:bg-accent/10 cursor-pointer"
                        >
                          <Target className="h-3.5 w-3.5 mr-1.5" />
                          Topic-Wise Practice ({quizTopics.length} Topics)
                        </Button>
                      </div>
                    </div>

                    {/* Quizzes List */}
                    <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                      {courseQuizzes.length === 0 ? (
                        <div className="py-12 text-center text-xs text-muted-foreground space-y-2">
                          <Loader2 className="h-8 w-8 text-primary mx-auto animate-spin" />
                          <p>Loading 200+ course questions from MySQL database...</p>
                        </div>
                      ) : (
                        courseQuizzes.map((quiz) => (
                          <div
                            key={quiz.id}
                            className="p-4 rounded-2xl border border-border/40 bg-card/60 hover:bg-card/90 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow group"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="outline" className="text-[10px] border-primary/30 text-primary font-bold">
                                  {quiz.question_count || 20} Questions
                                </Badge>
                                <Badge variant="outline" className="text-[10px]">
                                  Pass Target: {quiz.pass_score || 70}%
                                </Badge>
                                {quiz.passed ? (
                                  <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 font-bold">
                                    ✓ Passed ({quiz.best_score}%)
                                  </Badge>
                                ) : quiz.best_score !== null && quiz.best_score !== undefined ? (
                                  <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 font-bold">
                                    Best: {quiz.best_score}%
                                  </Badge>
                                ) : (
                                  <Badge variant="secondary" className="text-[10px]">
                                    Not Attempted
                                  </Badge>
                                )}
                              </div>
                              <h5 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                                {quiz.session_title || quiz.title}
                              </h5>
                              <p className="text-[11px] text-muted-foreground line-clamp-1">{quiz.description}</p>
                            </div>

                            <Button
                              onClick={() => handleOpenSpecificQuiz(quiz.id)}
                              className="rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-white cursor-pointer shrink-0 shadow-sm"
                            >
                              Start Session Quiz ▶
                            </Button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 3: QUICK SKILL CHEAT SHEET & DOCS */}
                {activeNotesTab === "reference" && (
                  <div className="p-4 bg-card/80 border border-border/50 rounded-xl space-y-3 max-h-[350px] overflow-y-auto">
                    {loadingRefNotes ? (
                      <div className="py-8 text-center text-xs text-muted-foreground animate-pulse">
                        Loading official reference documentation & study notes...
                      </div>
                    ) : referenceNotes ? (
                      <div className="space-y-3">
                        <div className="flex justify-between items-center pb-2 border-b border-border/30">
                          <span className="text-xs font-bold text-accent uppercase">
                            Official {course?.skill} Reference Cheat Sheet & Documentation Links
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={copyRefNotesToPersonal}
                            className="text-[10px] rounded-lg h-7 cursor-pointer"
                          >
                            Copy to My Notes 📋
                          </Button>
                        </div>
                        <div className="text-xs text-foreground font-sans whitespace-pre-wrap leading-relaxed space-y-2">
                          {referenceNotes}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-6 text-xs text-muted-foreground">
                        Click "Load Official Study Notes" to view curated cheat sheets & official documentation links.
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        </div>

        {/* Right Column: AI Tutor & Recommendations */}
        <div className="space-y-6">
          
          {/* Simplified Playlist Sidebar (Just one entry) */}
          <Card className="border-border/50 bg-card/65 backdrop-blur-md p-4 shadow-lg rounded-3xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-sm flex items-center gap-1.5">
                <Tv className="h-4 w-4 text-primary" />
                Active Module
              </h4>
              <Badge variant="outline" className="text-[10px] border-primary/20 text-primary bg-primary/5 uppercase">
                Complete Lecture
              </Badge>
            </div>

            <div className="space-y-2">
              <div className="w-full text-left p-4 rounded-2xl border border-primary bg-gradient-to-r from-primary/10 to-accent/5 shadow shadow-primary/20">
                <div className="flex items-start gap-3">
                  <Play className="h-4 w-4 text-primary fill-primary mt-1 shrink-0" />
                  <div>
                    <h5 className="font-bold text-sm leading-snug">{selectedLesson?.title}</h5>
                    <p className="text-[10px] text-muted-foreground mt-1 uppercase font-bold tracking-tighter">
                      Full Duration: {selectedLesson?.duration}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Ask AI Tutor Box */}
          <Card className="border-border/50 bg-card/65 backdrop-blur-md flex flex-col h-[380px] sm:h-[440px] lg:h-[480px] shadow-lg rounded-2xl sm:rounded-3xl">
            <CardHeader className="border-b border-border/30 pb-3 flex flex-row items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-primary/10 text-primary shadow">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base font-bold flex items-center gap-1.5">
                    Ask AI Tutor
                    <Badge variant="outline" className="text-[8px] border-primary/20 bg-primary/5 text-primary">Live Context</Badge>
                  </CardTitle>
                  <CardDescription className="text-[10px] leading-tight mt-0.5">Pre-contextualized to active lesson</CardDescription>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const url = chatSessionId ? `/app/ai-tutor?sessionId=${chatSessionId}` : `/app/ai-tutor`;
                  navigate(url);
                }}
                className="h-7 px-2 text-[10px] gap-1 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg shrink-0 cursor-pointer"
                title="Continue in Main AI Mentor"
              >
                <ExternalLink className="h-3 w-3" />
                <span className="hidden sm:inline">Open in Tutor</span>
              </Button>
            </CardHeader>
            
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.map((msg, index) => (
                <div 
                  key={index} 
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`p-3 rounded-2xl max-w-[90%] text-xs leading-relaxed ${
                    msg.role === "user" 
                      ? "bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-tr-none shadow font-medium" 
                      : "bg-background/80 border border-border/50 text-foreground rounded-tl-none font-medium"
                  }`}>
                    {msg.role === "user" ? (
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    ) : (
                      <MarkdownRenderer content={msg.content} />
                    )}
                  </div>
                </div>
              ))}
              {isAiLoading && (
                <div className="flex justify-start">
                  <div className="p-3 rounded-2xl bg-background/85 border border-border/50 text-foreground rounded-tl-none flex items-center gap-2">
                    <Loader2 className="h-3.5 w-3.5 text-primary animate-spin" />
                    <span className="text-[10px] text-muted-foreground animate-pulse">Tutor is analyzing...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </CardContent>
            
            <div className="p-3 border-t border-border/30 bg-background/25 flex gap-2">
              <Input
                placeholder="Ask a question about this video..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendChatMessage()}
                className="bg-card/75 border-border/40 text-xs rounded-xl focus:border-primary/40 focus:ring-0 py-4 text-foreground animate-none"
              />
              <Button 
                onClick={sendChatMessage}
                size="icon"
                className="rounded-xl shrink-0 cursor-pointer bg-gradient-to-r from-primary to-accent text-primary-foreground"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </Card>


        </div>
      </div>

      {/* ── COURSE QUIZ HUB MODAL OVERLAY ────────────────────────────────────── */}
      <AnimatePresence>
        {isCourseHubOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-card border border-border/80 rounded-3xl p-6 sm:p-8 max-w-3xl w-full shadow-2xl space-y-6 relative overflow-hidden my-8"
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary via-accent to-purple-500" />
              
              {/* Header */}
              <div className="flex items-start justify-between border-b border-border/40 pb-5 gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="bg-primary/20 text-primary border-primary/30 uppercase text-[10px] font-bold">
                      {course?.skill || "Course"} Assessment Hub
                    </Badge>
                    <Badge variant="outline" className="text-[10px] font-bold border-emerald-500/40 text-emerald-400 bg-emerald-500/10">
                      ✓ {totalCourseQuestions}+ Questions in MySQL Bank
                    </Badge>
                    <Badge variant="outline" className="text-[10px] text-muted-foreground">
                      Centralized Quiz Engine
                    </Badge>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
                    {course?.title}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Practice across all topics, test in timed Exam Mode, or practice individual sessions. All scores save to your profile.
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsCourseHubOpen(false)}
                  className="rounded-full h-8 w-8 p-0 text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
                >
                  ✕
                </Button>
              </div>

              {/* Navigation Tabs */}
              <div className="flex flex-wrap items-center gap-2 border-b border-border/30 pb-3">
                <Button
                  variant={activeHubTab === "modes" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveHubTab("modes")}
                  className="rounded-xl text-xs font-bold cursor-pointer"
                >
                  <Trophy className="h-3.5 w-3.5 mr-1.5" /> Full Course Assessment
                </Button>
                <Button
                  variant={activeHubTab === "topics" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveHubTab("topics")}
                  className="rounded-xl text-xs font-bold cursor-pointer"
                >
                  <Target className="h-3.5 w-3.5 mr-1.5" /> Topic-Wise Practice ({quizTopics.length})
                </Button>
                <Button
                  variant={activeHubTab === "sessions" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveHubTab("sessions")}
                  className="rounded-xl text-xs font-bold cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5 mr-1.5" /> Session Quizzes ({courseQuizzes.length})
                </Button>

                <div className="ml-auto">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setIsCourseHubOpen(false);
                      navigate(`/app/quiz?course=${id}`);
                    }}
                    className="text-xs text-accent hover:text-accent/80 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    Open in Main Quiz Dashboard <ExternalLink className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              {/* Tab 1: Full Course Assessment */}
              {activeHubTab === "modes" && (
                <div className="space-y-6">
                  {/* Question Count Selection */}
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <Sliders className="h-3.5 w-3.5 text-primary" />
                      Select Number of Questions (Total Available: {totalCourseQuestions})
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {[10, 20, 30, 50, "all"].map((count) => {
                        const isSelected = selectedQuestionCount === count;
                        const label = count === "all" ? `All (${totalCourseQuestions})` : `${count} Qs`;
                        return (
                          <button
                            key={String(count)}
                            onClick={() => setSelectedQuestionCount(count as any)}
                            className={`p-3 rounded-2xl border text-xs font-bold transition-all text-center cursor-pointer ${
                              isSelected
                                ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20"
                                : "bg-card/60 border-border/40 hover:bg-background/80 hover:border-border text-foreground"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Mode Selection */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    {/* Practice Mode Card */}
                    <div
                      onClick={() => setSelectedQuizMode("practice")}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 relative ${
                        selectedQuizMode === "practice"
                          ? "bg-primary/10 border-primary ring-2 ring-primary/40 shadow-lg"
                          : "bg-card/40 border-border/40 hover:bg-card/70"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                            <Lightbulb className="h-4 w-4" />
                          </div>
                          <span className="font-bold text-sm text-foreground">Practice Mode</span>
                        </div>
                        <Badge variant="outline" className="text-[10px] text-emerald-400 border-emerald-500/30">
                          Self-Paced
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Instant answer feedback, local Ollama AI hints on demand, no timer pressure. Ideal for thorough learning.
                      </p>
                    </div>

                    {/* Exam Mode Card */}
                    <div
                      onClick={() => setSelectedQuizMode("exam")}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 relative ${
                        selectedQuizMode === "exam"
                          ? "bg-primary/10 border-primary ring-2 ring-primary/40 shadow-lg"
                          : "bg-card/40 border-border/40 hover:bg-card/70"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                            <Timer className="h-4 w-4" />
                          </div>
                          <span className="font-bold text-sm text-foreground">Exam Mode</span>
                        </div>
                        <Badge variant="outline" className="text-[10px] text-amber-400 border-amber-500/30">
                          Timed Assessment
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Countdown timer (1 min/Q), question navigation palette, review flags, and detailed score breakdown upon submission.
                      </p>
                    </div>
                  </div>

                  {/* Start Button */}
                  <div className="pt-2">
                    <Button
                      onClick={() => startFullCourseQuiz(selectedQuizMode, selectedQuestionCount)}
                      className="w-full py-6 rounded-2xl text-sm font-black bg-gradient-to-r from-primary via-accent to-purple-600 hover:opacity-90 text-primary-foreground shadow-xl cursor-pointer"
                    >
                      <Play className="h-4 w-4 mr-2 fill-current" />
                      Start Course Quiz ({selectedQuestionCount === "all" ? totalCourseQuestions : selectedQuestionCount} Questions) • {selectedQuizMode === "exam" ? "Timed Exam" : "Practice Mode"}
                    </Button>
                  </div>
                </div>
              )}

              {/* Tab 2: Topic-Wise Practice */}
              {activeHubTab === "topics" && (
                <div className="space-y-4">
                  <p className="text-xs text-muted-foreground">
                    Select any course topic to practice targeted questions from that specific domain.
                  </p>
                  <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                    {quizTopics.length === 0 ? (
                      <div className="py-8 text-center text-xs text-muted-foreground">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary mb-2" />
                        Loading topic question banks...
                      </div>
                    ) : (
                      quizTopics.map((top, idx) => (
                        <div
                          key={top.id || idx}
                          className="p-3.5 rounded-2xl border border-border/40 bg-card/60 hover:bg-card/90 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm group"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="text-[10px] font-mono">
                                #{top.order || idx + 1}
                              </Badge>
                              <span className="font-bold text-xs sm:text-sm text-foreground group-hover:text-primary transition-colors">
                                {top.name}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                              <span className="text-emerald-400 font-semibold">{top.question_count || 15} Questions</span>
                              <span>•</span>
                              <span>{top.beginner_count || 5} Beg</span>
                              <span>•</span>
                              <span>{top.intermediate_count || 5} Int</span>
                              <span>•</span>
                              <span>{top.advanced_count || 5} Adv</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              onClick={() => startTopicQuiz(top.topic_id || top.id, top.name, 15, "practice")}
                              className="rounded-xl text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
                            >
                              Practice (15 Qs) ▶
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Tab 3: Session Quizzes */}
              {activeHubTab === "sessions" && (
                <div className="space-y-4">
                  <p className="text-xs text-muted-foreground">
                    Individual module checkpoint quizzes attached to each lecture.
                  </p>
                  <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                    {courseQuizzes.length === 0 ? (
                      <div className="py-8 text-center text-xs text-muted-foreground">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary mb-2" />
                        Loading session quizzes...
                      </div>
                    ) : (
                      courseQuizzes.map((quiz) => (
                        <div
                          key={quiz.id}
                          className="p-3.5 rounded-2xl border border-border/40 bg-card/60 hover:bg-card/90 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm group"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant="outline" className="text-[10px] border-primary/30 text-primary font-bold">
                                {quiz.question_count || 20} Questions
                              </Badge>
                              {quiz.passed ? (
                                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[10px] font-bold">
                                  ✓ Passed ({quiz.best_score}%)
                                </Badge>
                              ) : quiz.best_score !== null && quiz.best_score !== undefined ? (
                                <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-[10px] font-bold">
                                  Best: {quiz.best_score}%
                                </Badge>
                              ) : null}
                            </div>
                            <h5 className="font-bold text-xs sm:text-sm text-foreground group-hover:text-primary transition-colors">
                              {quiz.session_title || quiz.title}
                            </h5>
                          </div>

                          <Button
                            size="sm"
                            onClick={() => handleOpenSpecificQuiz(quiz.id, "practice")}
                            className="rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-white cursor-pointer shrink-0"
                          >
                            Start Session Quiz ▶
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── CENTRALIZED QUIZ RUNNER & RESULTS OVERLAY ────────────────────────── */}
      <AnimatePresence>
        {isQuizOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-card border border-border/80 rounded-3xl p-6 sm:p-8 max-w-3xl w-full shadow-2xl space-y-6 relative overflow-hidden my-8"
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary via-accent to-purple-500" />
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-border/40 pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="bg-primary/20 text-primary border-primary/30 uppercase text-[10px] font-bold">
                      {quizData?.quiz?.session_title || course?.skill || "Quiz"}
                    </Badge>
                    <Badge variant="outline" className="text-[10px] font-bold">
                      {selectedQuizMode === "exam" ? "⏱️ Exam Mode" : "💡 Practice Mode"}
                    </Badge>
                    {quizData?.quiz?.pass_score && (
                      <Badge variant="outline" className="text-[10px]">
                        Pass Target: {quizData.quiz.pass_score}%
                      </Badge>
                    )}
                  </div>
                  <h3 className="text-lg sm:text-xl font-black text-foreground">
                    {quizData?.quiz?.title || `${course?.title} Quiz`}
                  </h3>
                </div>

                <div className="flex items-center gap-3">
                  {selectedQuizMode === "exam" && !quizResult && !loadingQuiz && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono font-bold text-xs">
                      <Timer className="h-3.5 w-3.5 animate-pulse" />
                      {formatTime(quizTimerRemaining)}
                    </div>
                  )}

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (!quizResult && Object.keys(userAnswers).length > 0) {
                        if (!confirm("Are you sure you want to exit? Your quiz progress will be lost.")) return;
                      }
                      setIsQuizOpen(false);
                      setQuizTimerActive(false);
                    }}
                    className="rounded-full h-8 w-8 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    ✕
                  </Button>
                </div>
              </div>

              {/* Loading State */}
              {loadingQuiz ? (
                <div className="py-16 text-center space-y-4">
                  <Loader2 className="h-10 w-10 text-primary animate-spin mx-auto" />
                  <p className="text-xs text-muted-foreground animate-pulse">
                    Retrieving questions from centralized MySQL question bank...
                  </p>
                </div>
              ) : quizResult ? (
                /* ── QUIZ RESULT SUMMARY ── */
                <div className="space-y-6">
                  <div className={`p-6 rounded-2xl border text-center space-y-3 ${
                    quizResult.passed 
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
                      : "bg-rose-500/10 border-rose-500/30 text-rose-400"
                  }`}>
                    <div className="text-4xl font-black">
                      {quizResult.passed ? "🏆 Assessment Passed!" : "💪 Keep Practicing!"}
                    </div>
                    <div className="text-2xl font-bold">
                      Score: {quizResult.correctCount ?? quizResult.score} / {quizResult.totalQuestions} ({quizResult.percentage}%)
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
                      <span className="px-3 py-1 rounded-full bg-background/50 border border-border/40 font-semibold text-foreground">
                        ⏱️ Time Taken: {formatTime(quizResult.timeTaken || 0)}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-background/50 border border-border/40 font-semibold text-amber-400">
                        ⚡ XP Earned: +{quizResult.pointsAwarded || 0} XP
                      </span>
                      <span className="px-3 py-1 rounded-full bg-background/50 border border-border/40 font-semibold text-emerald-400">
                        ✓ Correct: {quizResult.correctCount ?? quizResult.score}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-background/50 border border-border/40 font-semibold text-rose-400">
                        ✗ Incorrect: {quizResult.incorrectCount ?? (quizResult.totalQuestions - (quizResult.correctCount ?? quizResult.score))}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground max-w-md mx-auto pt-1">
                      {quizResult.passed 
                        ? `Congratulations! Score saved to SQL database and profile streak updated.`
                        : `Target pass mark is ${quizResult.passScore || 70}%. Review question explanations below and practice weak topics.`
                      }
                    </p>
                  </div>

                  {/* Topic-Wise Breakdown */}
                  {quizResult.topicPerformance && quizResult.topicPerformance.length > 0 && (
                    <div className="space-y-2 p-4 rounded-2xl bg-card/50 border border-border/40">
                      <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                        Topic Performance Breakdown
                      </h4>
                      <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                        {quizResult.topicPerformance.map((tp: any, idx: number) => (
                          <div key={idx} className="space-y-1">
                            <div className="flex justify-between text-xs font-medium">
                              <span className="text-foreground">{tp.topic}</span>
                              <span className={tp.percentage >= 70 ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>
                                {tp.correct}/{tp.total} ({tp.percentage}%)
                              </span>
                            </div>
                            <Progress value={tp.percentage} className="h-1.5" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Detailed Question Review */}
                  <div className="space-y-4 max-h-[280px] overflow-y-auto pr-1">
                    <h4 className="font-bold text-xs text-muted-foreground uppercase tracking-wider">
                      Detailed Answer Review ({quizResult.questionResults?.length || 0} Questions)
                    </h4>
                    {quizResult.questionResults?.map((res: any, idx: number) => {
                      const hasExplain = expandedAiExplains[res.questionId];
                      const isLoadingExp = loadingAiExplain[res.questionId];

                      return (
                        <div 
                          key={idx} 
                          className={`p-4 rounded-2xl border space-y-2 text-xs ${
                            res.isCorrect 
                              ? "bg-emerald-500/5 border-emerald-500/20" 
                              : "bg-rose-500/5 border-rose-500/20"
                          }`}
                        >
                          <div className="flex justify-between items-start gap-2 font-semibold">
                            <span className="text-foreground">Q{idx + 1}: {res.question}</span>
                            <Badge className={res.isCorrect ? "bg-emerald-500/20 text-emerald-400 font-bold" : "bg-rose-500/20 text-rose-400 font-bold"}>
                              {res.isCorrect ? "✓ Correct" : "✗ Incorrect"}
                            </Badge>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                            <div className={res.selectedOption === res.correctOption ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                              Your Answer: Option {res.selectedOption} {res.options?.[res.selectedOption] ? `(${res.options[res.selectedOption]})` : ""}
                            </div>
                            <div className="text-emerald-400 font-bold">
                              Correct: Option {res.correctOption} {res.options?.[res.correctOption] ? `(${res.options[res.correctOption]})` : ""}
                            </div>
                          </div>

                          {res.explanation && (
                            <p className="text-[11px] text-muted-foreground pt-1 border-t border-border/30">
                              💡 <span className="font-semibold text-foreground/90">Explanation:</span> {res.explanation}
                            </p>
                          )}

                          {/* Local Ollama AI Simpler Explanation */}
                          <div className="pt-2">
                            {hasExplain ? (
                              <div className="p-3 rounded-xl bg-accent/10 border border-accent/20 text-foreground text-[11px] leading-relaxed space-y-1">
                                <div className="font-bold text-accent flex items-center gap-1">
                                  <Sparkles className="h-3 w-3" /> AI Mentor Deep-Dive:
                                </div>
                                <p className="whitespace-pre-line">{hasExplain}</p>
                              </div>
                            ) : (
                              <Button
                                size="sm"
                                variant="ghost"
                                disabled={isLoadingExp}
                                onClick={() => handleRequestAiExplain(res)}
                                className="h-7 text-[10px] text-accent hover:bg-accent/10 rounded-lg font-bold cursor-pointer"
                              >
                                {isLoadingExp ? (
                                  <>
                                    <Loader2 className="h-3 w-3 animate-spin mr-1" />
                                    Synthesizing deeper explanation...
                                  </>
                                ) : (
                                  <>
                                    <Sparkles className="h-3 w-3 mr-1" />
                                    Explain why with AI
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <Button 
                      onClick={() => {
                        setQuizResult(null);
                        setCurrentQuestionIdx(0);
                        setUserAnswers({});
                        setMarkedForReview({});
                        setAiHint(null);
                        setQuizStartTime(Date.now());
                        if (selectedQuizMode === "exam") {
                          setQuizTimerRemaining(quizData.questions.length * 60);
                          setQuizTimerActive(true);
                        }
                      }} 
                      variant="outline"
                      className="flex-1 rounded-xl cursor-pointer"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" /> Retake Quiz
                    </Button>
                    <Button 
                      onClick={() => {
                        setIsQuizOpen(false);
                        setIsCourseHubOpen(true);
                      }} 
                      variant="outline"
                      className="flex-1 rounded-xl cursor-pointer"
                    >
                      <Target className="h-4 w-4 mr-2" /> Topic Practice Hub
                    </Button>
                    <Button 
                      onClick={() => setIsQuizOpen(false)} 
                      className="flex-1 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-bold cursor-pointer"
                    >
                      Done & Close
                    </Button>
                  </div>
                </div>
              ) : (
                /* ── QUIZ QUESTION RUNNER ── */
                <div className="space-y-5">
                  {quizData?.questions && quizData.questions.length > 0 ? (
                    (() => {
                      const totalQ = quizData.questions.length;
                      const q = quizData.questions[currentQuestionIdx];
                      const selectedOpt = userAnswers[q?.id];
                      const isFlagged = markedForReview[q?.id];

                      return (
                        <div className="space-y-5">
                          {/* Top Question Palette */}
                          {totalQ > 1 && (
                            <div className="space-y-1.5">
                              <div className="flex justify-between items-center text-[11px] text-muted-foreground font-semibold">
                                <span>Question Navigation Palette</span>
                                <span>
                                  Answered: {Object.keys(userAnswers).length} / {totalQ}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
                                {quizData.questions.map((ques: any, idx: number) => {
                                  const isCurrent = idx === currentQuestionIdx;
                                  const isAns = userAnswers[ques.id] !== undefined;
                                  const isRev = markedForReview[ques.id];

                                  return (
                                    <button
                                      key={ques.id || idx}
                                      onClick={() => {
                                        setCurrentQuestionIdx(idx);
                                        setAiHint(null);
                                      }}
                                      className={`h-7 min-w-7 px-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer shrink-0 border ${
                                        isCurrent
                                          ? "bg-primary text-primary-foreground border-primary ring-2 ring-primary/40"
                                          : isRev
                                          ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
                                          : isAns
                                          ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                                          : "bg-card/60 text-muted-foreground border-border/40 hover:bg-card/90"
                                      }`}
                                    >
                                      {idx + 1}
                                      {isRev && "🚩"}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Progress Header */}
                          <div className="space-y-2">
                            <div className="flex justify-between items-center text-xs font-bold text-muted-foreground">
                              <span>Question {currentQuestionIdx + 1} of {totalQ}</span>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-[10px]">
                                  {q.difficulty || "Medium"}
                                </Badge>
                                {q.topic && (
                                  <Badge variant="secondary" className="text-[10px]">
                                    {q.topic}
                                  </Badge>
                                )}
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setMarkedForReview(prev => ({ ...prev, [q.id]: !prev[q.id] }))}
                                  className={`h-7 px-2 text-[10px] rounded-lg cursor-pointer ${
                                    isFlagged ? "text-amber-400 bg-amber-500/10 font-bold" : "text-muted-foreground"
                                  }`}
                                >
                                  <Flag className={`h-3 w-3 mr-1 ${isFlagged ? "fill-current" : ""}`} />
                                  {isFlagged ? "Marked" : "Review"}
                                </Button>
                              </div>
                            </div>
                            <Progress value={((currentQuestionIdx + 1) / totalQ) * 100} className="h-1.5" />
                          </div>

                          {/* Question Prompt */}
                          <div className="p-4 sm:p-5 bg-background/60 border border-border/50 rounded-2xl">
                            <h4 className="text-sm sm:base font-bold text-foreground leading-relaxed whitespace-pre-wrap">
                              {q.question}
                            </h4>
                          </div>

                          {/* Options Grid */}
                          <div className="grid gap-2.5">
                            {["A", "B", "C", "D"].map((key) => {
                              const optionText = q[`option_${key.toLowerCase()}`];
                              if (!optionText) return null;
                              const isSelected = selectedOpt === key;

                              return (
                                <button
                                  key={key}
                                  onClick={() => handleSelectOption(q.id, key)}
                                  className={`w-full text-left p-3.5 sm:p-4 rounded-xl border text-xs font-medium transition-all flex items-center gap-3 cursor-pointer ${
                                    isSelected
                                      ? "bg-primary/20 border-primary text-primary font-bold shadow-md shadow-primary/10"
                                      : "bg-card/60 border-border/40 hover:bg-background/80 hover:border-border/80 text-foreground"
                                  }`}
                                >
                                  <span className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-extrabold shrink-0 ${
                                    isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                                  }`}>
                                    {key}
                                  </span>
                                  <span className="flex-1 leading-snug">{optionText}</span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Navigation Controls */}
                          <div className="flex justify-between items-center pt-3 border-t border-border/40">
                            <Button
                              variant="outline"
                              disabled={currentQuestionIdx === 0}
                              onClick={() => {
                                setCurrentQuestionIdx(prev => prev - 1);
                                setAiHint(null);
                              }}
                              className="rounded-xl text-xs cursor-pointer"
                            >
                              <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                            </Button>

                            <div className="flex items-center gap-2">
                              {currentQuestionIdx < totalQ - 1 ? (
                                <Button
                                  onClick={() => {
                                    setCurrentQuestionIdx(prev => prev + 1);
                                    setAiHint(null);
                                  }}
                                  className="rounded-xl text-xs bg-primary text-primary-foreground font-bold px-6 cursor-pointer"
                                >
                                  Next <ChevronRight className="h-4 w-4 ml-1" />
                                </Button>
                              ) : null}

                              {/* In exam mode, submit is always allowed; in practice mode, allowed at end or when questions answered */}
                              {(selectedQuizMode === "exam" || currentQuestionIdx === totalQ - 1) && (
                                <Button
                                  disabled={submittingQuiz || Object.keys(userAnswers).length === 0}
                                  onClick={handleSubmitQuiz}
                                  className="rounded-xl text-xs bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black px-6 shadow-lg shadow-emerald-500/20 cursor-pointer"
                                >
                                  {submittingQuiz ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                  Submit Quiz & Evaluate
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="py-8 text-center text-muted-foreground text-xs">
                      No questions found for this quiz.
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Exporting wrapped in ErrorBoundary to prevent React runtime crashes
export function CourseDetails() {
  return (
    <ErrorBoundary>
      <CourseDetailsContent />
    </ErrorBoundary>
  );
}
