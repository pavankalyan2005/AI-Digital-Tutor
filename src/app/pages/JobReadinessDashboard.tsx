import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";
import {
  Target, TrendingUp, AlertTriangle, CheckCircle2, BookOpen,
  Code, Brain, Award, ArrowRight, Star, Zap, Shield
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell
} from "recharts";
import { api } from "../utils/api";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

interface ProgressData {
  total_hours: number;
  total_courses: number;
  streak_days: number;
  completion_rate: number;
  weekly_change: number;
  skills_learned: number;
  projects_completed: number;
  quizzes_passed: number;
}

interface SkillEntry {
  skill: string;
  score: number;
  completed: number;
  total: number;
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

const COLORS = ["#6366f1", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#ec4899", "#f97316"];

const tooltipStyle = {
  contentStyle: {
    backgroundColor: "rgba(10,10,20,0.92)",
    border: "1px solid rgba(99,102,241,0.3)",
    borderRadius: "12px",
    color: "#e2e8f0",
  }
};

const REQUIRED_LEVELS: Record<string, number> = {
  JavaScript: 85, Python: 80, React: 82, "Data Structures": 78,
  Algorithms: 75, "System Design": 70, SQL: 72, Git: 80,
  TypeScript: 76, "REST APIs": 74, Docker: 65, "Cloud Computing": 68,
};

const TIMELINE_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

export function JobReadinessDashboard() {
  const navigate = useNavigate();
  useSessionTracker("job-readiness-dashboard");
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [skills, setSkills] = useState<SkillEntry[]>([]);
  const [dashStats, setDashStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    try {
      const [progressData, skillData, statsData] = await Promise.all([
        api.stats.getProgress(),
        api.stats.getSkillDistribution(),
        api.stats.getDashboardStats(),
      ]);
      setProgress(progressData);
      setSkills(skillData);
      setDashStats(statsData);
    } catch (err: any) {
      toast.error("Failed to load job readiness data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const readinessScore = Math.min(100, Math.round(
    ((progress?.completion_rate ?? 0) * 0.3 +
      (progress?.projects_completed ?? 0) * 8 +
      (progress?.quizzes_passed ?? 0) * 5 +
      (progress?.total_courses ?? 0) * 4 +
      (progress?.streak_days ?? 0) * 2 +
      (progress?.skills_learned ?? 0) * 3)
  ));

  const techSkills = Math.min(100, Math.round(
    ((progress?.skills_learned ?? 0) * 10 + (progress?.quizzes_passed ?? 0) * 8 + (progress?.total_hours ?? 0) * 0.5)
  ));

  const problemSolving = Math.min(100, Math.round(
    ((progress?.quizzes_passed ?? 0) * 12 + (progress?.projects_completed ?? 0) * 10 + (progress?.completion_rate ?? 0) * 0.4)
  ));

  const communication = Math.min(100, Math.round(
    ((progress?.projects_completed ?? 0) * 15 + (progress?.total_courses ?? 0) * 5 + (progress?.streak_days ?? 0) * 3)
  ));

  const projectScore = Math.min(100, Math.round(
    ((progress?.projects_completed ?? 0) * 20 + (progress?.total_hours ?? 0) * 0.8)
  ));

  const peerAverage = 52;
  const industryMatch = Math.min(100, Math.round(readinessScore * 0.85 + 10));

  const radarData = skills.slice(0, 8).map(s => ({
    skill: s.skill,
    current: s.score,
    required: REQUIRED_LEVELS[s.skill] ?? Math.round(60 + Math.random() * 25),
  }));

  const skillGaps = skills
    .filter(s => REQUIRED_LEVELS[s.skill] !== undefined || s.score < 80)
    .map(s => ({
      skill: s.skill,
      current: s.score,
      required: REQUIRED_LEVELS[s.skill] ?? Math.min(100, s.score + 15),
      gap: Math.max(0, (REQUIRED_LEVELS[s.skill] ?? Math.min(100, s.score + 15)) - s.score),
    }))
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 6);

  const recommendations = [
    {
      type: "course" as const,
      title: "Complete React Advanced Patterns",
      desc: "Strengthen your frontend architecture skills",
      icon: BookOpen,
      color: "from-blue-500 to-cyan-500",
      impact: "+8 readiness",
    },
    {
      type: "project" as const,
      title: "Build a Full-Stack Portfolio Project",
      desc: "Demonstrate end-to-end development capabilities",
      icon: Code,
      color: "from-purple-500 to-pink-500",
      impact: "+12 readiness",
    },
    {
      type: "practice" as const,
      title: "Solve 20 Algorithm Challenges",
      desc: "Improve problem-solving and coding speed",
      icon: Brain,
      color: "from-green-500 to-emerald-500",
      impact: "+10 readiness",
    },
    {
      type: "course" as const,
      title: "Learn System Design Fundamentals",
      desc: "Essential for senior-level interviews",
      icon: Shield,
      color: "from-orange-500 to-red-500",
      impact: "+9 readiness",
    },
    {
      type: "practice" as const,
      title: "Practice Mock Interviews Weekly",
      desc: "Build confidence and communication skills",
      icon: Star,
      color: "from-yellow-500 to-amber-500",
      impact: "+6 readiness",
    },
    {
      type: "project" as const,
      title: "Contribute to Open Source",
      desc: "Show collaboration and real-world code experience",
      icon: Zap,
      color: "from-indigo-500 to-violet-500",
      impact: "+7 readiness",
    },
  ];

  const breakdownItems = [
    { label: "Technical Skills", value: techSkills, icon: Code, color: "from-blue-500 to-cyan-500" },
    { label: "Problem Solving", value: problemSolving, icon: Brain, color: "from-purple-500 to-pink-500" },
    { label: "Communication", value: communication, icon: Award, color: "from-green-500 to-emerald-500" },
    { label: "Projects", value: projectScore, icon: Target, color: "from-orange-500 to-red-500" },
  ];

  const timelineData = TIMELINE_MONTHS.map((month, i) => ({
    month,
    score: Math.min(100, Math.round(
      Math.max(10, readinessScore - 30 + i * 10 + Math.round(Math.random() * 5))
    )),
  }));

  const nextSteps = [
    { step: "Complete at least 2 more course modules this week", done: (progress?.completed_modules ?? 0) >= 2 },
    { step: "Solve 5 coding challenges to boost problem-solving score", done: (progress?.quizzes_passed ?? 0) >= 5 },
    { step: "Build one mini-project and add to portfolio", done: (progress?.projects_completed ?? 0) >= 1 },
    { step: "Review and fill top 3 identified skill gaps", done: skillGaps.filter(g => g.current >= g.required).length >= 3 },
    { step: "Maintain a 7-day learning streak", done: (progress?.streak_days ?? 0) >= 7 },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  const getScoreGradient = (score: number) => {
    if (score >= 80) return "from-green-500 to-emerald-400";
    if (score >= 60) return "from-yellow-500 to-amber-400";
    return "from-red-500 to-orange-400";
  };

  if (isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6 min-h-screen">
        <div className="h-10 w-64 bg-card/40 rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="h-48 animate-pulse bg-card/40 border-border/30" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 min-h-screen">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-black bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent flex items-center gap-3">
          <Target className="h-8 w-8 text-primary" />
          Job Readiness Dashboard
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Track your career readiness and identify areas for improvement
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-1"
        >
          <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur overflow-hidden relative h-full">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full blur-3xl" />
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Overall Readiness</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center pt-0">
              <div className="relative w-48 h-48">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
                  <circle
                    cx="60" cy="60" r="52" fill="none"
                    stroke="url(#scoreGradient)"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={`${(readinessScore / 100) * 327} 327`}
                  />
                  <defs>
                    <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-black bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    {readinessScore}
                  </span>
                  <span className="text-xs text-muted-foreground mt-1">out of 100</span>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <Badge
                  variant="outline"
                  className={`text-xs ${readinessScore >= 70 ? "border-green-500/30 text-green-500 bg-green-500/10" : readinessScore >= 50 ? "border-yellow-500/30 text-yellow-500 bg-yellow-500/10" : "border-red-500/30 text-red-500 bg-red-500/10"}`}
                >
                  {readinessScore >= 70 ? "Ready" : readinessScore >= 50 ? "Almost There" : "Keep Going"}
                </Badge>
                <Badge variant="outline" className="text-xs border-primary/30 text-primary bg-primary/10">
                  +{progress?.weekly_change ?? 0}% this week
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-3 text-center">
                {readinessScore >= 70
                  ? "You're well-prepared for job opportunities!"
                  : "Keep learning to improve your readiness score"}
              </p>
              <Button
                className="mt-4 w-full rounded-xl bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/25"
                onClick={() => toast.success("Keep up the great work!")}
              >
                <Zap className="h-4 w-4 mr-2" />
                Improve Score
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur overflow-hidden h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <TrendingUp className="h-4 w-4 text-primary" />
                Skill Radar — Current vs Required
              </CardTitle>
            </CardHeader>
            <CardContent>
              {radarData.length === 0 ? (
                <div className="h-[300px] flex flex-col items-center justify-center text-muted-foreground gap-3">
                  <Brain className="h-10 w-10 opacity-30" />
                  <p className="text-sm">Complete courses to see your skill radar</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.08)" />
                    <PolarAngleAxis dataKey="skill" stroke="#888" tick={{ fontSize: 11 }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="#555" tickCount={4} />
                    <Radar name="Current" dataKey="current" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
                    <Radar name="Required" dataKey="required" stroke="#10b981" fill="#10b981" fillOpacity={0.15} strokeDasharray="5 5" />
                    <Tooltip {...tooltipStyle} />
                  </RadarChart>
                </ResponsiveContainer>
              )}
              <div className="flex items-center justify-center gap-6 mt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-primary/60" /> Current
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-green-500/60" /> Required
                </span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <AlertTriangle className="h-4 w-4 text-yellow-500" />
                Skill Gap Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {skillGaps.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground text-sm">
                  <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-green-500 opacity-50" />
                  No significant skill gaps identified
                </div>
              ) : (
                skillGaps.map((gap, i) => (
                  <motion.div
                    key={gap.skill}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.05 }}
                    className="space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">{gap.skill}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">
                          {gap.current}% → {gap.required}%
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-[10px] ${gap.gap > 20 ? "border-red-500/30 text-red-400" : "border-yellow-500/30 text-yellow-400"}`}
                        >
                          -{gap.gap}%
                        </Badge>
                      </div>
                    </div>
                    <div className="relative h-2 w-full bg-muted/30 rounded-full overflow-hidden">
                      <div
                        className="absolute left-0 top-0 h-full bg-primary/60 rounded-full transition-all"
                        style={{ width: `${gap.current}%` }}
                      />
                      <div
                        className="absolute left-0 top-0 h-full border-r-2 border-dashed border-yellow-400"
                        style={{ width: `${gap.required}%` }}
                      />
                    </div>
                  </motion.div>
                ))
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <BookOpen className="h-4 w-4 text-blue-500" />
                Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {recommendations.map((rec, i) => {
                const Icon = rec.icon;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.35 + i * 0.04 }}
                  >
                    <div className="group p-3 rounded-xl border border-border/40 bg-background/30 hover:border-primary/40 hover:bg-background/60 transition-all flex items-center gap-3 cursor-pointer">
                      <div className={`p-2 rounded-lg bg-gradient-to-br ${rec.color} text-white shrink-0`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold truncate">{rec.title}</h4>
                          <Badge variant="outline" className="text-[9px] shrink-0 border-green-500/30 text-green-400 bg-green-500/10">
                            {rec.impact}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground truncate">{rec.desc}</p>
                      </div>
                      <ArrowRight className="h-3 w-3 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                    </div>
                  </motion.div>
                );
              })}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Award className="h-4 w-4 text-accent" />
                Readiness Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {breakdownItems.map((item, i) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + i * 0.05 }}
                    className="space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-md bg-gradient-to-br ${item.color} text-white`}>
                          <Icon className="h-3 w-3" />
                        </div>
                        <span className="text-xs font-medium">{item.label}</span>
                      </div>
                      <span className={`text-sm font-black ${getScoreColor(item.value)}`}>
                        {item.value}%
                      </span>
                    </div>
                    <Progress value={item.value} className="h-2" />
                  </motion.div>
                );
              })}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <TrendingUp className="h-4 w-4 text-green-500" />
                Industry Match
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-center">
                <div className="relative w-36 h-36">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                    <circle
                      cx="50" cy="50" r="42" fill="none"
                      stroke={industryMatch >= 70 ? "#10b981" : industryMatch >= 50 ? "#f59e0b" : "#ef4444"}
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={`${(industryMatch / 100) * 264} 264`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-3xl font-black ${getScoreColor(industryMatch)}`}>
                      {industryMatch}%
                    </span>
                    <span className="text-[10px] text-muted-foreground">match</span>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-background/40 border border-border/30">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-primary" />
                    <span className="text-xs font-medium">Your Score</span>
                  </div>
                  <span className="text-sm font-black text-primary">{readinessScore}</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-background/40 border border-border/30">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-accent" />
                    <span className="text-xs font-medium">Peer Average</span>
                  </div>
                  <span className="text-sm font-black text-accent">{peerAverage}</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-background/40 border border-border/30">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-green-500" />
                    <span className="text-xs font-medium">Industry Target</span>
                  </div>
                  <span className="text-sm font-black text-green-500">75</span>
                </div>
              </div>
              <Button
                className="w-full rounded-xl bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/25"
                onClick={() => toast.success("Great progress! Keep pushing forward.")}
              >
                <ArrowRight className="h-4 w-4 mr-2" />
                View Detailed Comparison
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <TrendingUp className="h-4 w-4 text-primary" />
                Readiness Improvement Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={timelineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="month" stroke="#888" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} stroke="#888" tick={{ fontSize: 12 }} />
                  <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}`, "Score"]} />
                  <Bar dataKey="score" radius={[8, 8, 0, 0]}>
                    {timelineData.map((entry, i) => (
                      <Cell key={i} fill={entry.score >= 70 ? "#10b981" : entry.score >= 50 ? "#f59e0b" : "#6366f1"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
          <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                Next Steps
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {nextSteps.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.55 + i * 0.05 }}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                    step.done
                      ? "border-green-500/30 bg-green-500/5"
                      : "border-border/40 bg-background/30"
                  }`}
                >
                  <div className={`shrink-0 ${step.done ? "text-green-500" : "text-muted-foreground"}`}>
                    {step.done ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                  </div>
                  <span className={`text-xs font-medium ${step.done ? "text-green-400 line-through" : ""}`}>
                    {step.step}
                  </span>
                </motion.div>
              ))}
              <div className="pt-2">
                <Button
                  className="w-full rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg shadow-green-500/25"
                  onClick={() => {
                    const pending = nextSteps.filter(s => !s.done).length;
                    toast.success(pending > 0 ? `${pending} steps remaining. You've got this!` : "All steps completed! Amazing work!");
                  }}
                >
                  <Target className="h-4 w-4 mr-2" />
                  {nextSteps.every(s => s.done) ? "All Steps Complete!" : "Track My Progress"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl bg-gradient-to-br ${getScoreGradient(readinessScore)} text-white`}>
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">
                    {readinessScore >= 80 ? "You're job-ready!" : readinessScore >= 60 ? "Almost there!" : "Keep building your skills"}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {readinessScore >= 80
                      ? "Focus on interview prep and portfolio polish"
                      : `Complete ${Math.max(1, 75 - readinessScore)} more readiness points to reach industry standard`}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl border-primary/30 hover:bg-primary/10"
                  onClick={() => toast.success("Mock interview started!")}
                >
                  <Brain className="h-3.5 w-3.5 mr-1.5" />
                  Mock Interview
                </Button>
                <Button
                  size="sm"
                  className="rounded-xl bg-gradient-to-r from-primary to-accent text-white"
                  onClick={() => navigate("/app/skills")}
                >
                  <BookOpen className="h-3.5 w-3.5 mr-1.5" />
                  Explore Courses
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
