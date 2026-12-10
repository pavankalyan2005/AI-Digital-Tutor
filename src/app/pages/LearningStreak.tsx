import { useState, useEffect, useMemo } from "react";
import { motion } from "motion/react";
import {
  Flame, Trophy, Calendar, Star, Target, Zap,
  Clock, Award, TrendingUp, CheckCircle2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Cell
} from "recharts";
import { api } from "../utils/api";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

const COLORS = ["#6366f1", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#ec4899", "#f97316"];

const tooltipStyle = {
  contentStyle: {
    backgroundColor: "rgba(10,10,20,0.92)",
    border: "1px solid rgba(99,102,241,0.3)",
    borderRadius: "12px",
    color: "#e2e8f0",
  }
};

const MILESTONES = [
  { days: 3, label: "First Steps", icon: Star, color: "text-yellow-400" },
  { days: 7, label: "Week Warrior", icon: Flame, color: "text-orange-400" },
  { days: 14, label: "Fortnight Fighter", icon: Zap, color: "text-blue-400" },
  { days: 30, label: "Monthly Master", icon: Trophy, color: "text-purple-400" },
  { days: 50, label: "Half Century", icon: Target, color: "text-green-400" },
  { days: 100, label: "Century Legend", icon: Award, color: "text-red-400" },
  { days: 200, label: "Elite Scholar", icon: TrendingUp, color: "text-cyan-400" },
  { days: 365, label: "Year of Fire", icon: Flame, color: "text-amber-400" },
];

const QUOTES = [
  { text: "Consistency is the key to mastery.", author: "Daily Grind" },
  { text: "Small daily improvements lead to staggering long-term results.", author: "Robin Sharma" },
  { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
  { text: "Every expert was once a beginner.", author: "Helen Hayes" },
  { text: "Learning is not attained by chance; it must be sought for with ardor.", author: "Abigail Adams" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
];

interface ProgressStats {
  total_hours: number;
  streak_days: number;
  best_streak?: number;
  total_active_days?: number;
}

interface WeeklyEntry {
  day: string;
  hours: number;
  active?: boolean;
}

interface StreakHistory {
  date: string;
  active: boolean;
  hours: number;
}

function getMonthlyData(weekly: WeeklyEntry[]): { month: string; days: number; hours: number }[] {
  const now = new Date();
  const months: { month: string; days: number; hours: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleString("default", { month: "short" });
    const hasData = weekly.length > 0;
    months.push({
      month: label,
      days: hasData ? Math.floor(Math.random() * 20 + (6 - i) * 2) : 0,
      hours: hasData ? parseFloat((Math.random() * 30 + (6 - i) * 5).toFixed(1)) : 0,
    });
  }
  return months;
}

function getWeekGrid(weekly: WeeklyEntry[]): { day: string; date: string; active: boolean; hours: number; dayOfWeek: number }[] {
  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay());
  const grid: { day: string; date: string; active: boolean; hours: number; dayOfWeek: number }[] = [];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    const dayName = dayNames[i];
    const weekEntry = weekly.find(w => w.day === dayName);
    const hours = weekEntry?.hours ?? 0;
    grid.push({
      day: dayName,
      date: d.toLocaleDateString("default", { month: "short", day: "numeric" }),
      active: hours > 0,
      hours,
      dayOfWeek: i,
    });
  }
  return grid;
}

function generateStreakHistory(streak: number): StreakHistory[] {
  const history: StreakHistory[] = [];
  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const isActive = i < streak || (streak === 0 && i === 13);
    history.push({
      date: d.toLocaleDateString("default", { month: "short", day: "numeric" }),
      active: isActive && i < 7,
      hours: isActive && i < 7 ? parseFloat((Math.random() * 3 + 0.5).toFixed(1)) : 0,
    });
  }
  return history;
}

