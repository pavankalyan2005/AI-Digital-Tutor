import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, Trophy, Sparkles, CheckCircle, HelpCircle, RefreshCw, 
  Award, Clock, ChevronRight, Zap, Target, Star, Loader2, ArrowRight,
  Brain, BarChart3, Search, Lightbulb, Play, AlertCircle, ShieldAlert,
  Sliders, Shuffle, FileText, CheckSquare, Eye, Flag, Trash2, Plus, Download, ChevronLeft
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { Input } from "../components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { api } from "../utils/api";
import { useSessionTracker } from "../hooks/useSessionTracker";
import { toast } from "sonner";
import { Link, useSearchParams } from "react-router";

export function SmartQuizDashboard() {
  useSessionTracker("quiz");

  const [searchParams] = useSearchParams();
  const courseParam = searchParams.get("course") || searchParams.get("courseId");

  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Active Quiz Execution State
  const [activeQuiz, setActiveQuiz] = useState<any>(null);
  const [activeQuestions, setActiveQuestions] = useState<any[]>([]);
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string | number, string>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<string | number, boolean>>({});
  const [quizResult, setQuizResult] = useState<any>(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  // Exam / Practice Mode Settings
  const [quizMode, setQuizMode] = useState<"practice" | "exam">("practice");
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [timerActive, setTimerActive] = useState<boolean>(false);
  const [startTime, setStartTime] = useState<number>(0);

  // Course Hub & Topic Selection Modal
  const [selectedCourseHub, setSelectedCourseHub] = useState<any>(null);
  const [courseTopics, setCourseTopics] = useState<any[]>([]);
  const [loadingHub, setLoadingHub] = useState(false);
  const [hubTab, setHubTab] = useState<"topics" | "modes" | "custom">("topics");

  // Custom Quiz Configuration
  const [customTopicId, setCustomTopicId] = useState<string>("all");
  const [customDifficulty, setCustomDifficulty] = useState<string>("all");
  const [customLimit, setCustomLimit] = useState<number>(10);
  const [customMode, setCustomMode] = useState<"practice" | "exam">("practice");

  // AI Hint & Explanation States (Local Ollama llama3.2:3b)
  const [aiHint, setAiHint] = useState<string | null>(null);
  const [loadingAiHint, setLoadingAiHint] = useState(false);
  const [expandedAiExplains, setExpandedAiExplains] = useState<Record<string | number, string>>({});
  const [loadingAiExplain, setLoadingAiExplain] = useState<Record<string | number, boolean>>({});

  // Admin Question Bank View
  const [adminSummary, setAdminSummary] = useState<any>(null);
  const [adminQuestions, setAdminQuestions] = useState<any[]>([]);
  const [adminCourseFilter, setAdminCourseFilter] = useState("all");
  const [adminSearch, setAdminSearch] = useState("");
  const [loadingAdmin, setLoadingAdmin] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newQuestionForm, setNewQuestionForm] = useState({
    course_id: "python-full",
    topic: "Fundamentals",
    question: "",
    option_a: "",
    option_b: "",
    option_c: "",
    option_d: "",
    correct_option: "A",
    explanation: "",
    difficulty: "Medium"
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Timer countdown hook for Exam Mode
  useEffect(() => {
    let interval: any = null;
    if (timerActive && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setTimerActive(false);
            toast.warning("⏰ Time is up! Submitting your exam...");
            handleAutoSubmitOnTimeUp();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive, timeRemaining]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [allQuizzes, historyData] = await Promise.all([
        api.quizzes.getAll().catch(() => []),
        api.quizzes.getHistory().catch(() => [])
      ]);
      setQuizzes(allQuizzes);
      setHistory(historyData);

      if (courseParam) {
        const found = allQuizzes.find((q: any) => q.id === courseParam || q.course_id === courseParam);
        openCourseHub(courseParam, found?.title);
      }
    } catch (err) {
      toast.error("Failed to load quizzes dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  // Open Course Hub (Loads structured topic hierarchy)
  const openCourseHub = async (courseId: string, courseTitle?: string) => {
    setLoadingHub(true);
    try {
      const [topicsRes, sessionsRes] = await Promise.all([
        api.quizzes.getTopics(courseId).catch(() => ({ topics: [] })),
        api.quizzes.getByCourse(courseId).catch(() => [])
      ]);

      const courseMeta = quizzes.find((q) => q.id === courseId || q.course_id === courseId);

      setSelectedCourseHub({
        courseId,
        courseTitle: courseTitle || courseMeta?.title || courseId,
        skill: courseMeta?.skill || "Technical",
        category: courseMeta?.category || "General",
        totalQuestions: courseMeta?.total_questions || 210,
        topics: topicsRes.topics || [],
        sessions: Array.isArray(sessionsRes) ? sessionsRes : []
      });
      setCourseTopics(topicsRes.topics || []);
      setHubTab("topics");
    } catch (err: any) {
      toast.error(err.message || "Failed to load course details.");
    } finally {
      setLoadingHub(false);
    }
  };

  // Launch a Topic-Wise Practice Quiz
  const startTopicPractice = async (topicId: string, topicName: string, count = 10) => {
    if (!selectedCourseHub) return;
    try {
      toast.info(`Loading ${count} questions for: ${topicName}...`);
      const res = await api.quizzes.getQuizBank(selectedCourseHub.courseId, {
        topic_id: topicId,
        limit: count,
        mode: "practice"
      });

      if (!res.questions || res.questions.length === 0) {
        toast.error("No questions found for this topic.");
        return;
      }

      initActiveQuiz({
        id: `topic-${topicId}`,
        course_id: selectedCourseHub.courseId,
        title: `${selectedCourseHub.courseTitle} — ${topicName}`,
        description: `Topic Practice Mode testing core concepts of ${topicName}.`,
        pass_score: 70,
        points: 50,
        skill: selectedCourseHub.skill,
        mode: "practice"
      }, res.questions, "practice", 0);

      setSelectedCourseHub(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to load topic practice.");
    }
  };

  // Launch a Comprehensive Full-Course Quiz
  const startFullCourseQuiz = async (mode: "practice" | "exam", count = 20) => {
    if (!selectedCourseHub) return;
    try {
      toast.info(`Preparing ${count} questions across all topics for ${selectedCourseHub.courseTitle}...`);
      const res = await api.quizzes.getQuizBank(selectedCourseHub.courseId, {
        limit: count,
        mode
      });

      if (!res.questions || res.questions.length === 0) {
        toast.error("Failed to load questions for this course.");
        return;
      }

      const allocatedTimeSeconds = count * 60; // 1 min per question for exam
      initActiveQuiz({
        id: `full-${selectedCourseHub.courseId}`,
        course_id: selectedCourseHub.courseId,
        title: `${selectedCourseHub.courseTitle} — Full Course Assessment`,
        description: `Comprehensive evaluation across all topics in ${selectedCourseHub.courseTitle}.`,
        pass_score: 70,
        points: 150,
        skill: selectedCourseHub.skill,
        mode
      }, res.questions, mode, allocatedTimeSeconds);

      setSelectedCourseHub(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to start full course quiz.");
    }
  };

  // Launch a Custom Quiz
  const startCustomQuiz = async () => {
    if (!selectedCourseHub) return;
    try {
      toast.info("Generating your custom quiz bank...");
      const res = await api.quizzes.getQuizBank(selectedCourseHub.courseId, {
        topic_id: customTopicId !== "all" ? customTopicId : undefined,
        difficulty: customDifficulty !== "all" ? customDifficulty : undefined,
        limit: customLimit,
        mode: customMode
      });

      if (!res.questions || res.questions.length === 0) {
        toast.error("No questions matched your custom filters.");
        return;
      }

      const allocatedTimeSeconds = customMode === "exam" ? customLimit * 60 : 0;
      initActiveQuiz({
        id: `custom-${selectedCourseHub.courseId}`,
        course_id: selectedCourseHub.courseId,
        title: `${selectedCourseHub.courseTitle} — Custom ${customDifficulty !== "all" ? customDifficulty : "Mix"} Quiz`,
        description: `Customized quiz with ${customLimit} questions in ${customMode.toUpperCase()} mode.`,
        pass_score: 70,
        points: customLimit * 5,
        skill: selectedCourseHub.skill,
        mode: customMode
      }, res.questions, customMode, allocatedTimeSeconds);

      setSelectedCourseHub(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to launch custom quiz.");
    }
  };

  // Start Specific Session Quiz from database
  const startSpecificQuiz = async (quizId: number) => {
    try {
      toast.info("Loading session quiz questions...");
      const data = await api.quizzes.getById(quizId, "practice");
      initActiveQuiz(data.quiz, data.questions || [], "practice", 0);
      setSelectedCourseHub(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to load session quiz.");
    }
  };

  // Helper to initialize active quiz session
  const initActiveQuiz = (quizMeta: any, questions: any[], mode: "practice" | "exam", durationSeconds: number) => {
    setActiveQuiz(quizMeta);
    setActiveQuestions(questions);
    setCurrentQIdx(0);
    setUserAnswers({});
    setMarkedForReview({});
    setQuizResult(null);
    setQuizMode(mode);
    setAiHint(null);
    setStartTime(Date.now());

    if (mode === "exam" && durationSeconds > 0) {
      setTimeRemaining(durationSeconds);
      setTimerActive(true);
      toast.success(`Exam Mode Started! Timer: ${Math.round(durationSeconds / 60)} minutes.`);
    } else {
      setTimeRemaining(0);
      setTimerActive(false);
    }
  };

  const handleSelectOption = (questionId: string | number, optionKey: string) => {
    setUserAnswers((prev) => ({ ...prev, [questionId]: optionKey }));
    setAiHint(null); // Clear hint on answer change
  };

  const toggleMarkForReview = (questionId: string | number) => {
    setMarkedForReview((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  // Request AI Hint (via local Ollama llama3.2:3b)
  const handleRequestAiHint = async () => {
    const q = activeQuestions[currentQIdx];
    if (!q) return;

    if (q.hint && !q.hint.includes("Review")) {
      setAiHint(q.hint);
      return;
    }

    setLoadingAiHint(true);
    try {
      const res = await api.quizzes.getAiHint({
        question: q.question,
        topic: q.topic || activeQuiz?.title,
        options: q.options || { A: q.option_a, B: q.option_b, C: q.option_c, D: q.option_d }
      });
      setAiHint(res.hint);
    } catch {
      setAiHint("Think carefully about how standard language and system rules evaluate this condition.");
    } finally {
      setLoadingAiHint(false);
    }
  };

  // Request AI Simplified Explanation in results view
  const handleRequestAiExplain = async (qResult: any) => {
    const qId = qResult.questionId;
    setLoadingAiExplain((prev) => ({ ...prev, [qId]: true }));
    try {
      const res = await api.quizzes.getAiExplain({
        question: qResult.question,
        selectedOption: qResult.selectedOption,
        correctOption: qResult.correctOption,
        explanation: qResult.explanation
      });
      setExpandedAiExplains((prev) => ({ ...prev, [qId]: res.explanation }));
    } catch {
      toast.error("Unable to generate AI explanation at this time.");
    } finally {
      setLoadingAiExplain((prev) => ({ ...prev, [qId]: false }));
    }
  };

  // Auto-submit when time expires in exam mode
  const handleAutoSubmitOnTimeUp = () => {
    handleSubmitQuiz();
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz) return;
    setSubmittingQuiz(true);
    setTimerActive(false);

    const timeSpentSeconds = Math.round((Date.now() - startTime) / 1000);

    // If AI generated local quiz without DB quizId
    if (activeQuiz.id === "ai-generated") {
      let correctCount = 0;
      const questionResults = activeQuestions.map((q) => {
        const selected = userAnswers[q.id];
        const isCorrect = selected === q.correct_option;
        if (isCorrect) correctCount++;
        return {
          questionId: q.id,
          question: q.question,
          selectedOption: selected || "Not Answered",
          correctOption: q.correct_option,
          isCorrect,
          explanation: q.explanation,
          topic: q.topic || "AI General",
          difficulty: q.difficulty || "Medium",
          options: {
            A: q.option_a,
            B: q.option_b,
            C: q.option_c,
            D: q.option_d
          }
        };
      });

      const total = activeQuestions.length;
      const pct = Math.round((correctCount / total) * 100);
      const passed = pct >= 70;
      const pts = passed ? 100 : Math.round((pct / 100) * 50);

      setQuizResult({
        score: correctCount,
        totalQuestions: total,
        correctAnswers: correctCount,
        incorrectAnswers: total - correctCount,
        unanswered: total - Object.keys(userAnswers).length,
        percentage: pct,
        passed,
        passScore: 70,
        pointsAwarded: pts,
        timeTaken: timeSpentSeconds,
        topicPerformance: [{ topic: "AI Custom Topic", total, correct: correctCount, percentage: pct }],
        difficultyPerformance: [{ difficulty: "Mixed", total, correct: correctCount, percentage: pct }],
        recommendedTopics: passed ? [] : [{ topic: "AI Custom Topic", message: "Review generated fundamentals." }],
        questionResults
      });
      setSubmittingQuiz(false);
      return;
    }

    try {
      const questionIds = activeQuestions.map((q) => q.id);
      let res: any;

      if (typeof activeQuiz.id === "number") {
        res = await api.quizzes.submit(activeQuiz.id, userAnswers as any, activeQuiz.course_id, timeSpentSeconds);
      } else {
        res = await api.quizzes.submitPractice({
          answers: userAnswers as any,
          courseId: activeQuiz.course_id,
          timeTaken: timeSpentSeconds,
          questionIds
        });
      }

      setQuizResult(res);
      loadDashboardData(); // Refresh scores & history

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

  // Admin Management Functions
  const loadAdminSummary = async () => {
    setLoadingAdmin(true);
    try {
      const summary = await api.quizzes.getAdminSummary();
      setAdminSummary(summary);
      loadAdminQuestions();
    } catch (err: any) {
      toast.error("Failed to load admin summary.");
    } finally {
      setLoadingAdmin(false);
    }
  };

  const loadAdminQuestions = async () => {
    try {
      const data = await api.quizzes.getAdminQuestions({
        courseId: adminCourseFilter !== "all" ? adminCourseFilter : undefined,
        search: adminSearch || undefined,
        limit: 50
      });
      setAdminQuestions(data.questions || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAdminQuestion = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this question?")) return;
    try {
      await api.quizzes.deleteAdminQuestion(id);
      toast.success("Question deleted successfully.");
      setAdminQuestions((prev) => prev.filter((q) => q.id !== id));
    } catch (err: any) {
      toast.error(err.message || "Failed to delete question.");
    }
  };

  const handleCreateAdminQuestion = async () => {
    try {
      await api.quizzes.createAdminQuestion(newQuestionForm);
      toast.success("Question created successfully!");
      setShowAddModal(false);
      loadAdminQuestions();
    } catch (err: any) {
      toast.error(err.message || "Failed to create question.");
    }
  };

  const safeQuizzes = Array.isArray(quizzes) ? quizzes : [];
  const safeHistory = Array.isArray(history) ? history : [];
  const categories = ["All", ...Array.from(new Set(safeQuizzes.map((q) => q?.category).filter(Boolean)))];

  const filteredQuizzes = safeQuizzes.filter((q) => {
    if (!q) return false;
    const matchesCat = activeCategory === "All" || q.category === activeCategory;
    const titleStr = String(q.title || "").toLowerCase();
    const skillStr = String(q.skill || "").toLowerCase();
    const courseTitleStr = String(q.course_title || "").toLowerCase();
    const search = searchQuery.toLowerCase();
    const matchesSearch = !search || titleStr.includes(search) || skillStr.includes(search) || courseTitleStr.includes(search);
    return matchesCat && matchesSearch;
  });

  const totalAttempts = safeHistory.length;
  const avgScore = totalAttempts > 0 
    ? Math.round(safeHistory.reduce((sum, h) => sum + (h?.percentage || 0), 0) / totalAttempts) 
    : 0;
  const totalXpEarned = safeHistory.reduce((sum, h) => sum + (h?.points_awarded || 0), 0);

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="p-3 sm:p-5 lg:p-6 max-w-7xl mx-auto space-y-5 sm:space-y-8">
      {/* ── HEADER BANNER ────────────────────────────────────────────────────── */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-border/50 bg-gradient-to-r from-card via-card/70 to-background backdrop-blur-xl p-5 sm:p-6 lg:p-8 shadow-2xl"
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-primary/20 via-accent/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5 lg:gap-6">
          <div className="space-y-2.5 sm:space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-gradient-to-r from-primary to-accent border-0 text-primary-foreground font-bold px-3 py-1">
                Smart Quiz Hub 🎯
              </Badge>
              <Badge variant="outline" className="text-xs font-semibold">
                52 Courses • 11,000+ Questions
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-foreground tracking-tight leading-tight">
              Topic-Wise Course Quizzes & Adaptive Assessments
            </h1>
            <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
              Master course concepts with structured topic hierarchies, exam mode with timers, randomized practice, and local AI assistance!
            </p>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full lg:w-auto shrink-0">
            <div className="p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border border-border/40 bg-background/50 backdrop-blur text-center space-y-1">
              <div className="text-[10px] sm:text-xs text-muted-foreground font-bold uppercase tracking-wider flex items-center justify-center gap-1">
                <Target className="h-3.5 w-3.5 text-primary shrink-0" /> <span className="truncate">Attempted</span>
              </div>
              <div className="text-lg sm:text-2xl font-black text-foreground">{totalAttempts}</div>
            </div>

            <div className="p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border border-border/40 bg-background/50 backdrop-blur text-center space-y-1">
              <div className="text-[10px] sm:text-xs text-muted-foreground font-bold uppercase tracking-wider flex items-center justify-center gap-1">
                <Trophy className="h-3.5 w-3.5 text-accent shrink-0" /> <span className="truncate">Avg Score</span>
              </div>
              <div className="text-lg sm:text-2xl font-black text-accent">{avgScore}%</div>
            </div>

            <div className="p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border border-border/40 bg-background/50 backdrop-blur text-center space-y-1">
              <div className="text-[10px] sm:text-xs text-muted-foreground font-bold uppercase tracking-wider flex items-center justify-center gap-1">
                <Zap className="h-3.5 w-3.5 text-amber-400 shrink-0" /> <span className="truncate">Total XP</span>
              </div>
              <div className="text-lg sm:text-2xl font-black text-amber-400">+{totalXpEarned}</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── COURSE HUB & TOPIC SELECTOR MODAL ────────────────────────────────── */}
      <AnimatePresence>
        {selectedCourseHub && (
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
              className="bg-card border border-border/80 rounded-3xl p-6 lg:p-8 max-w-4xl w-full shadow-2xl space-y-6 relative overflow-hidden my-8 max-h-[90vh] flex flex-col"
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary via-accent to-emerald-500" />

              {/* Modal Header */}
              <div className="flex items-start justify-between border-b border-border/40 pb-4 shrink-0">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-primary/20 text-primary border-primary/30 uppercase text-[10px] font-bold">
                      {selectedCourseHub.skill}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      {selectedCourseHub.totalQuestions}+ Validated Questions
                    </Badge>
                  </div>
                  <h3 className="text-2xl font-black text-foreground">
                    {selectedCourseHub.courseTitle}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Choose a learning path: topic practice, comprehensive exam, or custom quiz!
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedCourseHub(null)}
                  className="rounded-full h-8 w-8 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  ✕
                </Button>
              </div>

              {/* Hub Tabs */}
              <div className="flex gap-2 border-b border-border/30 pb-3 shrink-0">
                <Button
                  variant={hubTab === "topics" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setHubTab("topics")}
                  className="rounded-xl text-xs font-bold cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5 mr-1.5" /> Topic-Wise Practice ({courseTopics.length})
                </Button>
                <Button
                  variant={hubTab === "modes" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setHubTab("modes")}
                  className="rounded-xl text-xs font-bold cursor-pointer"
                >
                  <Sliders className="h-3.5 w-3.5 mr-1.5" /> Full Course & Exam Modes
                </Button>
                <Button
                  variant={hubTab === "custom" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setHubTab("custom")}
                  className="rounded-xl text-xs font-bold cursor-pointer"
                >
                  <Shuffle className="h-3.5 w-3.5 mr-1.5" /> Custom Quiz Builder
                </Button>
              </div>

              {/* Hub Content Area */}
              <div className="overflow-y-auto flex-1 pr-1 space-y-4">
                {/* 1. TOPICS TAB */}
                {hubTab === "topics" && (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {courseTopics.map((topic: any) => (
                      <div
                        key={topic.id}
                        className="p-4 rounded-2xl border border-border/50 bg-background/50 hover:bg-card hover:border-primary/40 transition-all flex flex-col justify-between space-y-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                            <span className="text-primary font-bold">Topic {topic.order}</span>
                            <span>{topic.question_count || 20} Questions</span>
                          </div>
                          <h5 className="font-bold text-sm text-foreground leading-snug">{topic.name}</h5>
                          <div className="flex gap-1.5 pt-1 text-[10px]">
                            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-0">
                              Easy: {topic.beginner_count || 6}
                            </Badge>
                            <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-0">
                              Med: {topic.intermediate_count || 8}
                            </Badge>
                            <Badge variant="outline" className="bg-rose-500/10 text-rose-500 border-0">
                              Hard: {topic.advanced_count || 4}
                            </Badge>
                          </div>
                        </div>

                        <div className="flex gap-2 pt-1">
                          <Button
                            size="sm"
                            onClick={() => startTopicPractice(topic.id, topic.name, 10)}
                            className="flex-1 rounded-xl text-xs font-bold bg-primary text-primary-foreground cursor-pointer"
                          >
                            Practice 10 Qs ▶
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => startTopicPractice(topic.id, topic.name, 20)}
                            className="rounded-xl text-xs font-bold cursor-pointer"
                          >
                            All 20+
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 2. FULL COURSE & EXAM MODES TAB */}
                {hubTab === "modes" && (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {/* Exam Mode Card */}
                    <Card className="p-5 border-amber-500/30 bg-amber-500/5 rounded-2xl space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-xl bg-amber-500/20 text-amber-500">
                          <Clock className="h-6 w-6" />
                        </div>
                        <div>
                          <h4 className="font-bold text-base text-foreground">Timed Exam Mode</h4>
                          <p className="text-xs text-muted-foreground">20 questions, 20 minute timer, answers revealed after submit.</p>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <div>✓ Answers hidden during test</div>
                        <div>✓ Mark questions for review</div>
                        <div>✓ Strict time limit countdown</div>
                      </div>
                      <Button
                        onClick={() => startFullCourseQuiz("exam", 20)}
                        className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold cursor-pointer"
                      >
                        Start 20-Min Timed Exam ⏳
                      </Button>
                    </Card>

                    {/* Full Practice Mode Card */}
                    <Card className="p-5 border-emerald-500/30 bg-emerald-500/5 rounded-2xl space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-500">
                          <Brain className="h-6 w-6" />
                        </div>
                        <div>
                          <h4 className="font-bold text-base text-foreground">Full Course Practice</h4>
                          <p className="text-xs text-muted-foreground">Practice across all topics with instant explanations.</p>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <div>✓ Explanations after each question</div>
                        <div>✓ Self-paced question practice</div>
                        <div>✓ No time pressure</div>
                      </div>
                      <Button
                        onClick={() => startFullCourseQuiz("practice", 20)}
                        className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold cursor-pointer"
                      >
                        Start Practice Session ▶
                      </Button>
                    </Card>
                  </div>
                )}

                {/* 3. CUSTOM QUIZ BUILDER TAB */}
                {hubTab === "custom" && (
                  <Card className="p-6 border-border/50 bg-background/50 rounded-2xl space-y-4">
                    <h4 className="font-bold text-base text-foreground flex items-center gap-2">
                      <Sliders className="h-4 w-4 text-primary" /> Customize Your Quiz Parameters
                    </h4>

                    <div className="grid sm:grid-cols-2 gap-4">
                      {/* Topic Filter */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground">Target Topic</label>
                        <select
                          value={customTopicId}
                          onChange={(e) => setCustomTopicId(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-border/50 bg-card text-xs text-foreground"
                        >
                          <option value="all">All Topics (Comprehensive Mix)</option>
                          {courseTopics.map((t: any) => (
                            <option key={t.id} value={t.id}>
                              Topic {t.order}: {t.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Difficulty */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground">Difficulty Level</label>
                        <select
                          value={customDifficulty}
                          onChange={(e) => setCustomDifficulty(e.target.value)}
                          className="w-full p-2.5 rounded-xl border border-border/50 bg-card text-xs text-foreground"
                        >
                          <option value="all">All Difficulties (Balanced Mix)</option>
                          <option value="Beginner">Beginner / Easy</option>
                          <option value="Intermediate">Intermediate / Medium</option>
                          <option value="Advanced">Advanced / Hard</option>
                        </select>
                      </div>

                      {/* Number of Questions */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground">Question Count</label>
                        <div className="flex gap-2">
                          {[5, 10, 20, 30, 50].map((cnt) => (
                            <Button
                              key={cnt}
                              variant={customLimit === cnt ? "default" : "outline"}
                              size="sm"
                              onClick={() => setCustomLimit(cnt)}
                              className="flex-1 rounded-xl text-xs font-bold cursor-pointer"
                            >
                              {cnt}
                            </Button>
                          ))}
                        </div>
                      </div>

                      {/* Mode Choice */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground">Session Mode</label>
                        <div className="flex gap-2">
                          <Button
                            variant={customMode === "practice" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCustomMode("practice")}
                            className="flex-1 rounded-xl text-xs font-bold cursor-pointer"
                          >
                            Practice Mode
                          </Button>
                          <Button
                            variant={customMode === "exam" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCustomMode("exam")}
                            className="flex-1 rounded-xl text-xs font-bold cursor-pointer"
                          >
                            Timed Exam Mode
                          </Button>
                        </div>
                      </div>
                    </div>

                    <Button
                      onClick={startCustomQuiz}
                      className="w-full mt-2 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-bold cursor-pointer py-5"
                    >
                      Launch Custom Quiz ({customLimit} Questions) 🚀
                    </Button>
                  </Card>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── ACTIVE QUIZ MODAL / RUNNER VIEW ────────────────────────────────────── */}
      <AnimatePresence>
        {activeQuiz && (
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
              className="bg-card border border-border/80 rounded-3xl p-6 lg:p-8 max-w-3xl w-full shadow-2xl space-y-6 relative overflow-hidden my-8"
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary via-accent to-amber-500" />

              {/* Modal Header & Timer */}
              <div className="flex items-center justify-between border-b border-border/40 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-primary/20 text-primary border-primary/30 uppercase text-[10px] font-bold">
                      {activeQuiz.skill || "Quiz Mode"}
                    </Badge>
                    <Badge variant={quizMode === "exam" ? "destructive" : "outline"} className="text-[10px] uppercase font-bold">
                      {quizMode === "exam" ? "Exam Mode" : "Practice Mode"}
                    </Badge>
                    {timerActive && (
                      <Badge className="bg-amber-500 text-white font-mono font-bold text-xs animate-pulse">
                        <Clock className="h-3.5 w-3.5 mr-1" /> {formatTime(timeRemaining)}
                      </Badge>
                    )}
                  </div>
                  <h3 className="text-xl lg:text-2xl font-black text-foreground">
                    {activeQuiz.title}
                  </h3>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (window.confirm("Exit this quiz attempt? Unsaved progress will be lost.")) {
                      setActiveQuiz(null);
                      setTimerActive(false);
                    }
                  }}
                  className="rounded-full h-8 w-8 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  ✕
                </Button>
              </div>

              {/* Quiz Results Screen */}
              {quizResult ? (
                <div className="space-y-6">
                  {/* Result Banner */}
                  <div className={`p-6 rounded-2xl border text-center space-y-3 ${
                    quizResult.passed 
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
                      : "bg-rose-500/10 border-rose-500/30 text-rose-400"
                  }`}>
                    <div className="text-3xl lg:text-4xl font-black">
                      {quizResult.passed ? "🎉 Quiz Passed!" : "💪 Keep Learning!"}
                    </div>
                    <div className="text-2xl lg:text-3xl font-bold">
                      {quizResult.score} / {quizResult.totalQuestions} Correct ({quizResult.percentage}%)
                    </div>
                    <div className="flex items-center justify-center gap-4 text-xs font-semibold pt-1">
                      <span>✓ Correct: {quizResult.correctAnswers || quizResult.score}</span>
                      <span>✕ Incorrect: {quizResult.incorrectAnswers || 0}</span>
                      <span>⏱ Time: {formatTime(quizResult.timeTaken || 0)}</span>
                      <span>⭐ +{quizResult.pointsAwarded || 0} XP</span>
                    </div>
                  </div>

                  {/* Topic-Wise & Difficulty Performance Breakdown */}
                  {quizResult.topicPerformance && quizResult.topicPerformance.length > 0 && (
                    <div className="p-4 rounded-2xl border border-border/40 bg-background/50 space-y-3">
                      <h4 className="font-bold text-xs text-foreground uppercase tracking-wider flex items-center gap-1.5">
                        <BarChart3 className="h-4 w-4 text-primary" /> Topic-Wise Mastery
                      </h4>
                      <div className="space-y-2">
                        {quizResult.topicPerformance.map((t: any, idx: number) => (
                          <div key={idx} className="space-y-1">
                            <div className="flex justify-between text-xs font-semibold">
                              <span className="text-foreground">{t.topic}</span>
                              <span className={t.percentage >= 70 ? "text-emerald-400" : "text-amber-400"}>
                                {t.correct}/{t.total} ({t.percentage}%)
                              </span>
                            </div>
                            <Progress value={t.percentage} className="h-1.5 rounded-full" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recommended Topics for Revision */}
                  {quizResult.recommendedTopics && quizResult.recommendedTopics.length > 0 && (
                    <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 space-y-2 text-xs">
                      <div className="font-bold text-amber-400 flex items-center gap-1.5">
                        <AlertCircle className="h-4 w-4" /> Recommended Revision Focus
                      </div>
                      <div className="space-y-1 text-muted-foreground">
                        {quizResult.recommendedTopics.map((rec: any, i: number) => (
                          <div key={i}>• <strong>{rec.topic}:</strong> {rec.message}</div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Question Breakdown with Local Ollama AI Explanation */}
                  <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2">
                    <h4 className="font-bold text-sm text-foreground uppercase tracking-wider flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 text-amber-400" /> Detailed Question Rationale
                    </h4>
                    {quizResult.questionResults?.map((res: any, idx: number) => (
                      <div 
                        key={idx} 
                        className={`p-4 rounded-xl border space-y-2 text-xs ${
                          res.isCorrect 
                            ? "bg-emerald-500/5 border-emerald-500/20" 
                            : "bg-rose-500/5 border-rose-500/20"
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2 font-semibold text-foreground">
                          <span>Q{idx + 1}: {res.question}</span>
                          <Badge className={res.isCorrect ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"}>
                            {res.isCorrect ? "Correct" : "Incorrect"}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                          <div className={res.selectedOption === res.correctOption ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                            Your Choice: {res.selectedOption} ({res.options?.[res.selectedOption] || "N/A"})
                          </div>
                          <div className="text-emerald-400 font-bold">
                            Correct: {res.correctOption} ({res.options?.[res.correctOption] || ""})
                          </div>
                        </div>

                        {res.explanation && (
                          <p className="text-[11px] text-muted-foreground pt-1.5 border-t border-border/30 italic leading-relaxed">
                            💡 <strong>Explanation:</strong> {res.explanation}
                          </p>
                        )}

                        {/* Local Ollama AI Simpler Explanation */}
                        {expandedAiExplains[res.questionId] ? (
                          <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 text-[11px] text-foreground mt-2">
                            <span className="font-bold text-primary flex items-center gap-1">
                              <Sparkles className="h-3 w-3" /> AI Tutor Breakdown:
                            </span>
                            {expandedAiExplains[res.questionId]}
                          </div>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={loadingAiExplain[res.questionId]}
                            onClick={() => handleRequestAiExplain(res)}
                            className="text-[10px] text-primary hover:text-primary/80 p-0 h-auto font-bold cursor-pointer"
                          >
                            {loadingAiExplain[res.questionId] ? (
                              <Loader2 className="h-3 w-3 animate-spin mr-1" />
                            ) : (
                              <Sparkles className="h-3 w-3 mr-1" />
                            )}
                            Explain in simpler terms (AI)
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button 
                      onClick={() => {
                        setQuizResult(null);
                        setCurrentQIdx(0);
                        setUserAnswers({});
                        setMarkedForReview({});
                      }} 
                      variant="outline"
                      className="flex-1 rounded-xl cursor-pointer"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" /> Retake Quiz
                    </Button>
                    <Button 
                      onClick={() => setActiveQuiz(null)} 
                      className="flex-1 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-bold cursor-pointer"
                    >
                      Return to Quiz Hub
                    </Button>
                  </div>
                </div>
              ) : activeQuestions.length > 0 ? (
                /* Question Step Runner */
                (() => {
                  const q = activeQuestions[currentQIdx];
                  const totalQ = activeQuestions.length;
                  const selectedOpt = userAnswers[q.id];
                  const isMarked = markedForReview[q.id];

                  return (
                    <div className="space-y-6">
                      {/* Step Progress Bar & Question Palette Toggle */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-xs font-bold text-muted-foreground">
                          <span className="flex items-center gap-2">
                            <span>Question {currentQIdx + 1} of {totalQ}</span>
                            <Badge variant="outline" className="text-[10px] uppercase">{q.difficulty || "Medium"}</Badge>
                            {q.topic && <Badge variant="secondary" className="text-[10px]">{q.topic}</Badge>}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleMarkForReview(q.id)}
                            className={`rounded-lg text-xs h-7 px-2 cursor-pointer ${
                              isMarked ? "text-amber-400 bg-amber-500/10" : "text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            <Flag className="h-3.5 w-3.5 mr-1" /> {isMarked ? "Marked for Review" : "Mark for Review"}
                          </Button>
                        </div>
                        <Progress value={((currentQIdx + 1) / totalQ) * 100} className="h-2 rounded-full" />
                      </div>

                      {/* Question Navigation Palette */}
                      <div className="flex flex-wrap gap-1.5 p-2 rounded-xl bg-background/50 border border-border/40 max-h-20 overflow-y-auto">
                        {activeQuestions.map((questionItem, idx) => {
                          const ans = userAnswers[questionItem.id];
                          const mrk = markedForReview[questionItem.id];
                          const isCurrent = idx === currentQIdx;

                          let btnClass = "border-border/40 bg-card text-muted-foreground";
                          if (isCurrent) btnClass = "border-primary bg-primary text-primary-foreground font-black";
                          else if (ans) btnClass = "border-emerald-500 bg-emerald-500/20 text-emerald-400 font-bold";
                          else if (mrk) btnClass = "border-amber-500 bg-amber-500/20 text-amber-400";

                          return (
                            <button
                              key={questionItem.id}
                              onClick={() => setCurrentQIdx(idx)}
                              className={`h-7 w-7 rounded-lg border text-[11px] flex items-center justify-center transition-all cursor-pointer ${btnClass}`}
                            >
                              {idx + 1}
                            </button>
                          );
                        })}
                      </div>

                      {/* Question Box */}
                      <div className="p-5 bg-background/60 border border-border/50 rounded-2xl shadow-inner space-y-2">
                        <h4 className="text-base lg:text-lg font-bold text-foreground leading-relaxed">
                          {q.question}
                        </h4>
                      </div>

                      {/* Options Grid */}
                      <div className="grid gap-3">
                        {["A", "B", "C", "D"].map((key) => {
                          const optionText = q.options?.[key] || q[`option_${key.toLowerCase()}`];
                          if (!optionText) return null;
                          const isSelected = selectedOpt === key;

                          return (
                            <button
                              key={key}
                              onClick={() => handleSelectOption(q.id, key)}
                              className={`w-full text-left p-4 rounded-xl border text-xs font-medium transition-all flex items-center gap-3 cursor-pointer ${
                                isSelected
                                  ? "bg-primary/20 border-primary text-primary font-bold shadow-md shadow-primary/10"
                                  : "bg-card/70 border-border/40 hover:bg-background/80 hover:border-border/80 text-foreground"
                              }`}
                            >
                              <span className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 transition-colors ${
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
                      <div className="flex justify-between items-center pt-4 border-t border-border/40">
                        <Button
                          variant="outline"
                          disabled={currentQIdx === 0}
                          onClick={() => {
                            setCurrentQIdx((prev) => prev - 1);
                            setAiHint(null);
                          }}
                          className="rounded-xl text-xs cursor-pointer"
                        >
                          <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                        </Button>

                        <div className="flex gap-2">
                          {currentQIdx < totalQ - 1 ? (
                            <Button
                              onClick={() => {
                                setCurrentQIdx((prev) => prev + 1);
                                setAiHint(null);
                              }}
                              className="rounded-xl text-xs bg-primary text-primary-foreground font-bold px-6 cursor-pointer"
                            >
                              Next <ChevronRight className="h-4 w-4 ml-1" />
                            </Button>
                          ) : (
                            <Button
                              disabled={submittingQuiz || Object.keys(userAnswers).length === 0}
                              onClick={handleSubmitQuiz}
                              className="rounded-xl text-xs bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black px-6 shadow-lg shadow-emerald-500/20 cursor-pointer"
                            >
                              {submittingQuiz ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
                              Submit Quiz & See Results
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="py-12 text-center text-muted-foreground">
                  No questions loaded for this quiz.
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── MAIN QUIZ TABS (Browse, History, Question Bank Management) ───────────── */}
      <Tabs defaultValue="browse" className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <TabsList className="bg-card/70 border border-border/50 rounded-2xl p-1">
            <TabsTrigger value="browse" className="rounded-xl text-xs font-bold px-4 py-2">
              <BookOpen className="h-4 w-4 mr-2" /> Browse Course Quizzes ({quizzes.length})
            </TabsTrigger>
            <TabsTrigger value="history" className="rounded-xl text-xs font-bold px-4 py-2">
              <BarChart3 className="h-4 w-4 mr-2" /> My Attempts ({history.length})
            </TabsTrigger>
            <TabsTrigger 
              value="admin" 
              onClick={loadAdminSummary}
              className="rounded-xl text-xs font-bold px-4 py-2"
            >
              <FileText className="h-4 w-4 mr-2" /> Question Bank Admin
            </TabsTrigger>
          </TabsList>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 absolute left-3 top-3 text-muted-foreground" />
            <Input
              placeholder="Search courses or skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-card/60 border-border/40 text-xs rounded-xl py-4"
            />
          </div>
        </div>

        {/* ── BROWSE TAB ──────────────────────────────────────────────────────── */}
        <TabsContent value="browse" className="space-y-6">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2 pb-2">
            {categories.map((cat) => (
              <Button
                key={cat}
                variant={activeCategory === cat ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-xl text-xs font-bold cursor-pointer transition-all ${
                  activeCategory === cat 
                    ? "bg-primary text-primary-foreground shadow-md" 
                    : "border-border/50 hover:bg-muted/10 text-muted-foreground"
                }`}
              >
                {cat}
              </Button>
            ))}
          </div>

          {/* Quizzes Cards Grid */}
          {loading ? (
            <div className="py-16 text-center space-y-4">
              <Loader2 className="h-8 w-8 text-primary animate-spin mx-auto" />
              <p className="text-xs text-muted-foreground animate-pulse">Loading course quiz banks...</p>
            </div>
          ) : filteredQuizzes.length === 0 ? (
            <Card className="border-border/50 bg-card/40 p-12 text-center space-y-4 rounded-3xl">
              <HelpCircle className="h-12 w-12 text-muted-foreground mx-auto" />
              <h4 className="text-lg font-bold text-foreground">No course quizzes found</h4>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Try searching for a different course or use the AI Custom Quiz generator above!
              </p>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredQuizzes.map((qz) => {
                const hasAttempted = qz.best_score !== null && qz.best_score !== undefined;
                const isPassed = hasAttempted && qz.best_score >= 70;

                return (
                  <motion.div
                    key={qz.id}
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card className="border-border/50 bg-card/65 backdrop-blur-md rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all h-full flex flex-col justify-between group">
                      <div>
                        {/* Course Thumbnail Banner */}
                        <div 
                          className="h-36 w-full bg-cover bg-center relative border-b border-border/30"
                          style={{ backgroundImage: `url(${qz.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3'})` }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-t from-card via-black/40 to-transparent" />
                          <div className="absolute top-3 left-3 flex gap-2">
                            <Badge className="bg-primary/90 text-primary-foreground font-bold text-[10px] uppercase">
                              {qz.skill}
                            </Badge>
                            <Badge variant="secondary" className="bg-background/80 text-[10px]">
                              {qz.level || "Beginner"}
                            </Badge>
                          </div>
                          {hasAttempted && (
                            <div className="absolute top-3 right-3">
                              <Badge className={isPassed ? "bg-emerald-500 text-white font-bold" : "bg-amber-500 text-white font-bold"}>
                                {isPassed ? `Best: ${qz.best_score}% Passed` : `Best: ${qz.best_score}%`}
                              </Badge>
                            </div>
                          )}
                        </div>

                        <CardHeader className="pb-2 space-y-2">
                          <CardTitle className="text-lg font-bold text-foreground group-hover:text-primary transition-colors leading-snug line-clamp-2">
                            {qz.title}
                          </CardTitle>
                          <CardDescription className="text-xs line-clamp-2 leading-relaxed">
                            {qz.description}
                          </CardDescription>
                        </CardHeader>
                      </div>

                      <CardContent className="pt-2 space-y-4">
                        <div className="flex items-center justify-between text-xs text-muted-foreground font-medium border-t border-border/30 pt-3">
                          <span className="flex items-center gap-1 font-bold text-foreground">
                            <HelpCircle className="h-3.5 w-3.5 text-primary" />
                            {qz.total_questions || 210}+ Questions
                          </span>
                          <span className="flex items-center gap-1 font-bold text-amber-400">
                            <Zap className="h-3.5 w-3.5" />
                            +{qz.points || 100} XP
                          </span>
                        </div>

                        <div className="flex gap-2">
                          <Button 
                            onClick={() => openCourseHub(qz.course_id || qz.id, qz.title)}
                            disabled={loadingHub}
                            className="flex-1 rounded-xl text-xs font-bold bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-md cursor-pointer"
                          >
                            <Play className="h-3.5 w-3.5 mr-1.5 fill-current" />
                            Open Quiz Hub & Topics
                          </Button>
                          <Link to={`/app/course/${qz.course_id || qz.id}`}>
                            <Button variant="outline" size="icon" className="rounded-xl border-border/50 cursor-pointer">
                              <ArrowRight className="h-4 w-4" />
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ── HISTORY TAB ─────────────────────────────────────────────────────── */}
        <TabsContent value="history">
          <Card className="border-border/50 bg-card/60 backdrop-blur-md rounded-3xl p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Quiz Performance & Completed Attempts ({safeHistory.length})
            </h3>

            {safeHistory.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground text-xs">
                No quizzes attempted yet. Choose any course above to test your skills!
              </div>
            ) : (
              <div className="space-y-3">
                {safeHistory.map((item: any) => {
                  const passed = item.passed || item.percentage >= 70;
                  return (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl border border-border/40 bg-background/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge className={passed ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"}>
                            {passed ? "Passed" : "Needs Review"}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{item.skill || "Technical"}</span>
                          <span className="text-xs text-muted-foreground">• {new Date(item.attempted_at).toLocaleDateString()}</span>
                        </div>
                        <h5 className="font-bold text-sm text-foreground">{item.quiz_title || item.course_title}</h5>
                      </div>

                      <div className="flex items-center gap-4 text-xs font-bold">
                        <div className="text-right">
                          <div className={passed ? "text-emerald-400 text-base" : "text-amber-400 text-base"}>
                            {item.score}/{item.total_questions} ({item.percentage}%)
                          </div>
                          <div className="text-[10px] text-muted-foreground">+{item.points_awarded || 0} XP</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </TabsContent>

        {/* ── ADMIN QUESTION BANK MANAGEMENT TAB ──────────────────────────────── */}
        <TabsContent value="admin">
          <Card className="border-border/50 bg-card/60 backdrop-blur-md rounded-3xl p-6 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-xl font-black text-foreground flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Question Bank Repository & Management
                </h3>
                <p className="text-xs text-muted-foreground">
                  View, filter, edit, and export validated questions stored persistently in MySQL.
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => window.open("/api/admin/quizzes/export", "_blank")}
                  className="rounded-xl text-xs font-bold cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 mr-1.5" /> Export Bank (JSON)
                </Button>
                <Button
                  size="sm"
                  onClick={() => setShowAddModal(true)}
                  className="rounded-xl text-xs font-bold bg-primary text-primary-foreground cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 mr-1.5" /> Add Question
                </Button>
              </div>
            </div>

            {/* Admin Stats Overview */}
            {adminSummary && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl border border-border/40 bg-background/50 text-center">
                  <div className="text-[10px] text-muted-foreground uppercase font-bold">Total Courses</div>
                  <div className="text-xl font-black text-foreground">{adminSummary.totalCourses}</div>
                </div>
                <div className="p-3 rounded-xl border border-border/40 bg-background/50 text-center">
                  <div className="text-[10px] text-muted-foreground uppercase font-bold">Total Questions</div>
                  <div className="text-xl font-black text-primary">{adminSummary.totalQuestions}</div>
                </div>
                <div className="p-3 rounded-xl border border-border/40 bg-background/50 text-center">
                  <div className="text-[10px] text-muted-foreground uppercase font-bold">Min Per Course</div>
                  <div className="text-xl font-black text-emerald-400">205</div>
                </div>
                <div className="p-3 rounded-xl border border-border/40 bg-background/50 text-center">
                  <div className="text-[10px] text-muted-foreground uppercase font-bold">AI Tutor</div>
                  <div className="text-xs font-black text-emerald-400 pt-1">Active</div>
                </div>
              </div>
            )}

            {/* Filter Controls */}
            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={adminCourseFilter}
                onChange={(e) => {
                  setAdminCourseFilter(e.target.value);
                  loadAdminQuestions();
                }}
                className="p-2.5 rounded-xl border border-border/50 bg-background text-xs text-foreground flex-1"
              >
                <option value="all">All 52 Courses</option>
                {quizzes.map((q: any) => (
                  <option key={q.id} value={q.course_id || q.id}>
                    {q.title} ({q.total_questions} Qs)
                  </option>
                ))}
              </select>

              <div className="relative flex-1">
                <Search className="h-3.5 w-3.5 absolute left-3 top-3 text-muted-foreground" />
                <Input
                  placeholder="Search questions or explanations..."
                  value={adminSearch}
                  onChange={(e) => {
                    setAdminSearch(e.target.value);
                    loadAdminQuestions();
                  }}
                  className="pl-8 text-xs rounded-xl py-4 bg-background"
                />
              </div>
            </div>

            {/* Questions Table */}
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {adminQuestions.map((q: any) => (
                <div
                  key={q.id}
                  className="p-4 rounded-xl border border-border/40 bg-background/50 space-y-2 text-xs"
                >
                  <div className="flex justify-between items-start gap-2 font-bold text-foreground">
                    <span>#{q.id} [{q.course_id}] • {q.topic || "General"}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{q.difficulty || "Medium"}</Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteAdminQuestion(q.id)}
                        className="text-rose-400 hover:text-rose-300 h-6 px-1.5 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-foreground font-medium">{q.question}</p>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-muted-foreground pt-1">
                    <div>A: {q.option_a}</div>
                    <div>B: {q.option_b}</div>
                    <div>C: {q.option_c}</div>
                    <div>D: {q.option_d}</div>
                  </div>
                  <div className="text-[11px] text-emerald-400 font-bold border-t border-border/30 pt-1">
                    Correct Option: {q.correct_option}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ── ADD QUESTION MODAL ───────────────────────────────────────────────── */}
      <AnimatePresence>
        {showAddModal && (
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
              className="bg-card border border-border/80 rounded-3xl p-6 lg:p-8 max-w-xl w-full shadow-2xl space-y-4 my-8"
            >
              <div className="flex justify-between items-center border-b border-border/40 pb-3">
                <h4 className="font-bold text-lg text-foreground">Add Question to Question Bank</h4>
                <Button variant="ghost" size="sm" onClick={() => setShowAddModal(false)} className="rounded-full">
                  ✕
                </Button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-muted-foreground">Course ID</label>
                  <select
                    value={newQuestionForm.course_id}
                    onChange={(e) => setNewQuestionForm({ ...newQuestionForm, course_id: e.target.value })}
                    className="w-full p-2 rounded-xl border border-border/50 bg-background text-foreground mt-1"
                  >
                    {quizzes.map((q: any) => (
                      <option key={q.id} value={q.course_id || q.id}>{q.title}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-muted-foreground">Topic Name</label>
                  <Input
                    placeholder="e.g. Memory Management, Concurrency"
                    value={newQuestionForm.topic}
                    onChange={(e) => setNewQuestionForm({ ...newQuestionForm, topic: e.target.value })}
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="font-semibold text-muted-foreground">Question Text</label>
                  <textarea
                    rows={2}
                    placeholder="Enter full question text..."
                    value={newQuestionForm.question}
                    onChange={(e) => setNewQuestionForm({ ...newQuestionForm, question: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-border/50 bg-background text-foreground mt-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Input
                    placeholder="Option A"
                    value={newQuestionForm.option_a}
                    onChange={(e) => setNewQuestionForm({ ...newQuestionForm, option_a: e.target.value })}
                  />
                  <Input
                    placeholder="Option B"
                    value={newQuestionForm.option_b}
                    onChange={(e) => setNewQuestionForm({ ...newQuestionForm, option_b: e.target.value })}
                  />
                  <Input
                    placeholder="Option C"
                    value={newQuestionForm.option_c}
                    onChange={(e) => setNewQuestionForm({ ...newQuestionForm, option_c: e.target.value })}
                  />
                  <Input
                    placeholder="Option D"
                    value={newQuestionForm.option_d}
                    onChange={(e) => setNewQuestionForm({ ...newQuestionForm, option_d: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-muted-foreground">Correct Option</label>
                    <select
                      value={newQuestionForm.correct_option}
                      onChange={(e) => setNewQuestionForm({ ...newQuestionForm, correct_option: e.target.value })}
                      className="w-full p-2 rounded-xl border border-border/50 bg-background text-foreground mt-1"
                    >
                      <option value="A">Option A</option>
                      <option value="B">Option B</option>
                      <option value="C">Option C</option>
                      <option value="D">Option D</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-muted-foreground">Difficulty</label>
                    <select
                      value={newQuestionForm.difficulty}
                      onChange={(e) => setNewQuestionForm({ ...newQuestionForm, difficulty: e.target.value })}
                      className="w-full p-2 rounded-xl border border-border/50 bg-background text-foreground mt-1"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-muted-foreground">Explanation</label>
                  <textarea
                    rows={2}
                    placeholder="Explain why the correct answer is right..."
                    value={newQuestionForm.explanation}
                    onChange={(e) => setNewQuestionForm({ ...newQuestionForm, explanation: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-border/50 bg-background text-foreground mt-1"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button variant="outline" onClick={() => setShowAddModal(false)} className="flex-1 rounded-xl">
                  Cancel
                </Button>
                <Button onClick={handleCreateAdminQuestion} className="flex-1 rounded-xl bg-primary text-primary-foreground font-bold">
                  Save Question
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
