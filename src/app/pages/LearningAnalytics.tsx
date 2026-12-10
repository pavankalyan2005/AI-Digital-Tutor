import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { BarChart3, TrendingUp, Clock, Target, Activity, BookOpen, Brain, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  AreaChart, Area, BarChart, Bar, ResponsiveContainer,
  XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend
} from "recharts";
import { api } from "../utils/api";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

interface ProgressStats {
  total_hours: number;
  total_courses: number;
  streak_days: number;
  completion_rate: number;
  weekly_change: number;
}

interface WeeklyEntry {
  day: string;
  hours: number;
  courses: number;
}

interface SkillEntry {
  skill: string;
  score: number;
  hours: number;
}

interface DashboardStats {
  points: number;
  current_level: number;
  streak_days: number;
  enrolled_courses: number;
  completed_modules: number;
  total_study_hours: number;
}

interface CategoryTime {
  name: string;
  hours: number;
  color: string;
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

const DATE_RANGES = [
  { label: "This Week", value: "week" },
  { label: "This Month", value: "month" },
  { label: "All Time", value: "all" },
];

function StatCard({
  label, value, sub, icon: Icon, color, trend, delay = 0
}: {
  label: string;
  value: string | number;
  sub: string;
  icon: any;
  color: string;
  trend?: string;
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
            <Badge variant="outline" className="text-[10px] border-green-500/30 text-green-500 bg-green-500/10">
              <TrendingUp className="h-3 w-3 mr-1" />
              {trend}
            </Badge>
          )}
          <p className="text-xs text-muted-foreground mt-1">{sub}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function LearningAnalytics() {
  const { trackPageVisit } = useSessionTracker();
  const [stats, setStats] = useState<ProgressStats | null>(null);
  const [weekly, setWeekly] = useState<WeeklyEntry[]>([]);
  const [skills, setSkills] = useState<SkillEntry[]>([]);
  const [dashboard, setDashboard] = useState<DashboardStats | null>(null);
  const [categoryTime, setCategoryTime] = useState<CategoryTime[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState("week");

  useEffect(() => {
    trackPageVisit("learning-analytics");
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [dateRange]);

  const loadAnalytics = async () => {
    setIsLoading(true);
    try {
      const [progressData, weeklyData, skillData, dashData] = await Promise.all([
        api.stats.getProgress(),
        api.stats.getWeeklyProgress(),
        api.stats.getSkillDistribution(),
        api.stats.getDashboardStats(),
      ]);
      setStats(progressData);
      setWeekly(weeklyData);
      setSkills(skillData);
      setDashboard(dashData);

      const categories: CategoryTime[] = skillData
        .filter((s: SkillEntry) => s.hours > 0)
        .map((s: SkillEntry, i: number) => ({
          name: s.skill,
          hours: s.hours,
          color: COLORS[i % COLORS.length],
        }));
      setCategoryTime(categories);
    } catch (err: any) {
      toast.error("Failed to load analytics data.");
    } finally {
      setIsLoading(false);
    }
  };

  const totalWeeklyHours = weekly.reduce((sum, d) => sum + d.hours, 0).toFixed(1);
  const totalSkillHours = skills.reduce((sum, s) => sum + s.hours, 0).toFixed(1);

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
            <BarChart3 className="h-8 w-8 text-primary" />
            Learning Analytics
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Deep insights into your learning journey</p>
        </div>
        <div className="flex items-center gap-2">
          {DATE_RANGES.map((range) => (
            <button
              key={range.value}
              onClick={() => setDateRange(range.value)}
              className={`px-3 py-1.5 text-xs rounded-lg border transition-all ${
                dateRange === range.value
                  ? "bg-primary text-white border-primary"
                  : "border-border/40 text-muted-foreground hover:bg-card/60"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0 }}
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Study Hours"
            icon={Clock}
            value={`${dashboard?.total_study_hours ?? stats?.total_hours ?? 0}h`}
            sub={`${totalWeeklyHours}h this week`}
            color="from-primary to-violet-600"
            trend={stats?.weekly_change ? `+${stats.weekly_change}%` : undefined}
            delay={0}
          />
          <StatCard
            label="Courses Enrolled"
            icon={BookOpen}
            value={dashboard?.enrolled_courses ?? stats?.total_courses ?? 0}
            sub={`${dashboard?.completed_modules ?? 0} modules completed`}
            color="from-accent to-teal-500"
            delay={0.05}
          />
          <StatCard
            label="Study Streak"
            icon={Target}
            value={`${dashboard?.streak_days ?? stats?.streak_days ?? 0} days`}
            sub="Keep your streak alive"
            color="from-rose-500 to-pink-600"
            delay={0.1}
          />
          <StatCard
            label="Completion Rate"
            icon={Activity}
            value={`${stats?.completion_rate ?? 0}%`}
            sub="Overall course completion"
            color="from-green-500 to-emerald-600"
            delay={0.15}
          />
        </div>
      </motion.div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="bg-card/60 border border-border/40 rounded-xl p-1">
          <TabsTrigger value="overview" className="rounded-lg">Overview</TabsTrigger>
          <TabsTrigger value="skills" className="rounded-lg">Skills</TabsTrigger>
          <TabsTrigger value="time" className="rounded-lg">Time</TabsTrigger>
          <TabsTrigger value="trends" className="rounded-lg">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid lg:grid-cols-2 gap-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card className="border-border/50 bg-card/80 backdrop-blur">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-primary" /> Weekly Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {weekly.every(d => d.hours === 0) ? (
                    <div className="h-[260px] flex flex-col items-center justify-center text-muted-foreground gap-3">
                      <Clock className="h-10 w-10 opacity-30" />
                      <p className="text-sm">No activity recorded this week</p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={260}>
                      <AreaChart data={weekly}>
                        <defs>
                          <linearGradient id="hoursGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="day" stroke="#888" tick={{ fontSize: 12 }} />
                        <YAxis stroke="#888" tick={{ fontSize: 12 }} unit="h" />
                        <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}h`, "Study Time"]} />
                        <Area type="monotone" dataKey="hours" stroke="#6366f1" strokeWidth={3}
                          fillOpacity={1} fill="url(#hoursGrad)" dot={{ fill: "#6366f1", r: 4 }} />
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
                    <Activity className="h-4 w-4 text-accent" /> Skill Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {skills.length === 0 ? (
                    <div className="h-[260px] flex flex-col items-center justify-center text-muted-foreground gap-3">
                      <Brain className="h-10 w-10 opacity-30" />
                      <p className="text-sm">No skill data yet</p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={skills}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="skill" stroke="#888" tick={{ fontSize: 11 }} />
                        <YAxis stroke="#888" tick={{ fontSize: 12 }} />
                        <Tooltip {...tooltipStyle} formatter={(v: any) => [v, "Score"]} />
                        <Bar dataKey="score" radius={[8, 8, 0, 0]}>
                          {skills.map((_, i) => (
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

        <TabsContent value="skills" className="space-y-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-4 w-4 text-purple-400" /> Skill Proficiency
                </CardTitle>
              </CardHeader>
              <CardContent>
                {skills.length === 0 ? (
                  <div className="h-[320px] flex flex-col items-center justify-center text-muted-foreground gap-3">
                    <Target className="h-10 w-10 opacity-30" />
                    <p className="text-sm">Enroll in a course to start tracking skills</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {skills.map((skill, i) => (
                      <motion.div
                        key={skill.skill}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-center gap-4 p-3 rounded-xl border border-border/30 bg-background/40"
                      >
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                          <Brain className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold text-sm">{skill.skill}</span>
                            <Badge variant="outline" className="text-[10px]">
                              {skill.score}%
                            </Badge>
                          </div>
                          <div className="h-2 bg-muted/30 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${skill.score}%` }}
                              transition={{ delay: 0.3 + i * 0.05, duration: 0.6 }}
                              className="h-full rounded-full"
                              style={{ backgroundColor: COLORS[i % COLORS.length] }}
                            />
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-1">{skill.hours}h invested</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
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
                    <Clock className="h-4 w-4 text-primary" /> Daily Study Hours
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {weekly.every(d => d.hours === 0) ? (
                    <div className="h-[280px] flex flex-col items-center justify-center text-muted-foreground gap-3">
                      <Clock className="h-10 w-10 opacity-30" />
                      <p className="text-sm">No study hours recorded</p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={weekly}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="day" stroke="#888" tick={{ fontSize: 12 }} />
                        <YAxis stroke="#888" tick={{ fontSize: 12 }} unit="h" />
                        <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}h`, "Hours"]} />
                        <Bar dataKey="hours" fill="#8b5cf6" radius={[8, 8, 0, 0]}>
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

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
              <Card className="border-border/50 bg-card/80 backdrop-blur">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-accent" /> Time by Category
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {categoryTime.length === 0 ? (
                    <div className="h-[280px] flex flex-col items-center justify-center text-muted-foreground gap-3">
                      <BookOpen className="h-10 w-10 opacity-30" />
                      <p className="text-sm">No category data yet</p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie
                          data={categoryTime}
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          dataKey="hours"
                          nameKey="name"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          labelLine={false}
                        >
                          {categoryTime.map((entry, i) => (
                            <Cell key={i} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}h`, "Hours"]} />
                        <Legend />
                      </PieChart>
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
                  <TrendingUp className="h-4 w-4 text-green-500" /> Weekly Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                {weekly.every(d => d.hours === 0) ? (
                  <div className="h-[300px] flex flex-col items-center justify-center text-muted-foreground gap-3">
                    <TrendingUp className="h-10 w-10 opacity-30" />
                    <p className="text-sm">Start learning to see your trends</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={weekly}>
                      <defs>
                        <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="coursesGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="day" stroke="#888" tick={{ fontSize: 12 }} />
                      <YAxis stroke="#888" tick={{ fontSize: 12 }} />
                      <Tooltip {...tooltipStyle} />
                      <Legend />
                      <Area type="monotone" dataKey="hours" name="Study Hours" stroke="#10b981" strokeWidth={2}
                        fillOpacity={1} fill="url(#trendGrad)" />
                      <Area type="monotone" dataKey="courses" name="Courses Accessed" stroke="#f59e0b" strokeWidth={2}
                        fillOpacity={1} fill="url(#coursesGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
