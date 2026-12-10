import { Link } from "react-router";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import {
  TrendingUp,
  Clock,
  Award,
  BookOpen,
  Code,
  Brain,
  Flame,
  Trophy,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { Badge } from "../components/ui/badge";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { App } from "@capacitor/app";
import { api } from "../utils/api";
import { formatStudyDuration, formatAxisMinutes, getClientLocalDateStr } from "../utils/timeFormat";

const ACTIVITY_LABELS: Record<string, string> = {
  course_video: "Course Video",
  course_lesson: "Course Lessons",
  course_ai_tutor: "Course AI Tutor",
  ai_mentor: "AI Mentor",
  quiz: "Quizzes",
  coding_exercise: "Coding Exercises",
  project: "Projects",
  course_material: "Course Materials",
  general: "Active Study",
};

export function DashboardScreen() {
  const [stats, setStats] = useState({
    points: 0,
    currentLevel: 1,
    streakDays: 1,
    enrolledCoursesCount: 0,
    totalSubmissions: 0,
    successfulSubmissions: 0,
    completedModulesCount: 0
  });

  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [isLoadingWeekly, setIsLoadingWeekly] = useState(true);

  const loadData = async (silent = false) => {
    if (!silent) setIsLoadingWeekly(true);
    try {
      const localDate = getClientLocalDateStr();
      const [progressData, weeklyStats] = await Promise.all([
        api.stats.getProgress().catch(() => null),
        api.stats.getWeeklyProgress(localDate).catch(() => null)
      ]);

      if (progressData) {
        setStats({
          points: progressData.points ?? 0,
          currentLevel: progressData.currentLevel ?? progressData.current_level ?? 1,
          streakDays: progressData.streakDays ?? progressData.streak_days ?? 1,
          enrolledCoursesCount: progressData.enrolledCoursesCount ?? progressData.enrolled_courses_count ?? 0,
          totalSubmissions: progressData.totalSubmissions ?? progressData.total_submissions ?? 0,
          successfulSubmissions: progressData.successfulSubmissions ?? progressData.successful_submissions ?? 0,
          completedModulesCount: progressData.completedModulesCount ?? progressData.completed_modules_count ?? 0
        });
      }

      if (Array.isArray(weeklyStats) && weeklyStats.length > 0) {
        setWeeklyData(weeklyStats.map((d: any) => {
          const totalSeconds = Number(d.totalSeconds ?? 0);
          return {
            ...d,
            totalSeconds,
            minutes: Math.round((totalSeconds / 60) * 10) / 10,
            hours: Math.round((totalSeconds / 3600) * 100) / 100
          };
        }));
      } else {
        setWeeklyData([
          { day: "Mon", fullDay: "Monday", date: "", totalSeconds: 0, minutes: 0, hours: 0, breakdown: {} },
          { day: "Tue", fullDay: "Tuesday", date: "", totalSeconds: 0, minutes: 0, hours: 0, breakdown: {} },
          { day: "Wed", fullDay: "Wednesday", date: "", totalSeconds: 0, minutes: 0, hours: 0, breakdown: {} },
          { day: "Thu", fullDay: "Thursday", date: "", totalSeconds: 0, minutes: 0, hours: 0, breakdown: {} },
          { day: "Fri", fullDay: "Friday", date: "", totalSeconds: 0, minutes: 0, hours: 0, breakdown: {} },
          { day: "Sat", fullDay: "Saturday", date: "", totalSeconds: 0, minutes: 0, hours: 0, breakdown: {} },
          { day: "Sun", fullDay: "Sunday", date: "", totalSeconds: 0, minutes: 0, hours: 0, breakdown: {} }
        ]);
      }
    } catch (err) {
      console.error("Dashboard load error:", err);
    } finally {
      if (!silent) setIsLoadingWeekly(false);
    }
  };

  useEffect(() => {
    loadData(false);

    // Periodic silent refresh every 20s to reflect real-time study time updates
    const refreshTimer = setInterval(() => {
      if (document.visibilityState === "visible") {
        loadData(true);
      }
    }, 20000);

    // Refresh immediately whenever a study heartbeat completes
    const handleStudyUpdated = () => {
      if (document.visibilityState === "visible") {
        loadData(true);
      }
    };
    window.addEventListener("study-time-updated", handleStudyUpdated);

    let removeListener: (() => void) | null = null;
    try {
      if (typeof App !== "undefined" && typeof App.addListener === "function") {
        const listenerPromise = App.addListener("appRestoredResult", () => {
          loadData(true);
        });
        if (listenerPromise && typeof listenerPromise.then === "function") {
          listenerPromise.then((handle: any) => {
            if (handle && typeof handle.remove === "function") {
              removeListener = () => handle.remove();
            }
          }).catch(() => {});
        }
      }
    } catch (e) {
      // Ignore web browser capacitor missing plugin error
    }

    return () => {
      clearInterval(refreshTimer);
      window.removeEventListener("study-time-updated", handleStudyUpdated);
      if (removeListener) {
        removeListener();
      }
    };
  }, []);

  const totalWeeklySeconds = weeklyData.reduce(
    (acc, curr) => acc + (Number(curr.totalSeconds) || 0),
    0
  );
  const formattedWeeklyTotal = formatStudyDuration(totalWeeklySeconds, "0 min");

  return (
    <div className="p-3 sm:p-5 lg:p-6 space-y-4 sm:space-y-6 max-w-7xl mx-auto min-h-full">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-900/50 via-indigo-900/50 to-slate-900/50 p-5 sm:p-6 lg:p-8 text-white shadow-xl border border-purple-500/20 backdrop-blur-md"
      >
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="min-w-0">
            <Badge className="bg-purple-500/20 text-purple-200 border border-purple-500/30 mb-2 sm:mb-3 backdrop-blur px-3 py-1">
              Level {stats.currentLevel} Scholar
            </Badge>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-200 to-purple-400 leading-tight">
              Welcome Back to AI Digital Tutor 👋
            </h1>
            <p className="text-purple-200/80 max-w-xl text-xs sm:text-sm mt-1">
              You're on a <span className="font-bold text-orange-400">{stats.streakDays}-day learning streak</span>! Track your real-time study hours, complete lessons, and test your progress.
            </p>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <Link to="/app/ai-tutor" className="w-full md:w-auto">
              <Button className="w-full md:w-auto bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-purple-900/30 transition-all flex items-center justify-center gap-2">
                <Brain className="h-4 w-4" /> Start AI Mentor Session
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="border-border/50 bg-card/80 backdrop-blur hover:border-purple-500/30 transition-colors shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total XP Points</CardTitle>
              <Trophy className="h-5 w-5 text-amber-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.points} XP</div>
              <p className="text-xs text-muted-foreground mt-1">Earn points by completing quizzes & coding challenges</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-border/50 bg-card/80 backdrop-blur hover:border-purple-500/30 transition-colors shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Current Level</CardTitle>
              <Award className="h-5 w-5 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">Level {stats.currentLevel}</div>
              <Progress value={((stats.points % 100) / 100) * 100} className="h-2 mt-2" />
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="border-border/50 bg-card/80 backdrop-blur hover:border-orange-500/30 transition-colors shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Daily Streaks</CardTitle>
              <Flame className="h-5 w-5 text-orange-500 fill-orange-500/20" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-400">{stats.streakDays} Days</div>
              <p className="text-xs text-muted-foreground mt-1">Keep studying daily to maintain your learning streak!</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="w-full">
        {/* Weekly Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="w-full"
        >
          <Card className="border-border/50 bg-card/80 backdrop-blur h-full shadow-lg">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 space-y-0 pb-2">
              <div className="min-w-0">
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl font-bold">
                  <TrendingUp className="h-5 w-5 text-purple-400 shrink-0" /> Weekly Learning Activity
                </CardTitle>
                <CardDescription className="mt-1 text-xs sm:text-sm">Real-time active study time spent per day this week</CardDescription>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge variant="outline" className="border-purple-500/40 text-purple-300 bg-purple-500/10 px-3 py-1 text-xs font-semibold">
                  <Clock className="h-3.5 w-3.5 mr-1 text-purple-400" /> Total: {formattedWeeklyTotal}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              {isLoadingWeekly ? (
                <div className="h-[210px] sm:h-[250px] lg:h-[260px] flex items-center justify-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                </div>
              ) : (
                <div className="space-y-3">
                  {totalWeeklySeconds === 0 && (
                    <div className="text-xs text-muted-foreground bg-purple-500/5 border border-purple-500/20 rounded-xl px-3.5 py-2 flex flex-col sm:flex-row sm:items-center gap-1 justify-between">
                      <span>No active study time recorded yet this week.</span>
                      <span className="text-purple-300 font-medium">Start a course, quiz, or AI Mentor session to track live!</span>
                    </div>
                  )}
                  <div className="h-[210px] sm:h-[250px] lg:h-[260px] w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={weeklyData} margin={{ top: 10, right: 20, left: -12, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#a855f7" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#a855f7" stopOpacity={0.05}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.08)" vertical={false} />
                        <XAxis dataKey="day" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={{ stroke: "rgba(255, 255, 255, 0.1)" }} />
                        <YAxis
                          stroke="#a1a1aa"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(val: number) => formatAxisMinutes(val)}
                          domain={[0, (dataMax: number) => Math.max(30, Math.ceil(dataMax * 1.2))]}
                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (!active || !payload || payload.length === 0) return null;
                            const item = payload[0]?.payload || {};
                            const secs = Number(item.totalSeconds) || 0;
                            const breakdownEntries = Object.entries(item.breakdown || {}).filter(([, v]) => Number(v) > 0);
                            return (
                              <div className="rounded-xl bg-zinc-900/95 border border-white/15 px-3.5 py-2.5 text-xs text-white shadow-xl space-y-1.5">
                                <div className="font-bold text-purple-300">
                                  {item.fullDay || item.day}{item.date ? ` • ${item.date}` : ""}
                                </div>
                                <div className="text-sm font-extrabold text-white">
                                  {formatStudyDuration(secs, "0 min")}
                                </div>
                                {breakdownEntries.length > 0 && (
                                  <div className="pt-1 border-t border-white/10 space-y-0.5 text-[11px] text-zinc-300">
                                    {breakdownEntries.map(([act, actSec]) => (
                                      <div key={act} className="flex justify-between gap-4">
                                        <span>{ACTIVITY_LABELS[act] || act}:</span>
                                        <span className="font-semibold text-purple-200">{formatStudyDuration(Number(actSec))}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="minutes" 
                          stroke="#c084fc" 
                          strokeWidth={3} 
                          fillOpacity={1} 
                          fill="url(#colorHours)" 
                          dot={{ r: 4, fill: "#a855f7", stroke: "#ffffff", strokeWidth: 2 }} 
                          activeDot={{ r: 7, fill: "#e879f9", stroke: "#ffffff", strokeWidth: 2 }} 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <Link to="/app/ai-tutor">
            <Card className="border-border/50 bg-gradient-to-br from-primary/10 to-accent/10 hover:shadow-lg transition-all cursor-pointer group">
              <CardContent className="p-4 sm:p-6 text-center">
                <Brain className="h-7 w-7 sm:h-8 sm:w-8 mx-auto mb-2 text-primary group-hover:scale-110 transition-transform" />
                <p className="font-medium text-sm sm:text-base">Ask AI Tutor</p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/app/code">
            <Card className="border-border/50 bg-gradient-to-br from-accent/10 to-primary/10 hover:shadow-lg transition-all cursor-pointer group">
              <CardContent className="p-4 sm:p-6 text-center">
                <Code className="h-7 w-7 sm:h-8 sm:w-8 mx-auto mb-2 text-accent group-hover:scale-110 transition-transform" />
                <p className="font-medium text-sm sm:text-base">Practice Code</p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