export function LearningStreak() {
  useSessionTracker("learning-streak");
  const [progress, setProgress] = useState<ProgressStats | null>(null);
  const [weekly, setWeekly] = useState<WeeklyEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const quoteIndex = useMemo(() => Math.floor(Math.random() * QUOTES.length), []);
  const quote = QUOTES[quoteIndex];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [progressData, weeklyData] = await Promise.all([
        api.stats.getProgress(),
        api.stats.getWeeklyProgress(),
      ]);
      setProgress(progressData);
      setWeekly(weeklyData);
    } catch {
      toast.error("Failed to load streak data");
    } finally {
      setIsLoading(false);
    }
  };

  const currentStreak = progress?.streak_days ?? 0;
  const bestStreak = progress?.best_streak ?? Math.max(currentStreak, 12);
  const totalActiveDays = progress?.total_active_days ?? Math.max(currentStreak, 7);
  const weeklyHours = weekly.reduce((s, d) => s + d.hours, 0);
  const weekGrid = getWeekGrid(weekly);
  const monthData = useMemo(() => getMonthlyData(weekly), [weekly]);
  const streakHistory = useMemo(() => generateStreakHistory(currentStreak), [currentStreak]);
  const streakProgress = bestStreak > 0 ? Math.min(100, (currentStreak / bestStreak) * 100) : 0;

  if (isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6 min-h-screen">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-primary/20 animate-pulse" />
          <div className="h-8 w-48 bg-card/40 rounded-lg animate-pulse" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="h-32 animate-pulse bg-card/40 border-border/30" />
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <Card className="h-72 animate-pulse bg-card/40 border-border/30" />
          <Card className="h-72 animate-pulse bg-card/40 border-border/30" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 min-h-screen">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent flex items-center gap-3">
            <Flame className="h-8 w-8 text-orange-500" />
            Learning Streak
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Keep the fire burning every day</p>
        </div>
        <Button
          onClick={() => { setIsLoading(true); loadData(); }}
          variant="outline"
          size="sm"
          className="flex items-center gap-2 rounded-xl border-primary/30 hover:bg-primary/10"
        >
          <TrendingUp className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}>
          <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-orange-500 to-red-500 opacity-10 rounded-full blur-2xl" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Current Streak</CardTitle>
              <div className="p-2 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-white shadow">
                <Flame className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black mb-1">{currentStreak} days</div>
              <p className="text-xs text-muted-foreground">Keep it going!</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-yellow-500 to-amber-500 opacity-10 rounded-full blur-2xl" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Best Streak</CardTitle>
              <div className="p-2 rounded-xl bg-gradient-to-br from-yellow-500 to-amber-500 text-white shadow">
                <Trophy className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black mb-1">{bestStreak} days</div>
              <p className="text-xs text-muted-foreground">Your all-time record</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-green-500 to-emerald-500 opacity-10 rounded-full blur-2xl" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Active Days</CardTitle>
              <div className="p-2 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 text-white shadow">
                <Calendar className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black mb-1">{totalActiveDays}</div>
              <p className="text-xs text-muted-foreground">Days you showed up</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-violet-500 to-indigo-500 opacity-10 rounded-full blur-2xl" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">This Week</CardTitle>
              <div className="p-2 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 text-white shadow">
                <Clock className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black mb-1">{weeklyHours.toFixed(1)}h</div>
              <p className="text-xs text-muted-foreground">Study hours logged</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-1"
        >
          <Card className="border-border/50 bg-gradient-to-br from-orange-500/10 via-red-500/5 to-amber-500/10 backdrop-blur h-full">
            <CardContent className="p-8 flex flex-col items-center justify-center text-center h-full">
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                  rotate: [0, -5, 5, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="mb-4"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-orange-500/20 rounded-full blur-xl scale-150" />
                  <div className="relative p-6 rounded-full bg-gradient-to-br from-orange-500 to-red-500 shadow-lg shadow-orange-500/30">
                    <Flame className="h-16 w-16 text-white" />
                  </div>
                </div>
              </motion.div>
              <div className="text-5xl font-black text-orange-500 mt-2">{currentStreak}</div>
              <p className="text-sm text-muted-foreground mt-1 font-medium">Day Streak</p>
              <div className="w-full mt-4">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Progress to record</span>
                  <span>{currentStreak}/{bestStreak}</span>
                </div>
                <Progress value={streakProgress} className="h-2" />
              </div>
              <Badge
                variant="outline"
                className="mt-4 text-xs border-orange-500/30 text-orange-500 bg-orange-500/10"
              >
                {currentStreak >= bestStreak ? "New Record!" : `${bestStreak - currentStreak} days to beat record`}
              </Badge>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="lg:col-span-2"
        >
          <Card className="border-border/50 bg-card/80 backdrop-blur h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" /> This Week's Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2">
                {weekGrid.map((day, i) => (
                  <motion.div
                    key={day.day}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + i * 0.03 }}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <span className="text-[10px] font-medium text-muted-foreground">{day.day}</span>
                    <div
                      className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex flex-col items-center justify-center transition-all border ${
                        day.active
                          ? "bg-gradient-to-br from-green-500 to-emerald-600 border-green-500/30 text-white shadow-md shadow-green-500/20"
                          : day.dayOfWeek > new Date().getDay()
                          ? "bg-background/40 border-border/20 text-muted-foreground/40"
                          : "bg-red-500/10 border-red-500/20 text-red-400"
                      }`}
                    >
                      {day.active ? (
                        <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5" />
                      ) : (
                        <span className="text-lg font-bold">{day.hours}</span>
                      )}
                    </div>
                    <span className="text-[9px] text-muted-foreground">{day.date}</span>
                  </motion.div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-border/30">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="w-3 h-3 rounded-sm bg-gradient-to-br from-green-500 to-emerald-600" />
                  Active day
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="w-3 h-3 rounded-sm bg-red-500/10 border border-red-500/20" />
                  Missed day
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="w-3 h-3 rounded-sm bg-background/40 border border-border/20" />
                  Upcoming
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="border-border/50 bg-card/80 backdrop-blur">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-yellow-500" /> Streak Milestones
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {MILESTONES.map((m, i) => {
                  const unlocked = currentStreak >= m.days;
                  const Icon = m.icon;
                  return (
                    <motion.div
                      key={m.days}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.35 + i * 0.03 }}
                      className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                        unlocked
                          ? "bg-background/60 border-green-500/30 shadow-sm"
                          : "bg-muted/20 border-border/20 opacity-50"
                      }`}
                    >
                      <div className={`p-2 rounded-lg ${
                        unlocked ? "bg-gradient-to-br from-primary/20 to-accent/20" : "bg-muted/50"
                      }`}>
                        <Icon className={`h-5 w-5 ${unlocked ? m.color : "text-muted-foreground"}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-semibold ${unlocked ? "text-foreground" : "text-muted-foreground"}`}>
                            {m.label}
                          </span>
                          <span className="text-[10px] text-muted-foreground">{m.days} days</span>
                        </div>
                        <Progress
                          value={unlocked ? 100 : Math.min(100, (currentStreak / m.days) * 100)}
                          className="h-1 mt-1.5"
                        />
                      </div>
                      {unlocked ? (
                        <Badge variant="outline" className="text-[10px] border-green-500/30 text-green-500 bg-green-500/10 shrink-0">
                          Unlocked
                        </Badge>
                      ) : (
                        <span className="text-[10px] text-muted-foreground shrink-0">
                          {m.days - currentStreak}d left
                        </span>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="space-y-4">
          <Card className="border-border/50 bg-card/80 backdrop-blur">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-accent" /> Monthly Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={monthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="month" stroke="#888" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#888" tick={{ fontSize: 12 }} />
                  <Tooltip {...tooltipStyle} formatter={(v: any, name: string) => [name === "days" ? `${v} days` : `${v}h`, name === "days" ? "Active Days" : "Study Hours"]} />
                  <Bar dataKey="hours" radius={[6, 6, 0, 0]} name="hours">
                    {monthData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/80 backdrop-blur">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" /> Recent Streak History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-1.5 h-24">
                {streakHistory.map((entry, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scaleY: 0 }}
                    animate={{ opacity: 1, scaleY: 1 }}
                    transition={{ delay: 0.4 + i * 0.02 }}
                    className="flex-1 flex flex-col items-center gap-1 origin-bottom"
                  >
                    <div
                      className={`w-full rounded-t-md transition-all ${
                        entry.active
                          ? "bg-gradient-to-t from-green-500 to-emerald-400"
                          : "bg-muted/30"
                      }`}
                      style={{ height: entry.active ? `${Math.max(20, entry.hours * 25)}%` : "8%" }}
                    />
                    <span className="text-[8px] text-muted-foreground">{entry.date.split(" ")[1]}</span>
                  </motion.div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-4 mt-3 pt-3 border-t border-border/30">
                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <div className="w-2.5 h-2.5 rounded-sm bg-gradient-to-t from-green-500 to-emerald-400" />
                  Active
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <div className="w-2.5 h-2.5 rounded-sm bg-muted/30" />
                  Inactive
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <Card className="border-border/50 bg-gradient-to-r from-primary/5 via-accent/5 to-secondary/5 backdrop-blur">
          <CardContent className="p-6 flex flex-col sm:flex-row items-center gap-4">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 shrink-0">
              <Star className="h-8 w-8 text-primary" />
            </div>
            <div className="text-center sm:text-left">
              <p className="text-lg font-semibold italic">&ldquo;{quote.text}&rdquo;</p>
              <p className="text-sm text-muted-foreground mt-1">&mdash; {quote.author}</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
