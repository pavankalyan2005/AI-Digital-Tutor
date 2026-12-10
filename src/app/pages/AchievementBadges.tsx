import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Award,
  Trophy,
  Star,
  Flame,
  Target,
  BookOpen,
  Code,
  Brain,
  Clock,
  Zap,
  Lock,
  CheckCircle2,
  Medal,
  Crown,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

type BadgeCategory = "Learning" | "Coding" | "Social" | "Streak" | "Special";

interface AchievementBadge {
  id: string;
  name: string;
  description: string;
  requirement: string;
  category: BadgeCategory;
  icon: typeof Award;
  color: string;
  glowColor: string;
  xpReward: number;
  earned: boolean;
  dateEarned?: string;
  progress: number;
  total: number;
  rarity: "Common" | "Rare" | "Epic" | "Legendary";
}

const CATEGORIES: BadgeCategory[] = ["Learning", "Coding", "Social", "Streak", "Special"];

const CATEGORY_CONFIG: Record<BadgeCategory, { color: string; bg: string }> = {
  Learning: { color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  Coding: { color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
  Social: { color: "text-pink-400", bg: "bg-pink-500/10 border-pink-500/20" },
  Streak: { color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20" },
  Special: { color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
};

const RARITY_CONFIG: Record<string, { color: string; bg: string }> = {
  Common: { color: "text-slate-400", bg: "bg-slate-500/10 border-slate-500/20" },
  Rare: { color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  Epic: { color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
  Legendary: { color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
};

const MOCK_BADGES: AchievementBadge[] = [
  {
    id: "first-lesson",
    name: "First Steps",
    description: "Completed your very first lesson on the platform.",
    requirement: "Complete 1 lesson",
    category: "Learning",
    icon: BookOpen,
    color: "text-blue-400",
    glowColor: "shadow-blue-500/30",
    xpReward: 50,
    earned: true,
    dateEarned: "2026-01-15",
    progress: 1,
    total: 1,
    rarity: "Common",
  },
  {
    id: "course-complete",
    name: "Course Conqueror",
    description: "Finished an entire course from start to finish.",
    requirement: "Complete 1 full course",
    category: "Learning",
    icon: Award,
    color: "text-blue-500",
    glowColor: "shadow-blue-500/40",
    xpReward: 200,
    earned: true,
    dateEarned: "2026-02-20",
    progress: 1,
    total: 1,
    rarity: "Rare",
  },
  {
    id: "bookworm",
    name: "Bookworm",
    description: "Read through 10 lessons worth of content.",
    requirement: "Read 10 lessons",
    category: "Learning",
    icon: BookOpen,
    color: "text-sky-400",
    glowColor: "shadow-sky-500/30",
    xpReward: 100,
    earned: true,
    dateEarned: "2026-03-05",
    progress: 10,
    total: 10,
    rarity: "Common",
  },
  {
    id: "quiz-master",
    name: "Quiz Master",
    description: "Scored 100% on five different quizzes.",
    requirement: "Perfect score on 5 quizzes",
    category: "Learning",
    icon: Brain,
    color: "text-indigo-400",
    glowColor: "shadow-indigo-500/30",
    xpReward: 300,
    earned: true,
    dateEarned: "2026-04-10",
    progress: 5,
    total: 5,
    rarity: "Epic",
  },
  {
    id: "code-warrior",
    name: "Code Warrior",
    description: "Solved your first 5 coding challenges successfully.",
    requirement: "Solve 5 coding challenges",
    category: "Coding",
    icon: Code,
    color: "text-emerald-400",
    glowColor: "shadow-emerald-500/30",
    xpReward: 150,
    earned: true,
    dateEarned: "2026-02-01",
    progress: 5,
    total: 5,
    rarity: "Common",
  },
  {
    id: "bug-slayer",
    name: "Bug Slayer",
    description: "Debugged 10 code snippets without viewing hints.",
    requirement: "Debug 10 snippets without hints",
    category: "Coding",
    icon: Target,
    color: "text-green-400",
    glowColor: "shadow-green-500/30",
    xpReward: 250,
    earned: true,
    dateEarned: "2026-03-18",
    progress: 10,
    total: 10,
    rarity: "Rare",
  },
  {
    id: "full-stack-hero",
    name: "Full Stack Hero",
    description: "Completed projects in both frontend and backend tracks.",
    requirement: "Complete 2 track projects",
    category: "Coding",
    icon: Code,
    color: "text-teal-400",
    glowColor: "shadow-teal-500/30",
    xpReward: 400,
    earned: false,
    progress: 1,
    total: 2,
    rarity: "Epic",
  },
  {
    id: "algo-master",
    name: "Algorithm Ace",
    description: "Solved 25 algorithm challenges with optimal solutions.",
    requirement: "Solve 25 algorithm challenges",
    category: "Coding",
    icon: Zap,
    color: "text-cyan-400",
    glowColor: "shadow-cyan-500/30",
    xpReward: 500,
    earned: false,
    progress: 18,
    total: 25,
    rarity: "Legendary",
  },
  {
    id: "first-friend",
    name: "Social Butterfly",
    description: "Connected with your first study buddy on the platform.",
    requirement: "Add 1 study buddy",
    category: "Social",
    icon: Star,
    color: "text-pink-400",
    glowColor: "shadow-pink-500/30",
    xpReward: 50,
    earned: true,
    dateEarned: "2026-01-20",
    progress: 1,
    total: 1,
    rarity: "Common",
  },
  {
    id: "mentor",
    name: "Mentor Mind",
    description: "Helped 5 other learners by answering their questions.",
    requirement: "Answer 5 community questions",
    category: "Social",
    icon: Brain,
    color: "text-fuchsia-400",
    glowColor: "shadow-fuchsia-500/30",
    xpReward: 200,
    earned: false,
    progress: 3,
    total: 5,
    rarity: "Rare",
  },
  {
    id: "collaborator",
    name: "Team Player",
    description: "Collaborated on 3 group projects with other learners.",
    requirement: "Join 3 group projects",
    category: "Social",
    icon: Star,
    color: "text-rose-400",
    glowColor: "shadow-rose-500/30",
    xpReward: 300,
    earned: false,
    progress: 1,
    total: 3,
    rarity: "Rare",
  },
  {
    id: "streak-3",
    name: "Three Day Flame",
    description: "Maintained a 3-day learning streak.",
    requirement: "3-day streak",
    category: "Streak",
    icon: Flame,
    color: "text-orange-400",
    glowColor: "shadow-orange-500/30",
    xpReward: 75,
    earned: true,
    dateEarned: "2026-01-17",
    progress: 3,
    total: 3,
    rarity: "Common",
  },
  {
    id: "streak-30",
    name: "Monthly Inferno",
    description: "Maintained a 30-day learning streak without breaking.",
    requirement: "30-day streak",
    category: "Streak",
    icon: Flame,
    color: "text-red-400",
    glowColor: "shadow-red-500/30",
    xpReward: 500,
    earned: false,
    progress: 12,
    total: 30,
    rarity: "Legendary",
  },
  {
    id: "early-bird",
    name: "Early Bird",
    description: "Logged in and studied before 7 AM for 5 days.",
    requirement: "Study before 7 AM, 5 times",
    category: "Streak",
    icon: Clock,
    color: "text-amber-400",
    glowColor: "shadow-amber-500/30",
    xpReward: 150,
    earned: true,
    dateEarned: "2026-03-01",
    progress: 5,
    total: 5,
    rarity: "Rare",
  },
  {
    id: "night-owl",
    name: "Night Owl",
    description: "Studied past midnight for 3 consecutive nights.",
    requirement: "Study after midnight, 3 nights",
    category: "Streak",
    icon: Clock,
    color: "text-violet-400",
    glowColor: "shadow-violet-500/30",
    xpReward: 150,
    earned: false,
    progress: 1,
    total: 3,
    rarity: "Rare",
  },
  {
    id: "speed-demon",
    name: "Speed Demon",
    description: "Completed a lesson in under 5 minutes.",
    requirement: "Finish a lesson in under 5 min",
    category: "Special",
    icon: Zap,
    color: "text-yellow-400",
    glowColor: "shadow-yellow-500/30",
    xpReward: 100,
    earned: true,
    dateEarned: "2026-02-14",
    progress: 1,
    total: 1,
    rarity: "Common",
  },
  {
    id: "perfectionist",
    name: "Perfectionist",
    description: "Achieved 100% score on 10 consecutive assignments.",
    requirement: "10 perfect scores in a row",
    category: "Special",
    icon: Crown,
    color: "text-amber-500",
    glowColor: "shadow-amber-500/40",
    xpReward: 600,
    earned: false,
    progress: 6,
    total: 10,
    rarity: "Legendary",
  },
  {
    id: "collector",
    name: "Badge Collector",
    description: "Earned 10 other achievement badges.",
    requirement: "Earn 10 badges",
    category: "Special",
    icon: Medal,
    color: "text-amber-400",
    glowColor: "shadow-amber-500/30",
    xpReward: 350,
    earned: false,
    progress: 9,
    total: 10,
    rarity: "Epic",
  },
  {
    id: "marathon-runner",
    name: "Marathon Learner",
    description: "Logged 100 total hours of study time.",
    requirement: "100 hours of study",
    category: "Special",
    icon: Trophy,
    color: "text-yellow-500",
    glowColor: "shadow-yellow-500/40",
    xpReward: 750,
    earned: false,
    progress: 67,
    total: 100,
    rarity: "Legendary",
  },
];

const TOTAL_XP = MOCK_BADGES.filter((b) => b.earned).reduce((s, b) => s + b.xpReward, 0);
const NEXT_LEVEL_XP = 5000;

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function AchievementBadges() {
  useSessionTracker("achievement_badges");
  const [selectedBadge, setSelectedBadge] = useState<AchievementBadge | null>(null);
  const [activeCategory, setActiveCategory] = useState<BadgeCategory | "All">("All");
  const [activeTab, setActiveTab] = useState<"all" | "earned" | "locked">("all");

  const filteredBadges = useMemo(() => {
    return MOCK_BADGES.filter((b) => {
      const matchCategory = activeCategory === "All" || b.category === activeCategory;
      const matchTab =
        activeTab === "all" ||
        (activeTab === "earned" && b.earned) ||
        (activeTab === "locked" && !b.earned);
      return matchCategory && matchTab;
    });
  }, [activeCategory, activeTab]);

  const earnedCount = MOCK_BADGES.filter((b) => b.earned).length;
  const totalCount = MOCK_BADGES.length;
  const collectionPct = Math.round((earnedCount / totalCount) * 100);
  const xpPct = Math.min(100, Math.round((TOTAL_XP / NEXT_LEVEL_XP) * 100));

  const nextBadge = MOCK_BADGES.filter((b) => !b.earned).sort(
    (a, b) => b.progress / b.total - a.progress / a.total
  )[0];

  const handleShare = (badge: AchievementBadge) => {
    const text = `I just earned the "${badge.name}" badge on SkillForge! ${badge.description} #SkillForge #Achievement`;
    if (navigator.share) {
      navigator.share({ title: badge.name, text });
    } else {
      navigator.clipboard.writeText(text);
      toast.success("Badge details copied to clipboard!");
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 min-h-screen">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-black bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500 bg-clip-text text-transparent flex items-center gap-3">
              <Award className="h-8 w-8 text-amber-500" />
              Achievement Badges
            </h1>
            <p className="text-muted-foreground text-sm mt-1">Collect them all and showcase your learning journey</p>
          </div>
          <div className="flex items-center gap-3">
            <Card className="px-4 py-2 bg-amber-500/10 border-amber-500/20">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-amber-400" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Total XP</p>
                  <p className="text-xl font-black text-amber-400">{TOTAL_XP.toLocaleString()}</p>
                </div>
              </div>
            </Card>
            <Card className="px-4 py-2 bg-primary/10 border-primary/20">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Badges</p>
                  <p className="text-xl font-black">{earnedCount}/{totalCount}</p>
                </div>
              </div>
            </Card>
          </div>
        </header>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-500 to-yellow-500 opacity-10 rounded-full blur-2xl" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Badges Earned</CardTitle>
              <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-500 text-white shadow">
                <Award className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black mb-1">{earnedCount}</div>
              <Progress value={collectionPct} className="h-1.5 mt-2" />
              <p className="text-[10px] text-muted-foreground mt-1">{collectionPct}% collection complete</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-purple-500 to-violet-500 opacity-10 rounded-full blur-2xl" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total XP</CardTitle>
              <div className="p-2 rounded-xl bg-gradient-to-br from-purple-500 to-violet-500 text-white shadow">
                <Zap className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black mb-1">{TOTAL_XP.toLocaleString()}</div>
              <Progress value={xpPct} className="h-1.5 mt-2" />
              <p className="text-[10px] text-muted-foreground mt-1">{(NEXT_LEVEL_XP - TOTAL_XP).toLocaleString()} XP to next level</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-orange-500 to-red-500 opacity-10 rounded-full blur-2xl" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Locked</CardTitle>
              <div className="p-2 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-white shadow">
                <Lock className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black mb-1">{totalCount - earnedCount}</div>
              <p className="text-xs text-muted-foreground">Badges to unlock</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-border/50 bg-gradient-to-br from-card to-card/50 backdrop-blur overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-500 to-green-500 opacity-10 rounded-full blur-2xl" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Next Badge</CardTitle>
              <div className="p-2 rounded-xl bg-gradient-to-br from-emerald-500 to-green-500 text-white shadow">
                <Target className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              {nextBadge && (
                <>
                  <div className="text-lg font-black mb-1 flex items-center gap-2">
                    <nextBadge.icon className={`h-5 w-5 ${nextBadge.color}`} />
                    <span className="truncate">{nextBadge.name}</span>
                  </div>
                  <Progress value={Math.round((nextBadge.progress / nextBadge.total) * 100)} className="h-1.5 mt-2" />
                  <p className="text-[10px] text-muted-foreground mt-1">{nextBadge.progress}/{nextBadge.total} completed</p>
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <Card className="border-border/50 bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-orange-500/10 backdrop-blur">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shrink-0">
                <Medal className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold">Overall Collection Progress</span>
                  <span className="text-sm font-bold text-amber-400">{earnedCount}/{totalCount}</span>
                </div>
                <Progress value={collectionPct} className="h-2.5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="flex flex-wrap gap-2">
          {(["All", ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                activeCategory === cat
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-muted/40 text-muted-foreground border-border/30 hover:bg-muted/70"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
          <TabsList className="bg-muted/50 border border-border/40">
            <TabsTrigger value="all" className="text-xs font-bold data-[state=active]:bg-background data-[state=active]:shadow-sm">
              All ({MOCK_BADGES.filter((b) => activeCategory === "All" || b.category === activeCategory).length})
            </TabsTrigger>
            <TabsTrigger value="earned" className="text-xs font-bold data-[state=active]:bg-background data-[state=active]:shadow-sm">
              Earned ({MOCK_BADGES.filter((b) => b.earned && (activeCategory === "All" || b.category === activeCategory)).length})
            </TabsTrigger>
            <TabsTrigger value="locked" className="text-xs font-bold data-[state=active]:bg-background data-[state=active]:shadow-sm">
              Locked ({MOCK_BADGES.filter((b) => !b.earned && (activeCategory === "All" || b.category === activeCategory)).length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <AnimatePresence mode="popLayout">
                {filteredBadges.map((badge, index) => {
                  const Icon = badge.icon;
                  const catConfig = CATEGORY_CONFIG[badge.category];
                  const rarityConfig = RARITY_CONFIG[badge.rarity];

                  return (
                    <motion.div
                      key={badge.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: index * 0.04 }}
                    >
                      <button
                        onClick={() => setSelectedBadge(badge)}
                        className={`w-full text-left cursor-pointer group transition-all ${
                          badge.earned ? "hover:scale-[1.02]" : "opacity-75 hover:opacity-90"
                        }`}
                      >
                        <Card
                          className={`relative overflow-hidden border transition-all ${
                            badge.earned
                              ? `border-amber-500/30 shadow-lg ${badge.glowColor} bg-gradient-to-br from-card to-amber-500/5`
                              : "border-border/30 bg-card/60 hover:border-border/60"
                          }`}
                        >
                          {badge.earned && (
                            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-yellow-500/5 pointer-events-none" />
                          )}
                          <CardContent className="p-5 flex flex-col items-center text-center relative">
                            <div className="relative mb-3">
                              {badge.earned && (
                                <motion.div
                                  className="absolute inset-0 rounded-full bg-amber-500/20 blur-xl scale-150"
                                  animate={{ opacity: [0.3, 0.6, 0.3] }}
                                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                />
                              )}
                              <div
                                className={`relative p-4 rounded-2xl ${
                                  badge.earned
                                    ? "bg-gradient-to-br from-amber-500/20 to-yellow-500/10 border border-amber-500/20"
                                    : "bg-muted/40 border border-border/20"
                                }`}
                              >
                                {badge.earned ? (
                                  <Icon className={`h-8 w-8 ${badge.color}`} />
                                ) : (
                                  <div className="relative">
                                    <Icon className="h-8 w-8 text-muted-foreground/40" />
                                    <Lock className="h-4 w-4 text-muted-foreground/60 absolute -bottom-1 -right-1" />
                                  </div>
                                )}
                              </div>
                            </div>

                            <h3 className="font-bold text-sm mb-1">{badge.name}</h3>
                            <Badge variant="outline" className={`text-[9px] px-1.5 py-0 mb-2 ${catConfig.bg} ${catConfig.color}`}>
                              {badge.category}
                            </Badge>

                            {!badge.earned && (
                              <div className="w-full space-y-1 mt-1">
                                <div className="flex justify-between text-[10px] text-muted-foreground">
                                  <span>{badge.progress}/{badge.total}</span>
                                  <span>{Math.round((badge.progress / badge.total) * 100)}%</span>
                                </div>
                                <Progress value={Math.round((badge.progress / badge.total) * 100)} className="h-1" />
                              </div>
                            )}

                            {badge.earned && (
                              <div className="flex items-center gap-1 text-green-500 mt-1">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span className="text-[10px] font-semibold">Earned</span>
                              </div>
                            )}

                            <Badge variant="outline" className={`text-[9px] mt-2 ${rarityConfig.bg} ${rarityConfig.color}`}>
                              {badge.rarity}
                            </Badge>
                          </CardContent>
                        </Card>
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {filteredBadges.length === 0 && (
              <div className="text-center py-12">
                <Award className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">No badges found for this filter.</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </motion.div>

      <AnimatePresence>
        {selectedBadge && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedBadge(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Card className="w-full max-w-md border-border/50 bg-card/95 backdrop-blur-xl overflow-hidden">
                <div className={`h-2 bg-gradient-to-r ${
                  selectedBadge.earned
                    ? "from-amber-500 via-yellow-400 to-orange-500"
                    : "from-muted-foreground/30 to-muted-foreground/10"
                }`} />
                <CardContent className="p-6 flex flex-col items-center text-center">
                  <div className="relative mb-4">
                    {selectedBadge.earned && (
                      <motion.div
                        className="absolute inset-0 rounded-full bg-amber-500/20 blur-2xl scale-[2]"
                        animate={{ opacity: [0.2, 0.5, 0.2] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      />
                    )}
                    <div
                      className={`relative p-6 rounded-3xl ${
                        selectedBadge.earned
                          ? "bg-gradient-to-br from-amber-500/20 to-yellow-500/10 border border-amber-500/30"
                          : "bg-muted/40 border border-border/30"
                      }`}
                    >
                      {selectedBadge.earned ? (
                        <selectedBadge.icon className={`h-14 w-14 ${selectedBadge.color}`} />
                      ) : (
                        <div className="relative">
                          <selectedBadge.icon className="h-14 w-14 text-muted-foreground/40" />
                          <Lock className="h-6 w-6 text-muted-foreground/60 absolute -bottom-1 -right-1" />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className={`text-[10px] ${CATEGORY_CONFIG[selectedBadge.category].bg} ${CATEGORY_CONFIG[selectedBadge.category].color}`}>
                      {selectedBadge.category}
                    </Badge>
                    <Badge variant="outline" className={`text-[10px] ${RARITY_CONFIG[selectedBadge.rarity].bg} ${RARITY_CONFIG[selectedBadge.rarity].color}`}>
                      {selectedBadge.rarity}
                    </Badge>
                  </div>

                  <h2 className="text-xl font-black mb-1">{selectedBadge.name}</h2>
                  <p className="text-sm text-muted-foreground mb-4">{selectedBadge.description}</p>

                  <div className="w-full space-y-3 mb-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Requirement</span>
                      <span className="font-semibold">{selectedBadge.requirement}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">XP Reward</span>
                      <span className="font-bold text-amber-400">+{selectedBadge.xpReward} XP</span>
                    </div>
                    {selectedBadge.earned && selectedBadge.dateEarned && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Date Earned</span>
                        <span className="font-semibold">{formatDate(selectedBadge.dateEarned)}</span>
                      </div>
                    )}
                    {!selectedBadge.earned && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-semibold">{selectedBadge.progress}/{selectedBadge.total}</span>
                        </div>
                        <Progress value={Math.round((selectedBadge.progress / selectedBadge.total) * 100)} className="h-2" />
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 w-full">
                    {selectedBadge.earned && (
                      <Button
                        onClick={() => handleShare(selectedBadge)}
                        className="flex-1 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-black font-bold cursor-pointer"
                      >
                        <Star className="h-4 w-4 mr-2" />
                        Share Badge
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      onClick={() => setSelectedBadge(null)}
                      className="flex-1 cursor-pointer"
                    >
                      Close
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
