import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Award, Download, Share2, ExternalLink, CheckCircle2, Lock,
  Calendar, Star, BookOpen, Trophy, Shield, Clock
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Progress } from "../components/ui/progress";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

interface EarnedCert {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialId: string;
  skills: string[];
  level: string;
  verified: boolean;
}

interface AvailableCert {
  id: string;
  title: string;
  issuer: string;
  requirements: string[];
  estimatedHours: number;
  difficulty: string;
  rating: number;
  enrolledCount: number;
  locked: boolean;
  lockReason?: string;
}

interface InProgressCert {
  id: string;
  title: string;
  issuer: string;
  enrolledDate: string;
  completionPercent: number;
  modulesTotal: number;
  modulesCompleted: number;
  deadline?: string;
  lastActivity: string;
}

const MOCK_EARNED: EarnedCert[] = [
  {
    id: "ec-1",
    title: "Advanced React Development",
    issuer: "Meta Certification",
    date: "2026-03-15",
    credentialId: "META-REACT-2026-0315-AX",
    skills: ["React 19", "Server Components", "Suspense", "TypeScript"],
    level: "Advanced",
    verified: true,
  },
  {
    id: "ec-2",
    title: "Python for Data Science",
    issuer: "Google Cloud Skills Boost",
    date: "2026-01-22",
    credentialId: "GCP-PY-DS-2026-0122-QB",
    skills: ["Python 3.12", "Pandas", "NumPy", "Matplotlib"],
    level: "Intermediate",
    verified: true,
  },
  {
    id: "ec-3",
    title: "Full Stack Web Fundamentals",
    issuer: "freeCodeCamp",
    date: "2025-11-08",
    credentialId: "FCC-FSW-2025-1108-MZ",
    skills: ["HTML5", "CSS3", "JavaScript", "Node.js", "MongoDB"],
    level: "Foundational",
    verified: true,
  },
  {
    id: "ec-4",
    title: "AWS Cloud Practitioner",
    issuer: "Amazon Web Services",
    date: "2025-09-03",
    credentialId: "AWS-CLF-2025-0903-PN",
    skills: ["EC2", "S3", "IAM", "VPC", "CloudWatch"],
    level: "Foundational",
    verified: true,
  },
  {
    id: "ec-5",
    title: "Git & GitHub Mastery",
    issuer: "GitHub Education",
    date: "2025-06-20",
    credentialId: "GH-GIT-2025-0620-RL",
    skills: ["Git", "GitHub Actions", "Branching Strategies", "PR Reviews"],
    level: "Intermediate",
    verified: false,
  },
];

const MOCK_AVAILABLE: AvailableCert[] = [
  {
    id: "ac-1",
    title: "Kubernetes Administrator (CKA)",
    issuer: "CNCF / Linux Foundation",
    requirements: ["Docker basics", "Linux CLI", "Networking fundamentals"],
    estimatedHours: 80,
    difficulty: "Advanced",
    rating: 4.8,
    enrolledCount: 12400,
    locked: false,
  },
  {
    id: "ac-2",
    title: "TensorFlow Developer",
    issuer: "Google",
    requirements: ["Python", "Linear Algebra", "ML basics"],
    estimatedHours: 60,
    difficulty: "Intermediate",
    rating: 4.6,
    enrolledCount: 8900,
    locked: false,
  },
  {
    id: "ac-3",
    title: "Cybersecurity Analyst (CompTIA Security+)",
    issuer: "CompTIA",
    requirements: ["Networking", "OS fundamentals", "Security concepts"],
    estimatedHours: 100,
    difficulty: "Advanced",
    rating: 4.7,
    enrolledCount: 15600,
    locked: false,
  },
  {
    id: "ac-4",
    title: "UI/UX Design Professional",
    issuer: "Google UX Design Certificate",
    requirements: ["Figma basics", "Design thinking", "User research"],
    estimatedHours: 45,
    difficulty: "Intermediate",
    rating: 4.5,
    enrolledCount: 6200,
    locked: false,
  },
  {
    id: "ac-5",
    title: "Machine Learning Engineering",
    issuer: "Stanford Online / Coursera",
    requirements: ["Python", "Statistics", "Deep Learning", "MLOps"],
    estimatedHours: 120,
    difficulty: "Expert",
    rating: 4.9,
    enrolledCount: 21000,
    locked: true,
    lockReason: "Complete TensorFlow Developer cert first",
  },
  {
    id: "ac-6",
    title: "DevOps Professional",
    issuer: "Docker / HashiCorp",
    requirements: ["Linux", "CI/CD", "Containers", "IaC basics"],
    estimatedHours: 70,
    difficulty: "Intermediate",
    rating: 4.4,
    enrolledCount: 9800,
    locked: false,
  },
];

