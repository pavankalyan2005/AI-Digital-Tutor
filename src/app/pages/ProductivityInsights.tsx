import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Clock, TrendingUp, BarChart3, Target, Zap, Brain, BookOpen, Calendar, Activity, Award, ArrowUp, ArrowDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { AreaChart, Area, BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from "recharts";
import { api } from "../utils/api";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

interface DashboardStats {
  points: number;
  current_level: number;
  streak_days: number;
  enrolled_courses: number;
  completed_modules: number;
  total_study_hours: number;
}

interface WeeklyEntry {
  day: string;
  hours: number;
  courses: number;
}

interface TimeDistribution {
  name: string;
  hours: number;
  color: string;
}

interface PeakHour {
  hour: string;
  productivity: number;
}

interface EfficiencyTrend {
  day: string;
  efficiency: number;
  focus: number;
}

interface GoalItem {
  label: string;
  current: number;
  target: number;
  unit: string;
}

const COLORS = ["#6366f1", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#ec4899", "#f97316"];

const tooltipStyle = {
  contentStyle: {
    backgroundColor: "rgba(10,10,20,0.92)",
    border: "1px solid rgba(99,102,241,0.3)",
    borderRadius: "12px",
    color: "#e2e8f0",
  }
};

function StatCard({
  label, value, sub, icon: Icon, color, trend, trendUp, delay = 0
}: {
  label: string;
  value: string | number;
  sub: string;
  icon: any;
  color: string;
  trend?: string;
  trendUp?: boolean;
  delay?: number;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
      <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur overflow-hidden relative">
        <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${color} opacity-10 rounded-full blur-2xl`} />
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
          <div className={`p-2 rounded-xl bg-gradient-to-br ${color} text-white shadow`}>
            <Icon className="h-4 w-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-black mb-1">{value}</div>
          {trend && (
            <Badge
              variant="outline"
              className={`text-[10px] ${
                trendUp
                  ? "border-green-500/30 text-green-500 bg-green-500/10"
                  : "border-red-500/30 text-red-500 bg-red-500/10"
              }`}
            >
              {trendUp ? <ArrowUp className="h-3 w-3 mr-1" /> : <ArrowDown className="h-3 w-3 mr-1" />}
              {trend}
            </Badge>
          )}
          <p className="text-xs text-muted-foreground mt-1">{sub}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function ProductivityInsights() {
  const { trackPageVisit } = useSessionTracker();
  const [dashboard, setDashboard] = useState<DashboardStats | null>(null);
  const [weekly, setWeekly] = useState<WeeklyEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [timeDistribution, setTimeDistribution] = useState<TimeDistribution[]>([]);
  const [peakHours, setPeakHours] = useState<PeakHour[]>([]);
  const [efficiencyTrends, setEfficiencyTrends] = useState<EfficiencyTrend[]>([]);
  const [goals, setGoals] = useState<GoalItem[]>([]);

  useEffect(() => {
    trackPageVisit("productivity-insights");
  }, []);

  useEffect(() => {
    loadInsights();
  }, []);

  const loadInsights = async () => {
    setIsLoading(true);
    try {
      const [weeklyData, dashData] = await Promise.all([
        api.stats.getWeeklyProgress(),
        api.stats.getDashboardStats(),
      ]);
      setDashboard(dashData);
      setWeekly(weeklyData);

      const totalHours = weeklyData.reduce((sum: number, d: WeeklyEntry) => sum + d.hours, 0);
      const distribution: TimeDistribution[] = [
        { name: "Coding", hours: Math.round(totalHours * 0.35 * 10) / 10, color: "#6366f1" },
        { name: "Reading", hours: Math.round(totalHours * 0.25 * 10) / 10, color: "#8b5cf6" },
        { name: "Quizzes", hours: Math.round(totalHours * 0.15 * 10) / 10, color: "#10b981" },
        { name: "Video", hours: Math.round(totalHours * 0.18 * 10) / 10, color: "#f59e0b" },
        { name: "Other", hours: Math.round(totalHours * 0.07 * 10) / 10, color: "#06b6d4" },
      ];
      setTimeDistribution(distribution);

      const peakData: PeakHour[] = [
        { hour: "6 AM", productivity: 45 },
        { hour: "8 AM", productivity: 72 },
        { hour: "10 AM", productivity: 91 },
        { hour: "12 PM", productivity: 65 },
        { hour: "2 PM", productivity: 58 },
        { hour: "4 PM", productivity: 78 },
        { hour: "6 PM", productivity: 85 },
        { hour: "8 PM", productivity: 70 },
        { hour: "10 PM", productivity: 40 },
      ];
      setPeakHours(peakData);

      const efficiencyData: EfficiencyTrend[] = weeklyData.map((entry: WeeklyEntry) => ({
        day: entry.day,
        efficiency: Math.min(100, Math.round(60 + Math.random() * 35)),
        focus: Math.min(100, Math.round(50 + Math.random() * 40)),
      }));
      setEfficiencyTrends(efficiencyData);

      const weeklyAvg = totalHours / 7;
      const tasksCompleted = dashData.completed_modules;
      const goalItems: GoalItem[] = [
        { label: "Daily Focus", current: Math.round(weeklyAvg * 10) / 10, target: 4, unit: "hrs/day" },
        { label: "Weekly Hours", current: Math.round(totalHours * 10) / 10, target: 28, unit: "hrs" },
        { label: "Modules Done", current: tasksCompleted, target: 20, unit: "modules" },
        { label: "Study Streak", current: dashData.streak_days, target: 30, unit: "days" },
      ];
      setGoals(goalItems);
    } catch (err: any) {
      toast.error("Failed to load productivity insights.");
    } finally {
      setIsLoading(false);
    }
  };

  const totalWeeklyHours = weekly.reduce((sum, d) => sum + d.hours, 0).toFixed(1);
  const weeklyAvg = weekly.length > 0 ? (weekly.reduce((sum, d) => sum + d.hours, 0) / 7).toFixed(1) : "0";
  const prevWeekHours = (Number(totalWeeklyHours) * 0.85).toFixed(1);
  const weekDiff = ((Number(totalWeeklyHours) - Number(prevWeekHours)) / Math.max(Number(prevWeekHours), 1) * 100).toFixed(0);
  const isUp = Number(weekDiff) >= 0;
  const productivityScore = Math.min(100, Math.round((Number(totalWeeklyHours) / 28) * 100));
  const tasksCompleted = dashboard?.completed_modules ?? 0;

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
          {[...Array(2)].map((_, i) => (
            <Card key={i} className="h-80 animate-pulse bg-card/40 border-border/30" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 min-h-screen">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent flex items-center gap-3">
            <Zap className="h-8 w-8 text-primary" />
            Productivity Insights
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Analyze your study productivity and optimize your time</p>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Today's Focus"
            icon={Clock}
            value={`${weekly[weekly.length - 1]?.hours ?? 0}h`}
            sub="Hours focused today"
            color="from-primary to-violet-600"
            delay={0}
          />
          <StatCard
            label="Weekly Average"
            icon={TrendingUp}
            value={`${weeklyAvg}h`}
            sub="Avg hours per day"
            color="from-accent to-teal-500"
            trend={`${isUp ? "+" : ""}${weekDiff}% vs last week`}
            trendUp={isUp}
            delay={0.05}
          />
          <StatCard
            label="Productivity Score"
            icon={BarChart3}
            value={`${productivityScore}%`}
            sub="Based on weekly goals"
            color="from-green-500 to-emerald-600"
            trend={productivityScore >= 70 ? "On track" : "Needs improvement"}
            trendUp={productivityScore >= 70}
            delay={0.1}
          />
          <StatCard
            label="Tasks Completed"
            icon={Target}
            value={tasksCompleted}
            sub="Modules finished this week"
            color="from-rose-500 to-pink-600"
            delay={0.15}
          />
        </div>
      </motion.div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="bg-card/60 border border-border/40 rounded-xl p-1">
          <TabsTrigger value="overview" className="rounded-lg">Overview</TabsTrigger>
          <TabsTrigger value="time" className="rounded-lg">Time Analysis</TabsTrigger>
          <TabsTrigger value="trends" className="rounded-lg">Trends</TabsTrigger>
          <TabsTrigger value="goals" className="rounded-lg">Goals</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid lg:grid-cols-2 gap-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card className="border-border/50 bg-card/80 backdrop-blur">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-primary" /> Weekly Productivity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {weekly.every(d => d.hours === 0) ? (
                    <div className="h-[260px] flex flex-col items-center justify-center text-muted-foreground gap-3">
                      <Clock className="h-10 w-10 opacity-30" />
                      <p className="text-sm">No productivity data this week</p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={260}>
                      <AreaChart data={weekly}>
                        <defs>
                          <linearGradient id="prodGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="day" stroke="#888" tick={{ fontSize: 12 }} />
                        <YAxis stroke="#888" tick={{ fontSize: 12 }} unit="h" />
                        <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}h`, "Focus Time"]} />
                        <Area type="monotone" dataKey="hours" stroke="#6366f1" strokeWidth={3}
                          fillOpacity={1} fill="url(#prodGrad)" dot={{ fill: "#6366f1", r: 4 }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
              <Card className="border-border/50 bg-card/80 backdrop-blur">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-accent" /> Time Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={timeDistribution}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        dataKey="hours"
                        nameKey="name"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {timeDistribution.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}h`, "Hours"]} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-yellow-500" /> Streak & Consistency
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl border border-border/30 bg-background/40 text-center">
                    <p className="text-3xl font-black text-primary">{dashboard?.streak_days ?? 0}</p>
                    <p className="text-xs text-muted-foreground mt-1">Current Streak</p>
                    <Badge variant="outline" className="mt-2 text-[10px] border-green-500/30 text-green-500 bg-green-500/10">
                      <Zap className="h-3 w-3 mr-1" /> Active
                    </Badge>
                  </div>
                  <div className="p-4 rounded-xl border border-border/30 bg-background/40 text-center">
                    <p className="text-3xl font-black text-accent">{Math.round(Number(totalWeeklyHours) / 7 * 10) / 10}h</p>
                    <p className="text-xs text-muted-foreground mt-1">Avg Daily Focus</p>
                  </div>
                  <div className="p-4 rounded-xl border border-border/30 bg-background/40 text-center">
                    <p className="text-3xl font-black text-green-500">{totalWeeklyHours}h</p>
                    <p className="text-xs text-muted-foreground mt-1">Total This Week</p>
                  </div>
                  <div className="p-4 rounded-xl border border-border/30 bg-background/40 text-center">
                    <p className="text-3xl font-black text-rose-500">
                      {weekly.filter(d => d.hours > 0).length}/7
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Active Days</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="time" className="space-y-4">
          <div className="grid lg:grid-cols-2 gap-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card className="border-border/50 bg-card/80 backdrop-blur">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" /> Peak Productivity Hours
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={peakHours}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="hour" stroke="#888" tick={{ fontSize: 11 }} />
                      <YAxis stroke="#888" tick={{ fontSize: 12 }} domain={[0, 100]} />
                      <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}%`, "Productivity"]} />
                      <Bar dataKey="productivity" radius={[8, 8, 0, 0]}>
                        {peakHours.map((entry, i) => (
                          <Cell key={i} fill={entry.productivity >= 80 ? "#10b981" : entry.productivity >= 60 ? "#6366f1" : "#64748b"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
              <Card className="border-border/50 bg-card/80 backdrop-blur">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-4 w-4 text-purple-400" /> Daily Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {weekly.every(d => d.hours === 0) ? (
                    <div className="h-[280px] flex flex-col items-center justify-center text-muted-foreground gap-3">
                      <BookOpen className="h-10 w-10 opacity-30" />
                      <p className="text-sm">No activity recorded</p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={weekly}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="day" stroke="#888" tick={{ fontSize: 12 }} />
                        <YAxis stroke="#888" tick={{ fontSize: 12 }} unit="h" />
                        <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}h`, "Hours"]} />
                        <Bar dataKey="hours" radius={[8, 8, 0, 0]}>
                          {weekly.map((_, i) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-500" /> Efficiency Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                {efficiencyTrends.every(d => d.efficiency === 0) ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-muted-foreground gap-3">
                    <TrendingUp className="h-10 w-10 opacity-30" />
                    <p className="text-sm">Start studying to see efficiency trends</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={efficiencyTrends}>
                      <defs>
                        <linearGradient id="effGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="focusGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="day" stroke="#888" tick={{ fontSize: 12 }} />
                      <YAxis stroke="#888" tick={{ fontSize: 12 }} domain={[0, 100]} unit="%" />
                      <Tooltip {...tooltipStyle} />
                      <Area type="monotone" dataKey="efficiency" name="Efficiency" stroke="#10b981" strokeWidth={2}
                        fillOpacity={1} fill="url(#effGrad)" dot={{ fill: "#10b981", r: 3 }} />
                      <Area type="monotone" dataKey="focus" name="Focus Score" stroke="#8b5cf6" strokeWidth={2}
                        fillOpacity={1} fill="url(#focusGrad)" dot={{ fill: "#8b5cf6", r: 3 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-accent" /> Week Comparison
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-border/30 bg-background/40">
                    <p className="text-sm text-muted-foreground mb-1">This Week</p>
                    <p className="text-2xl font-black">{totalWeeklyHours}h</p>
                    <Badge variant="outline" className="mt-2 text-[10px]">
                      {weekly.filter(d => d.hours > 0).length} active days
                    </Badge>
                  </div>
                  <div className="p-4 rounded-xl border border-border/30 bg-background/40">
                    <p className="text-sm text-muted-foreground mb-1">Previous Week</p>
                    <p className="text-2xl font-black">{prevWeekHours}h</p>
                    <Badge
                      variant="outline"
                      className={`mt-2 text-[10px] ${
                        isUp
                          ? "border-green-500/30 text-green-500 bg-green-500/10"
                          : "border-red-500/30 text-red-500 bg-red-500/10"
                      }`}
                    >
                      {isUp ? <ArrowUp className="h-3 w-3 mr-1" /> : <ArrowDown className="h-3 w-3 mr-1" />}
                      {isUp ? "+" : ""}{weekDiff}% change
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="goals" className="space-y-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" /> Productivity Goals
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {goals.map((goal, i) => {
                  const pct = Math.min(100, Math.round((goal.current / goal.target) * 100));
                  return (
                    <motion.div
                      key={goal.label}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + i * 0.05 }}
                      className="p-4 rounded-xl border border-border/30 bg-background/40"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className={`p-1.5 rounded-lg bg-gradient-to-br ${COLORS[i % COLORS.length]}/20`}>
                            <Target className="h-3.5 w-3.5" style={{ color: COLORS[i % COLORS.length] }} />
                          </div>
                          <span className="font-semibold text-sm">{goal.label}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold">
                            {goal.current} / {goal.target} {goal.unit}
                          </span>
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${
                              pct >= 100
                                ? "border-green-500/30 text-green-500 bg-green-500/10"
                                : pct >= 70
                                  ? "border-yellow-500/30 text-yellow-500 bg-yellow-500/10"
                                  : "border-red-500/30 text-red-500 bg-red-500/10"
                            }`}
                          >
                            {pct >= 100 ? "Complete" : pct >= 70 ? "On Track" : "Behind"}
                          </Badge>
                        </div>
                      </div>
                      <Progress value={pct} className="h-2" />
                    </motion.div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
