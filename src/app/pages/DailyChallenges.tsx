import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Zap,
  Trophy,
  Clock,
  CheckCircle2,
  Circle,
  Code,
  Brain,
  BookOpen,
  Flame,
  Target,
  Star,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

type Category = "Code" | "Quiz" | "Read" | "Review";
type Difficulty = "Easy" | "Medium" | "Hard";
type ChallengeState = "available" | "in-progress" | "completed";

interface DailyChallenge {
  id: number;
  title: string;
  description: string;
  category: Category;
  difficulty: Difficulty;
  points: number;
  timeEstimate: string;
  state: ChallengeState;
}

interface WeeklyResult {
  day: string;
  completed: number;
  total: number;
  points: number;
}

interface LeaderboardEntry {
  rank: number;
  name: string;
  points: number;
  streak: number;
  avatar: string;
}

const CATEGORY_CONFIG: Record<Category, { icon: typeof Code; color: string; bg: string }> = {
  Code: { icon: Code, color: "text-blue-500", bg: "bg-blue-500/10 border-blue-500/20" },
  Quiz: { icon: Brain, color: "text-purple-500", bg: "bg-purple-500/10 border-purple-500/20" },
  Read: { icon: BookOpen, color: "text-emerald-500", bg: "bg-emerald-500/10 border-emerald-500/20" },
  Review: { icon: Target, color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/20" },
};

const DIFFICULTY_CONFIG: Record<Difficulty, { color: string; label: string }> = {
  Easy: { color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", label: "Easy" },
  Medium: { color: "bg-amber-500/15 text-amber-400 border-amber-500/30", label: "Medium" },
  Hard: { color: "bg-rose-500/15 text-rose-400 border-rose-500/30", label: "Hard" },
};

const MOCK_CHALLENGES: DailyChallenge[] = [
  {
    id: 1,
    title: "Two Sum Optimized",
    description: "Solve the classic Two Sum problem using a hash map approach. Given an array of integers and a target, return indices of two numbers that add up to target.",
    category: "Code",
    difficulty: "Easy",
    points: 50,
    timeEstimate: "15 min",
    state: "available",
  },
  {
    id: 2,
    title: "JavaScript Closures Quiz",
    description: "Test your understanding of closures, lexical scoping, and the practical use cases in modern JavaScript development.",
    category: "Quiz",
    difficulty: "Medium",
    points: 75,
    timeEstimate: "10 min",
    state: "available",
  },
  {
    id: 3,
    title: "React Performance Patterns",
    description: "Read through the official React documentation on performance optimization. Focus on useMemo, useCallback, and lazy loading patterns.",
    category: "Read",
    difficulty: "Easy",
    points: 40,
    timeEstimate: "20 min",
    state: "available",
  },
  {
    id: 4,
    title: "Binary Tree Traversal",
    description: "Implement in-order, pre-order, and post-order traversals for a binary search tree. Verify outputs against test cases.",
    category: "Code",
    difficulty: "Hard",
    points: 120,
    timeEstimate: "30 min",
    state: "available",
  },
  {
    id: 5,
    title: "Code Review: REST API",
    description: "Review a sample Express.js REST API for security vulnerabilities, performance bottlenecks, and adherence to best practices.",
    category: "Review",
    difficulty: "Medium",
    points: 80,
    timeEstimate: "20 min",
    state: "available",
  },
];

const MOCK_WEEKLY: WeeklyResult[] = [
  { day: "Mon", completed: 4, total: 5, points: 285 },
  { day: "Tue", completed: 5, total: 5, points: 340 },
  { day: "Wed", completed: 3, total: 5, points: 190 },
  { day: "Thu", completed: 5, total: 5, points: 310 },
  { day: "Fri", completed: 4, total: 5, points: 265 },
  { day: "Sat", completed: 2, total: 5, points: 130 },
  { day: "Sun", completed: 0, total: 5, points: 0 },
];

const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, name: "Arjun M.", points: 4820, streak: 23, avatar: "A" },
  { rank: 2, name: "Sarah K.", points: 4610, streak: 18, avatar: "S" },
  { rank: 3, name: "You", points: 4350, streak: 12, avatar: "Y" },
  { rank: 4, name: "Rohan P.", points: 4200, streak: 15, avatar: "R" },
  { rank: 5, name: "Meera L.", points: 3980, streak: 9, avatar: "M" },
  { rank: 6, name: "Vikram S.", points: 3750, streak: 7, avatar: "V" },
  { rank: 7, name: "Priya D.", points: 3620, streak: 11, avatar: "P" },
];

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function DailyChallenges() {
  useSessionTracker("daily_challenges");
  const [challenges, setChallenges] = useState<DailyChallenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeChallengeId, setActiveChallengeId] = useState<number | null>(null);

  const today = useMemo(() => new Date(), []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setChallenges(MOCK_CHALLENGES);
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const completedCount = challenges.filter((c) => c.state === "completed").length;
  const totalPoints = challenges
    .filter((c) => c.state === "completed")
    .reduce((sum, c) => sum + c.points, 0);
  const dailyProgress = challenges.length > 0 ? Math.round((completedCount / challenges.length) * 100) : 0;

  const streakCount = 12;

  const handleStartChallenge = (id: number) => {
    setChallenges((prev) =>
      prev.map((c) =>
        c.id === id && c.state === "available" ? { ...c, state: "in-progress" as ChallengeState } : c
      )
    );
    setActiveChallengeId(id);
    toast.success("Challenge started! Give it your best shot.");
  };

  const handleCompleteChallenge = (id: number) => {
    const challenge = challenges.find((c) => c.id === id);
    if (!challenge) return;

    setChallenges((prev) =>
      prev.map((c) =>
        c.id === id && c.state === "in-progress" ? { ...c, state: "completed" as ChallengeState } : c
      )
    );
    setActiveChallengeId(null);
    toast.success(`Challenge completed! +${challenge.points} points earned.`);
  };

  if (loading) {
    return (
      <div className="p-6 max-w-6xl mx-auto flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground">Loading today's challenges...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Zap className="h-8 w-8 text-yellow-500" />
              Daily Challenges
            </h1>
            <p className="text-muted-foreground mt-1">{formatDate(today)}</p>
          </div>
          <div className="flex items-center gap-4 bg-card/50 backdrop-blur border rounded-2xl p-4">
            <div className="flex items-center gap-2">
              <Flame className="h-6 w-6 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">{streakCount}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Day Streak</p>
              </div>
            </div>
            <div className="h-10 w-px bg-border" />
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-500">{totalPoints}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Points Today</p>
            </div>
          </div>
        </header>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                <span className="text-sm font-semibold">Daily Progress</span>
              </div>
              <span className="text-sm font-bold text-primary">
                {completedCount}/{challenges.length} Completed
              </span>
            </div>
            <Progress value={dailyProgress} className="h-3" />
            <p className="text-xs text-muted-foreground mt-2">
              {dailyProgress === 100
                ? "All challenges completed! You're on fire!"
                : `${challenges.length - completedCount} challenge${challenges.length - completedCount !== 1 ? "s" : ""} remaining today.`}
            </p>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Star className="h-5 w-5 text-yellow-500" />
            Today's Challenges
          </h2>

          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {challenges.map((challenge, index) => {
                const catConfig = CATEGORY_CONFIG[challenge.category];
                const diffConfig = DIFFICULTY_CONFIG[challenge.difficulty];
                const CatIcon = catConfig.icon;
                const isCompleted = challenge.state === "completed";
                const isInProgress = challenge.state === "in-progress";
                const isActive = activeChallengeId === challenge.id;

                return (
                  <motion.div
                    key={challenge.id}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: index * 0.06 }}
                  >
                    <Card
                      className={`group transition-all hover:shadow-md ${
                        isCompleted
                          ? "bg-green-500/5 border-green-500/20"
                          : isInProgress
                            ? "bg-primary/5 border-primary/30 shadow-md shadow-primary/10"
                            : "bg-card hover:border-border/60"
                      }`}
                    >
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-4 flex-1">
                            <div className={`mt-0.5 p-2 rounded-xl border ${catConfig.bg}`}>
                              <CatIcon className={`h-5 w-5 ${catConfig.color}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <h3
                                  className={`font-bold text-base ${
                                    isCompleted ? "text-green-600 dark:text-green-400" : ""
                                  }`}
                                >
                                  {challenge.title}
                                </h3>
                                <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${diffConfig.color}`}>
                                  {diffConfig.label}
                                </Badge>
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                                  {challenge.category}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                                {challenge.description}
                              </p>
                              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5" />
                                  {challenge.timeEstimate}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Zap className="h-3.5 w-3.5 text-yellow-500" />
                                  {challenge.points} pts
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col items-center gap-2 mt-1">
                            {isCompleted ? (
                              <div className="flex items-center gap-1 text-green-500">
                                <CheckCircle2 className="h-6 w-6" />
                              </div>
                            ) : isInProgress ? (
                              <Button
                                size="sm"
                                className="bg-gradient-to-r from-primary to-accent cursor-pointer"
                                onClick={() => handleCompleteChallenge(challenge.id)}
                              >
                                <CheckCircle2 className="h-4 w-4 mr-1" />
                                Complete
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                className="cursor-pointer"
                                onClick={() => handleStartChallenge(challenge.id)}
                              >
                                <Circle className="h-4 w-4 mr-1" />
                                Start
                              </Button>
                            )}
                          </div>
                        </div>

                        {isActive && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-4 pt-4 border-t border-border/40"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-sm text-primary font-medium">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Challenge in progress...
                              </div>
                              <Button size="sm" variant="ghost" className="text-xs cursor-pointer" onClick={() => setActiveChallengeId(null)}>
                                Dismiss
                              </Button>
                            </div>
                          </motion.div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-yellow-500" />
                  Weekly History
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {MOCK_WEEKLY.map((day) => {
                  const pct = day.total > 0 ? Math.round((day.completed / day.total) * 100) : 0;
                  return (
                    <div key={day.day} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">{day.day}</span>
                        <span className="text-muted-foreground">
                          {day.completed}/{day.total} · {day.points} pts
                        </span>
                      </div>
                      <Progress value={pct} className="h-1.5" />
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-yellow-500" />
                  Leaderboard
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {MOCK_LEADERBOARD.map((entry) => {
                  const isYou = entry.name === "You";
                  return (
                    <div
                      key={entry.rank}
                      className={`flex items-center gap-3 p-2.5 rounded-xl transition-colors ${
                        isYou
                          ? "bg-primary/10 border border-primary/20"
                          : "hover:bg-muted/50"
                      }`}
                    >
                      <span
                        className={`w-6 text-center font-extrabold text-sm ${
                          entry.rank <= 3 ? "text-yellow-500" : "text-muted-foreground"
                        }`}
                      >
                        {entry.rank <= 3 ? (
                          <Trophy className="h-4 w-4 inline" />
                        ) : (
                          entry.rank
                        )}
                      </span>
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                          isYou
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {entry.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold truncate ${isYou ? "text-primary" : ""}`}>
                          {entry.name}
                        </p>
                        <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <Flame className="h-3 w-3 text-orange-500" />
                          {entry.streak} day streak
                        </p>
                      </div>
                      <span className="text-sm font-bold tabular-nums">{entry.points.toLocaleString()}</span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