const MOCK_IN_PROGRESS: InProgressCert[] = [
  {
    id: "ip-1",
    title: "Docker Certified Associate",
    issuer: "Docker Inc.",
    enrolledDate: "2026-06-10",
    completionPercent: 72,
    modulesTotal: 12,
    modulesCompleted: 8,
    deadline: "2026-09-30",
    lastActivity: "2026-08-24",
  },
  {
    id: "ip-2",
    title: "TypeScript Advanced Patterns",
    issuer: "Microsoft Learn",
    enrolledDate: "2026-07-05",
    completionPercent: 45,
    modulesTotal: 10,
    modulesCompleted: 4,
    deadline: "2026-11-15",
    lastActivity: "2026-08-26",
  },
  {
    id: "ip-3",
    title: "Prompt Engineering for Developers",
    issuer: "OpenAI",
    enrolledDate: "2026-08-01",
    completionPercent: 18,
    modulesTotal: 8,
    modulesCompleted: 1,
    lastActivity: "2026-08-20",
  },
];

const GRADIENTS = [
  "from-blue-500 to-cyan-400",
  "from-violet-500 to-purple-400",
  "from-emerald-500 to-teal-400",
  "from-amber-500 to-yellow-400",
  "from-rose-500 to-pink-400",
];

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function StatCard({
  label, value, sub, icon: Icon, color, delay = 0,
}: {
  label: string; value: string | number; sub: string;
  icon: any; color: string; delay?: number;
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
          <p className="text-xs text-muted-foreground">{sub}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function CertificatePreviewCard({ cert, index }: { cert: EarnedCert; index: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + index * 0.06 }}>
      <Card className="border-border/50 bg-card/80 backdrop-blur overflow-hidden hover:border-primary/40 transition-all group">
        <div className="relative h-36 overflow-hidden">
          <div className={`absolute inset-0 bg-gradient-to-br ${GRADIENTS[index % GRADIENTS.length]} opacity-15`} />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/10 rounded-full blur-xl scale-150" />
              <div className="relative p-5 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 backdrop-blur border border-white/10">
                <Award className="h-10 w-10 text-primary" />
              </div>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-card to-transparent" />
          {cert.verified && (
            <div className="absolute top-3 right-3">
              <Badge className="bg-green-500/20 text-green-500 border-green-500/20 text-[10px]">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Verified
              </Badge>
            </div>
          )}
          <div className="absolute top-3 left-3">
            <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5 text-[10px]">
              {cert.level}
            </Badge>
          </div>
        </div>
        <CardContent className="p-5 space-y-3">
          <div>
            <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">
              {cert.title}
            </h3>
            <p className="text-sm text-muted-foreground mt-0.5">{cert.issuer}</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            {formatDate(cert.date)}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {cert.skills.map((s) => (
              <Badge key={s} variant="outline" className="text-[10px] border-border/40 bg-background/40">
                {s}
              </Badge>
            ))}
          </div>
          <div className="text-[10px] text-muted-foreground font-mono pt-1 border-t border-border/30">
            ID: {cert.credentialId}
          </div>
          <div className="flex gap-2 pt-1">
            <Button
              size="sm"
              variant="outline"
              className="flex-1 rounded-xl text-xs border-primary/30 hover:bg-primary/10"
              onClick={() => toast.success("Certificate download started!", { description: `${cert.title}.pdf` })}
            >
              <Download className="h-3.5 w-3.5 mr-1.5" />
              Download
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1 rounded-xl text-xs border-accent/30 hover:bg-accent/10"
              onClick={() => toast.success("Opening LinkedIn share...", { description: "Redirecting to linkedin.com" })}
            >
              <Share2 className="h-3.5 w-3.5 mr-1.5" />
              Share
            </Button>
          </div>
          <Button
            size="sm"
            variant="ghost"
            className="w-full rounded-xl text-xs text-muted-foreground hover:text-primary"
            onClick={() => toast.info("Verification link copied!", { description: `https://verify.learnhub.io/${cert.credentialId}` })}
          >
            <ExternalLink className="h-3 w-3 mr-1.5" />
            Verify Credential
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function CertificationScreen() {
  useSessionTracker("certifications");
  const [sortBy, setSortBy] = useState<"date" | "name" | "status">("date");

  const earnedSorted = useMemo(() => {
    const arr = [...MOCK_EARNED];
    if (sortBy === "date") arr.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    if (sortBy === "name") arr.sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === "status") arr.sort((a, b) => (a.verified === b.verified ? 0 : a.verified ? -1 : 1));
    return arr;
  }, [sortBy]);

  const completionRate = MOCK_EARNED.length > 0
    ? Math.round((MOCK_EARNED.filter((c) => c.verified).length / MOCK_EARNED.length) * 100)
    : 0;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 min-h-screen">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent flex items-center gap-3">
            <Shield className="h-8 w-8 text-primary" />
            Certifications
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Your earned credentials and learning paths
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Sort:</span>
          {(["date", "name", "status"] as const).map((s) => (
            <Button
              key={s}
              size="sm"
              variant={sortBy === s ? "default" : "outline"}
              className="rounded-xl text-xs capitalize"
              onClick={() => setSortBy(s)}
            >
              {s}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Total Earned" icon={Award}
          value={MOCK_EARNED.length}
          sub={`${MOCK_EARNED.filter((c) => c.verified).length} verified`}
          color="from-primary to-violet-600"
          delay={0}
        />
        <StatCard
          label="In Progress" icon={BookOpen}
          value={MOCK_IN_PROGRESS.length}
          sub={`${MOCK_IN_PROGRESS.reduce((s, c) => s + c.modulesTotal - c.modulesCompleted, 0)} modules remaining`}
          color="from-accent to-teal-500"
          delay={0.05}
        />
        <StatCard
          label="Completion Rate" icon={Trophy}
          value={`${completionRate}%`}
          sub="of enrolled certifications"
          color="from-yellow-500 to-orange-500"
          delay={0.1}
        />
      </div>

      <Card className="border-border/50 bg-gradient-to-r from-primary/5 via-accent/5 to-secondary/5 backdrop-blur overflow-hidden relative">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-2 left-[15%] w-32 h-32 rounded-full bg-primary blur-3xl" />
          <div className="absolute bottom-2 right-[20%] w-40 h-40 rounded-full bg-accent blur-3xl" />
        </div>
        <CardContent className="p-6 relative flex flex-col sm:flex-row items-center gap-6">
          <motion.div
            animate={{ rotate: [0, -5, 5, 0], scale: [1, 1.05, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="shrink-0"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-2xl blur-xl scale-150" />
              <div className="relative p-4 rounded-2xl bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/20">
                <Award className="h-10 w-10 text-white" />
              </div>
            </div>
          </motion.div>
          <div className="text-center sm:text-left space-y-1">
            <h2 className="text-xl font-bold">Your Certification Dashboard</h2>
            <p className="text-sm text-muted-foreground max-w-lg">
              You have earned <span className="text-primary font-semibold">{MOCK_EARNED.length} certifications</span> across multiple disciplines. Keep learning to unlock more credentials and advance your career.
            </p>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="earned" className="space-y-4">
        <TabsList className="bg-card/60 border border-border/40 rounded-xl p-1">
          <TabsTrigger value="earned" className="rounded-lg">
            <Award className="h-4 w-4 mr-1.5" />
            Earned ({MOCK_EARNED.length})
          </TabsTrigger>
          <TabsTrigger value="available" className="rounded-lg">
            <Star className="h-4 w-4 mr-1.5" />
            Available ({MOCK_AVAILABLE.length})
          </TabsTrigger>
          <TabsTrigger value="progress" className="rounded-lg">
            <BookOpen className="h-4 w-4 mr-1.5" />
            In Progress ({MOCK_IN_PROGRESS.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="earned">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {earnedSorted.map((cert, i) => (
              <CertificatePreviewCard key={cert.id} cert={cert} index={i} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="available">
          <div className="space-y-4">
            {MOCK_AVAILABLE.map((cert, i) => (
              <motion.div
                key={cert.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className={`border-border/50 bg-card/80 backdrop-blur hover:border-primary/40 transition-all ${cert.locked ? "opacity-60" : ""}`}>
                  <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className={`p-3 rounded-2xl bg-gradient-to-br ${GRADIENTS[i % GRADIENTS.length]} bg-opacity-10 shrink-0`}>
                      {cert.locked ? (
                        <Lock className="h-6 w-6 text-muted-foreground" />
                      ) : (
                        <Award className="h-6 w-6 text-white" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-base">{cert.title}</h3>
                        <Badge variant="outline" className="text-[10px] border-border/40">
                          {cert.difficulty}
                        </Badge>
                        {cert.locked && (
                          <Badge variant="outline" className="text-[10px] border-yellow-500/30 text-yellow-500 bg-yellow-500/10">
                            <Lock className="h-2.5 w-2.5 mr-1" />
                            Locked
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {cert.requirements.map((r) => (
                          <Badge key={r} variant="outline" className="text-[10px] border-border/40 bg-background/40">
                            {r}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-yellow-500" />
                          {cert.rating}
                        </span>
                        <span>{cert.estimatedHours}h estimated</span>
                        <span>{cert.enrolledCount.toLocaleString()} enrolled</span>
                      </div>
                      {cert.locked && cert.lockReason && (
                        <p className="text-xs text-yellow-500/80 flex items-center gap-1">
                          <Lock className="h-3 w-3" />
                          {cert.lockReason}
                        </p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant={cert.locked ? "outline" : "default"}
                      className={`rounded-xl shrink-0 ${cert.locked ? "opacity-50 cursor-not-allowed" : "bg-gradient-to-r from-primary to-accent"}`}
                      disabled={cert.locked}
                      onClick={() => toast.success(`Enrolled in ${cert.title}!`, { description: "Check your email for next steps." })}
                    >
                      {cert.locked ? (
                        <>
                          <Lock className="h-3.5 w-3.5 mr-1.5" />
                          Locked
                        </>
                      ) : (
                        <>
                          <BookOpen className="h-3.5 w-3.5 mr-1.5" />
                          Enroll
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="progress">
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {MOCK_IN_PROGRESS.map((cert, i) => {
                const daysSinceEnroll = Math.floor(
                  (new Date().getTime() - new Date(cert.enrolledDate).getTime()) / (1000 * 60 * 60 * 24)
                );
                const daysUntilDeadline = cert.deadline
                  ? Math.floor(
                      (new Date(cert.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                    )
                  : null;

                return (
                  <motion.div
                    key={cert.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Card className="border-border/50 bg-card/80 backdrop-blur hover:border-primary/40 transition-all">
                      <CardContent className="p-5 space-y-4">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                          <div className={`p-3 rounded-2xl bg-gradient-to-br ${GRADIENTS[i % GRADIENTS.length]} shrink-0`}>
                            <Trophy className="h-6 w-6 text-white" />
                          </div>
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-bold text-base">{cert.title}</h3>
                              <Badge className="text-[10px] bg-primary/20 text-primary border-primary/20">
                                {cert.completionPercent}%
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            className="rounded-xl border-primary/30 hover:bg-primary/10 shrink-0"
                            onClick={() => toast.info(`Resuming ${cert.title}...`, { description: "Loading your progress..." })}
                          >
                            <BookOpen className="h-3.5 w-3.5 mr-1.5" />
                            Continue
                          </Button>
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>
                              {cert.modulesCompleted} / {cert.modulesTotal} modules completed
                            </span>
                            <span className="font-semibold text-primary">{cert.completionPercent}%</span>
                          </div>
                          <Progress value={cert.completionPercent} className="h-2" />
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-1 border-t border-border/30">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Enrolled {formatDate(cert.enrolledDate)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {daysSinceEnroll} days ago
                          </span>
                          {daysUntilDeadline !== null && (
                            <span className={`flex items-center gap-1 ${daysUntilDeadline < 14 ? "text-yellow-500" : ""}`}>
                              <Calendar className="h-3 w-3" />
                              {daysUntilDeadline > 0 ? `${daysUntilDeadline} days left` : "Deadline passed"}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3 text-accent" />
                            Last active {formatDate(cert.lastActivity)}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}