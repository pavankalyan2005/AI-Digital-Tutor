import { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  BarChart3, TrendingUp, Target, Brain, Clock, CheckCircle2,
  AlertTriangle, Star, Award, ArrowUp, ArrowDown, Calendar
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip,
  CartesianGrid, LineChart, Line, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts";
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

interface InterviewRecord {
  id: number;
  date: string;
  type: string;
  role: string;
  score: number;
  feedback: string;
  duration: string;
  questionsAnswered: number;
  correctAnswers: number;
}

interface SkillRadar {
  skill: string;
  score: number;
  fullMark: number;
}

interface CategoryScore {
  category: string;
  score: number;
  peerAvg: number;
}

interface ScoreTrend {
  date: string;
  score: number;
}

interface ImprovementTip {
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
}

const mockInterviewHistory: InterviewRecord[] = [
  { id: 1, date: "Aug 24, 2026", type: "Technical", role: "Frontend Developer", score: 82, feedback: "Strong React knowledge, improve on system design questions.", duration: "45 min", questionsAnswered: 12, correctAnswers: 10 },
  { id: 2, date: "Aug 22, 2026", type: "Behavioral", role: "Team Lead", score: 75, feedback: "Good examples, work on structuring answers with STAR method.", duration: "35 min", questionsAnswered: 8, correctAnswers: 6 },
  { id: 3, date: "Aug 20, 2026", type: "Technical", role: "Full Stack Developer", score: 88, feedback: "Excellent coding skills, minor optimization missed.", duration: "50 min", questionsAnswered: 15, correctAnswers: 13 },
  { id: 4, date: "Aug 18, 2026", type: "Behavioral", role: "Product Manager", score: 70, feedback: "Needs better conflict resolution examples.", duration: "30 min", questionsAnswered: 7, correctAnswers: 5 },
  { id: 5, date: "Aug 15, 2026", type: "Technical", role: "Backend Developer", score: 91, feedback: "Outstanding API design and database knowledge.", duration: "55 min", questionsAnswered: 14, correctAnswers: 13 },
  { id: 6, date: "Aug 13, 2026", type: "Communication", role: "Client Consultant", score: 78, feedback: "Clear explanations, improve on handling tough questions.", duration: "40 min", questionsAnswered: 10, correctAnswers: 8 },
  { id: 7, date: "Aug 10, 2026", type: "Technical", role: "DevOps Engineer", score: 85, feedback: "Good CI/CD knowledge, expand on cloud architecture.", duration: "45 min", questionsAnswered: 11, correctAnswers: 9 },
  { id: 8, date: "Aug 8, 2026", type: "Behavioral", role: "Software Engineer", score: 72, feedback: "Good energy, improve on quantifying achievements.", duration: "30 min", questionsAnswered: 8, correctAnswers: 6 },
];

const mockScoreTrend: ScoreTrend[] = [
  { date: "Aug 8", score: 72 },
  { date: "Aug 10", score: 85 },
  { date: "Aug 13", score: 85 },
  { date: "Aug 15", score: 91 },
  { date: "Aug 18", score: 70 },
  { date: "Aug 20", score: 88 },
  { date: "Aug 22", score: 75 },
  { date: "Aug 24", score: 82 },
];

const mockSkillRadar: SkillRadar[] = [
  { skill: "Problem Solving", score: 82, fullMark: 100 },
  { skill: "Communication", score: 76, fullMark: 100 },
  { skill: "Technical Knowledge", score: 88, fullMark: 100 },
  { skill: "Code Quality", score: 85, fullMark: 100 },
  { skill: "Time Management", score: 71, fullMark: 100 },
];

const mockCategoryScores: CategoryScore[] = [
  { category: "Technical", score: 86, peerAvg: 72 },
  { category: "Behavioral", score: 72, peerAvg: 68 },
  { category: "Communication", score: 78, peerAvg: 70 },
];

const mockTips: ImprovementTip[] = [
  { title: "Practice System Design", description: "Your system design answers need more depth. Focus on scalability patterns and trade-offs.", priority: "high" },
  { title: "Use STAR Method", description: "Structure behavioral answers using Situation, Task, Action, Result for clearer responses.", priority: "high" },
  { title: "Time Management", description: "You spent too long on easier questions. Practice allocating time per question.", priority: "medium" },
  { title: "Quantify Achievements", description: "Include metrics and numbers in your answers to make them more impactful.", priority: "medium" },
  { title: "Handle Follow-ups", description: "Practice answering follow-up questions confidently without restarting your explanation.", priority: "low" },
];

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

export function InterviewAnalytics() {
  const { trackPageVisit } = useSessionTracker();
  const [history] = useState<InterviewRecord[]>(mockInterviewHistory);
  const [skillRadar] = useState<SkillRadar[]>(mockSkillRadar);
  const [categoryScores] = useState<CategoryScore[]>(mockCategoryScores);
  const [scoreTrend] = useState<ScoreTrend[]>(mockScoreTrend);
  const [tips] = useState<ImprovementTip[]>(mockTips);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    trackPageVisit("interview-analytics");
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      toast.success("Interview analytics loaded successfully");
    }
  }, [isLoading]);

  const totalInterviews = history.length;
  const averageScore = Math.round(history.reduce((sum, r) => sum + r.score, 0) / history.length);
  const bestScore = Math.max(...history.map(r => r.score));
  const firstHalf = history.slice(Math.floor(history.length / 2));
  const secondHalf = history.slice(0, Math.floor(history.length / 2));
  const firstAvg = firstHalf.reduce((s, r) => s + r.score, 0) / firstHalf.length;
  const secondAvg = secondHalf.reduce((s, r) => s + r.score, 0) / secondHalf.length;
  const improvementPct = Math.round(((secondAvg - firstAvg) / firstAvg) * 100);
  const peerAverage = 68;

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
            Interview Analytics
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Track your mock interview performance and growth</p>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Interviews"
            icon={BarChart3}
            value={totalInterviews}
            sub="Mock interviews completed"
            color="from-primary to-violet-600"
            delay={0}
          />
          <StatCard
            label="Average Score"
            icon={TrendingUp}
            value={`${averageScore}%`}
            sub="Across all interviews"
            color="from-accent to-teal-500"
            trend={`${improvementPct >= 0 ? "+" : ""}${improvementPct}% improvement`}
            trendUp={improvementPct >= 0}
            delay={0.05}
          />
          <StatCard
            label="Best Score"
            icon={Award}
            value={`${bestScore}%`}
            sub="Your highest score achieved"
            color="from-yellow-500 to-orange-500"
            delay={0.1}
          />
          <StatCard
            label="Improvement"
            icon={Target}
            value={`${improvementPct >= 0 ? "+" : ""}${improvementPct}%`}
            sub="Compared to first half"
            color="from-green-500 to-emerald-600"
            trend={improvementPct >= 0 ? "Trending up" : "Needs work"}
            trendUp={improvementPct >= 0}
            delay={0.15}
          />
        </div>
      </motion.div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="bg-card/60 border border-border/40 rounded-xl p-1">
          <TabsTrigger value="overview" className="rounded-lg">Overview</TabsTrigger>
          <TabsTrigger value="history" className="rounded-lg">History</TabsTrigger>
          <TabsTrigger value="skills" className="rounded-lg">Skills</TabsTrigger>
          <TabsTrigger value="tips" className="rounded-lg">Tips</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid lg:grid-cols-2 gap-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card className="border-border/50 bg-card/80 backdrop-blur">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-primary" /> Score Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={scoreTrend}>
                      <defs>
                        <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="date" stroke="#888" tick={{ fontSize: 11 }} />
                      <YAxis stroke="#888" tick={{ fontSize: 12 }} domain={[50, 100]} unit="%" />
                      <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}%`, "Score"]} />
                      <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3}
                        dot={{ fill: "#6366f1", r: 5, strokeWidth: 2, stroke: "#fff" }}
                        activeDot={{ r: 7 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
              <Card className="border-border/50 bg-card/80 backdrop-blur">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-accent" /> Category Performance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={categoryScores} barGap={4}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="category" stroke="#888" tick={{ fontSize: 12 }} />
                      <YAxis stroke="#888" tick={{ fontSize: 12 }} domain={[0, 100]} unit="%" />
                      <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}%`, ""]} />
                      <Bar dataKey="score" name="Your Score" fill="#6366f1" radius={[8, 8, 0, 0]} />
                      <Bar dataKey="peerAvg" name="Peer Average" fill="#334155" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-4 w-4 text-purple-400" /> Peer Comparison
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {categoryScores.map((cat, i) => {
                    const diff = cat.score - cat.peerAvg;
                    return (
                      <motion.div
                        key={cat.category}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 + i * 0.05 }}
                        className="p-4 rounded-xl border border-border/30 bg-background/40"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-semibold text-sm">{cat.category}</span>
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${
                              diff >= 0
                                ? "border-green-500/30 text-green-500 bg-green-500/10"
                                : "border-red-500/30 text-red-500 bg-red-500/10"
                            }`}
                          >
                            {diff >= 0 ? <ArrowUp className="h-3 w-3 mr-1" /> : <ArrowDown className="h-3 w-3 mr-1" />}
                            {diff >= 0 ? "+" : ""}{diff}%
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>You</span>
                            <span className="font-bold text-foreground">{cat.score}%</span>
                          </div>
                          <Progress value={cat.score} className="h-2" />
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>Peers</span>
                            <span>{cat.peerAvg}%</span>
                          </div>
                          <Progress value={cat.peerAvg} className="h-1.5 bg-muted/30" />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" /> Interview History
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {history.map((record, i) => (
                  <motion.div
                    key={record.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i }}
                    className="p-4 rounded-xl border border-border/30 bg-background/40 hover:bg-background/60 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                          record.score >= 85
                            ? "bg-green-500/20"
                            : record.score >= 75
                              ? "bg-yellow-500/20"
                              : "bg-red-500/20"
                        }`}>
                          {record.score >= 85 ? (
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                          ) : record.score >= 75 ? (
                            <Star className="h-5 w-5 text-yellow-500" />
                          ) : (
                            <AlertTriangle className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm">{record.role}</span>
                            <Badge variant="outline" className="text-[10px]">{record.type}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">{record.date} &middot; {record.duration}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 sm:gap-6">
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">Score</p>
                          <p className={`text-lg font-black ${
                            record.score >= 85 ? "text-green-500" : record.score >= 75 ? "text-yellow-500" : "text-red-500"
                          }`}>{record.score}%</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">Accuracy</p>
                          <p className="text-sm font-bold">{record.correctAnswers}/{record.questionsAnswered}</p>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2 pl-13">{record.feedback}</p>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="skills" className="space-y-4">
          <div className="grid lg:grid-cols-2 gap-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card className="border-border/50 bg-card/80 backdrop-blur">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-4 w-4 text-purple-400" /> Skill Radar
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={340}>
                    <RadarChart data={skillRadar}>
                      <PolarGrid stroke="rgba(255,255,255,0.1)" />
                      <PolarAngleAxis dataKey="skill" stroke="#888" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                      <Radar name="Your Skills" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} strokeWidth={2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
              <Card className="border-border/50 bg-card/80 backdrop-blur">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" /> Skill Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {skillRadar.map((skill, i) => (
                    <motion.div
                      key={skill.skill}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + i * 0.05 }}
                      className="space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm">{skill.skill}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold">{skill.score}%</span>
                          {skill.score >= 85 ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          ) : skill.score >= 70 ? (
                            <Star className="h-4 w-4 text-yellow-500" />
                          ) : (
                            <AlertTriangle className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                      </div>
                      <div className="h-2.5 bg-muted/30 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${skill.score}%` }}
                          transition={{ delay: 0.3 + i * 0.05, duration: 0.6 }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: COLORS[i % COLORS.length] }}
                        />
                      </div>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        <TabsContent value="tips" className="space-y-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-yellow-500" /> Personalized Improvement Tips
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {tips.map((tip, i) => (
                  <motion.div
                    key={tip.title}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i }}
                    className="p-4 rounded-xl border border-border/30 bg-background/40"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${
                        tip.priority === "high"
                          ? "bg-red-500/20"
                          : tip.priority === "medium"
                            ? "bg-yellow-500/20"
                            : "bg-green-500/20"
                      }`}>
                        {tip.priority === "high" ? (
                          <AlertTriangle className="h-4 w-4 text-red-500" />
                        ) : tip.priority === "medium" ? (
                          <Star className="h-4 w-4 text-yellow-500" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-sm">{tip.title}</span>
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${
                              tip.priority === "high"
                                ? "border-red-500/30 text-red-500 bg-red-500/10"
                                : tip.priority === "medium"
                                  ? "border-yellow-500/30 text-yellow-500 bg-yellow-500/10"
                                  : "border-green-500/30 text-green-500 bg-green-500/10"
                            }`}
                          >
                            {tip.priority}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{tip.description}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-accent" /> Next Steps
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl border border-border/30 bg-background/40 text-center">
                    <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-3">
                      <Brain className="h-6 w-6 text-primary" />
                    </div>
                    <p className="font-semibold text-sm mb-1">Practice Weak Areas</p>
                    <p className="text-xs text-muted-foreground">Focus on Time Management and Communication skills</p>
                  </div>
                  <div className="p-4 rounded-xl border border-border/30 bg-background/40 text-center">
                    <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-3">
                      <BarChart3 className="h-6 w-6 text-accent" />
                    </div>
                    <p className="font-semibold text-sm mb-1">Schedule More Mocks</p>
                    <p className="text-xs text-muted-foreground">Aim for 3+ interviews per week for consistent growth</p>
                  </div>
                  <div className="p-4 rounded-xl border border-border/30 bg-background/40 text-center">
                    <div className="h-12 w-12 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-3">
                      <Target className="h-6 w-6 text-green-500" />
                    </div>
                    <p className="font-semibold text-sm mb-1">Target 90% Score</p>
                    <p className="text-xs text-muted-foreground">With consistent practice you can reach top performance</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
