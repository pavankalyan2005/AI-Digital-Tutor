import { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Video,
  Calendar,
  Clock,
  Users,
  Play,
  Bell,
  ExternalLink,
  CheckCircle2,
  Filter,
  Search,
  CalendarDays,
  List,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

type ClassStatus = "live" | "upcoming" | "past";

interface LiveClass {
  id: number;
  title: string;
  instructor: string;
  topic: string;
  category: string;
  duration: string;
  attendees: number;
  maxAttendees: number;
  status: ClassStatus;
  startTime: Date;
  endTime: Date;
  meetUrl: string;
  recordingUrl?: string;
  reminderSet: boolean;
  description: string;
}

const CATEGORIES = [
  "All Categories",
  "React",
  "TypeScript",
  "Node.js",
  "System Design",
  "Data Structures",
  "Machine Learning",
  "DevOps",
  "Database",
];

const INSTRUCTORS = [
  "All Instructors",
  "Dr. Sarah Chen",
  "Prof. James Miller",
  "Alex Rivera",
  "Priya Sharma",
  "Marcus Johnson",
];

function createMockClasses(): LiveClass[] {
  const now = new Date();
  return [
    {
      id: 1,
      title: "Advanced React Hooks Patterns",
      instructor: "Dr. Sarah Chen",
      topic: "Custom Hooks, Performance Optimization",
      category: "React",
      duration: "1h 30m",
      attendees: 142,
      maxAttendees: 200,
      status: "live",
      startTime: new Date(now.getTime() - 25 * 60000),
      endTime: new Date(now.getTime() + 65 * 60000),
      meetUrl: "https://meet.example.com/react-hooks-advanced",
      reminderSet: false,
      description: "Deep dive into custom hooks, memo patterns, and performance optimization techniques for production React apps.",
    },
    {
      id: 2,
      title: "TypeScript Generics Masterclass",
      instructor: "Prof. James Miller",
      topic: "Generics, Utility Types, Type Inference",
      category: "TypeScript",
      duration: "2h",
      attendees: 89,
      maxAttendees: 150,
      status: "live",
      startTime: new Date(now.getTime() - 10 * 60000),
      endTime: new Date(now.getTime() + 110 * 60000),
      meetUrl: "https://meet.example.com/ts-generics",
      reminderSet: false,
      description: "Master TypeScript generics from basic to advanced patterns including conditional types and mapped types.",
    },
    {
      id: 3,
      title: "Building Scalable APIs with Node.js",
      instructor: "Alex Rivera",
      topic: "REST API Design, Middleware, Authentication",
      category: "Node.js",
      duration: "1h 45m",
      attendees: 0,
      maxAttendees: 175,
      status: "upcoming",
      startTime: new Date(now.getTime() + 45 * 60000),
      endTime: new Date(now.getTime() + 150 * 60000),
      meetUrl: "https://meet.example.com/nodejs-apis",
      reminderSet: true,
      description: "Learn to design and implement production-ready REST APIs with Express, middleware patterns, and JWT authentication.",
    },
    {
      id: 4,
      title: "System Design: Distributed Systems",
      instructor: "Priya Sharma",
      topic: "CAP Theorem, Microservices, Message Queues",
      category: "System Design",
      duration: "2h 30m",
      attendees: 0,
      maxAttendees: 200,
      status: "upcoming",
      startTime: new Date(now.getTime() + 3 * 3600000),
      endTime: new Date(now.getTime() + 4.5 * 3600000),
      meetUrl: "https://meet.example.com/distributed-systems",
      reminderSet: false,
      description: "Comprehensive session on distributed system fundamentals including consensus algorithms, replication, and partitioning.",
    },
    {
      id: 5,
      title: "React State Management Deep Dive",
      instructor: "Marcus Johnson",
      topic: "Redux Toolkit, Zustand, Jotai",
      category: "React",
      duration: "1h 15m",
      attendees: 0,
      maxAttendees: 180,
      status: "upcoming",
      startTime: new Date(now.getTime() + 6 * 3600000),
      endTime: new Date(now.getTime() + 7.25 * 3600000),
      meetUrl: "https://meet.example.com/react-state",
      reminderSet: false,
      description: "Compare and contrast modern React state management solutions with hands-on examples and best practices.",
    },
    {
      id: 6,
      title: "ML Model Deployment with Docker",
      instructor: "Dr. Sarah Chen",
      topic: "Containerization, CI/CD, Model Serving",
      category: "Machine Learning",
      duration: "2h",
      attendees: 0,
      maxAttendees: 120,
      status: "upcoming",
      startTime: new Date(now.getTime() + 24 * 3600000),
      endTime: new Date(now.getTime() + 26 * 3600000),
      meetUrl: "https://meet.example.com/ml-deploy",
      reminderSet: false,
      description: "End-to-end guide to deploying machine learning models in production using Docker, Kubernetes, and CI/CD pipelines.",
    },
    {
      id: 7,
      title: "Data Structures: Trees & Graphs",
      instructor: "Prof. James Miller",
      topic: "Binary Trees, BFS/DFS, Shortest Path",
      category: "Data Structures",
      duration: "1h 30m",
      attendees: 156,
      maxAttendees: 200,
      status: "past",
      startTime: new Date(now.getTime() - 2 * 86400000),
      endTime: new Date(now.getTime() - 2 * 86400000 + 5400000),
      meetUrl: "https://meet.example.com/trees-graphs",
      recordingUrl: "https://recordings.example.com/trees-graphs-2026",
      reminderSet: false,
      description: "Comprehensive walkthrough of tree traversals, graph algorithms, and common interview patterns.",
    },
    {
      id: 8,
      title: "CSS Grid & Flexbox Workshop",
      instructor: "Alex Rivera",
      topic: "Layout Systems, Responsive Design",
      category: "React",
      duration: "1h 15m",
      attendees: 203,
      maxAttendees: 250,
      status: "past",
      startTime: new Date(now.getTime() - 3 * 86400000),
      endTime: new Date(now.getTime() - 3 * 86400000 + 4500000),
      meetUrl: "https://meet.example.com/css-layout",
      recordingUrl: "https://recordings.example.com/css-layout-2026",
      reminderSet: false,
      description: "Hands-on workshop covering CSS Grid and Flexbox for building modern responsive layouts.",
    },
    {
      id: 9,
      title: "Node.js Performance Optimization",
      instructor: "Marcus Johnson",
      topic: "Profiling, Clustering, Caching",
      category: "Node.js",
      duration: "2h",
      attendees: 178,
      maxAttendees: 200,
      status: "past",
      startTime: new Date(now.getTime() - 5 * 86400000),
      endTime: new Date(now.getTime() - 5 * 86400000 + 7200000),
      meetUrl: "https://meet.example.com/node-perf",
      recordingUrl: "https://recordings.example.com/node-perf-2026",
      reminderSet: false,
      description: "Learn profiling techniques, worker threads, clustering, and caching strategies for high-performance Node.js apps.",
    },
    {
      id: 10,
      title: "Database Indexing & Query Optimization",
      instructor: "Priya Sharma",
      topic: "SQL Indexes, Query Plans, NoSQL Patterns",
      category: "Database",
      duration: "1h 45m",
      attendees: 134,
      maxAttendees: 180,
      status: "past",
      startTime: new Date(now.getTime() - 7 * 86400000),
      endTime: new Date(now.getTime() - 7 * 86400000 + 6300000),
      meetUrl: "https://meet.example.com/db-optimization",
      recordingUrl: "https://recordings.example.com/db-optimization-2026",
      reminderSet: false,
      description: "Understand query execution plans, index design strategies, and optimization techniques for both SQL and NoSQL databases.",
    },
  ];
}

function formatCountdown(target: Date): string {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return "Starting now";
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
  return `${minutes}m ${seconds}s`;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function LiveClasses() {
  useSessionTracker("live_classes");
  const [classes, setClasses] = useState<LiveClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [instructorFilter, setInstructorFilter] = useState("All Instructors");
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [calYear, setCalYear] = useState(() => new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(() => new Date().getMonth());
  const [selectedCalDate, setSelectedCalDate] = useState(() => dateKey(new Date()));
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setClasses(createMockClasses());
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (classes.some((c) => c.status === "live")) {
      const interval = setInterval(() => setTick((t) => t + 1), 1000);
      return () => clearInterval(interval);
    }
  }, [classes]);

  const filteredClasses = useMemo(() => {
    return classes.filter((c) => {
      const matchesSearch =
        searchQuery === "" ||
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.instructor.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.topic.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        categoryFilter === "All Categories" || c.category === categoryFilter;
      const matchesInstructor =
        instructorFilter === "All Instructors" || c.instructor === instructorFilter;
      return matchesSearch && matchesCategory && matchesInstructor;
    });
  }, [classes, searchQuery, categoryFilter, instructorFilter]);

  const liveClasses = useMemo(() => filteredClasses.filter((c) => c.status === "live"), [filteredClasses]);
  const upcomingClasses = useMemo(() => filteredClasses.filter((c) => c.status === "upcoming").sort((a, b) => a.startTime.getTime() - b.startTime.getTime()), [filteredClasses]);
  const pastClasses = useMemo(() => filteredClasses.filter((c) => c.status === "past").sort((a, b) => b.startTime.getTime() - a.startTime.getTime()), [filteredClasses]);

  const classesByDate = useMemo(() => {
    const map: Record<string, LiveClass[]> = {};
    for (const c of filteredClasses) {
      const key = dateKey(c.startTime);
      if (!map[key]) map[key] = [];
      map[key].push(c);
    }
    return map;
  }, [filteredClasses]);

  const calDaysInMonth = getDaysInMonth(calYear, calMonth);
  const calFirstDay = getFirstDayOfMonth(calYear, calMonth);

  const calDays = useMemo(() => {
    const days: (number | null)[] = [];
    for (let i = 0; i < calFirstDay; i++) days.push(null);
    for (let i = 1; i <= calDaysInMonth; i++) days.push(i);
    return calDays;
  }, [calFirstDay, calDaysInMonth]);

  const navigateCal = useCallback((dir: number) => {
    setCalMonth((prev) => {
      let next = prev + dir;
      if (next > 11) {
        setCalYear((y) => y + 1);
        next = 0;
      } else if (next < 0) {
        setCalYear((y) => y - 1);
        next = 11;
      }
      return next;
    });
  }, []);

  const handleJoin = (cls: LiveClass) => {
    if (cls.status === "live") {
      toast.success(`Joining "${cls.title}"... Opening meeting room.`);
    } else {
      toast.success(`Class "${cls.title}" starts at ${formatTime(cls.startTime)}. You'll be notified.`);
    }
  };

  const handleWatchRecording = (cls: LiveClass) => {
    toast.success(`Opening recording for "${cls.title}"...`);
  };

  const handleToggleReminder = (classId: number) => {
    setClasses((prev) =>
      prev.map((c) => {
        if (c.id === classId) {
          const updated = { ...c, reminderSet: !c.reminderSet };
          if (updated.reminderSet) {
            toast.success(`Reminder set for "${c.title}"`);
          } else {
            toast.success(`Reminder removed for "${c.title}"`);
          }
          return updated;
        }
        return c;
      })
    );
  };

  const resetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("All Categories");
    setInstructorFilter("All Instructors");
  };

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-muted-foreground">Loading live classes...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Video className="h-8 w-8 text-red-500" />
              Live Classes
            </h1>
            <p className="text-muted-foreground mt-1">
              Join live sessions, set reminders, and watch past recordings.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="rounded-xl"
            >
              <List className="h-4 w-4 mr-1" />
              List
            </Button>
            <Button
              variant={viewMode === "calendar" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("calendar")}
              className="rounded-xl"
            >
              <CalendarDays className="h-4 w-4 mr-1" />
              Calendar
            </Button>
          </div>
        </header>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Card className="border-border/50 bg-card/80 backdrop-blur">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search classes, topics, instructors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 rounded-xl"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-[160px] rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={instructorFilter} onValueChange={setInstructorFilter}>
                  <SelectTrigger className="w-[180px] rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INSTRUCTORS.map((inst) => (
                      <SelectItem key={inst} value={inst}>
                        {inst}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {(searchQuery || categoryFilter !== "All Categories" || instructorFilter !== "All Instructors") && (
                  <Button variant="ghost" size="sm" onClick={resetFilters} className="rounded-xl text-xs">
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
          >
            <Tabs defaultValue="live" className="space-y-4">
              <TabsList className="bg-muted/50 p-1 rounded-xl w-full justify-start">
                <TabsTrigger value="live" className="rounded-lg data-[state=active]:bg-red-500/10 data-[state=active]:text-red-500 gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                  Live Now
                  {liveClasses.length > 0 && (
                    <Badge variant="outline" className="ml-1 text-[10px] px-1.5 py-0 border-red-500/30 text-red-500">
                      {liveClasses.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="upcoming" className="rounded-lg gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  Upcoming
                  {upcomingClasses.length > 0 && (
                    <Badge variant="outline" className="ml-1 text-[10px] px-1.5 py-0 border-blue-500/30 text-blue-500">
                      {upcomingClasses.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="past" className="rounded-lg gap-1.5">
                  <Play className="h-3.5 w-3.5" />
                  Past Recordings
                </TabsTrigger>
              </TabsList>

              <TabsContent value="live" className="space-y-4 mt-4">
                {liveClasses.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center space-y-3 bg-muted/20 border-2 border-dashed rounded-2xl">
                    <div className="p-3 bg-red-500/10 rounded-full">
                      <Video className="h-8 w-8 text-red-400" />
                    </div>
                    <div>
                      <p className="font-medium">No live classes right now</p>
                      <p className="text-sm text-muted-foreground">Check upcoming sessions or browse past recordings.</p>
                    </div>
                  </div>
                ) : (
                  liveClasses.map((cls, i) => (
                    <motion.div
                      key={cls.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                    >
                      <Card className="border-red-500/20 bg-red-500/5 hover:shadow-lg transition-all group">
                        <CardContent className="p-5">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 space-y-3">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Badge className="bg-red-500 text-white border-0 text-[10px] px-2 py-0.5 gap-1 animate-pulse">
                                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                  LIVE
                                </Badge>
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-red-500/30 text-red-400">
                                  {cls.category}
                                </Badge>
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Users className="h-3 w-3" />
                                  {cls.attendees} watching
                                </span>
                              </div>
                              <div>
                                <h3 className="font-bold text-lg leading-tight">{cls.title}</h3>
                                <p className="text-sm text-muted-foreground mt-1">{cls.description}</p>
                              </div>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                                <span className="flex items-center gap-1.5">
                                  <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">
                                    {cls.instructor.split(" ").map((n) => n[0]).join("")}
                                  </div>
                                  {cls.instructor}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5" />
                                  {cls.duration}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Users className="h-3.5 w-3.5" />
                                  {cls.attendees}/{cls.maxAttendees}
                                </span>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                <span className="font-medium">Topics:</span> {cls.topic}
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-2 shrink-0">
                              <Button
                                onClick={() => handleJoin(cls)}
                                className="bg-red-500 hover:bg-red-600 text-white rounded-xl shadow-lg shadow-red-500/20 cursor-pointer"
                              >
                                <Video className="h-4 w-4 mr-2" />
                                Join Class
                              </Button>
                              <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                                <div
                                  className="h-full bg-red-500 rounded-full transition-all"
                                  style={{ width: `${Math.min(100, (cls.attendees / cls.maxAttendees) * 100)}%` }}
                                />
                              </div>
                              <p className="text-[10px] text-muted-foreground">
                                {cls.maxAttendees - cls.attendees} spots left
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))
                )}
              </TabsContent>

              <TabsContent value="upcoming" className="space-y-4 mt-4">
                {upcomingClasses.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center space-y-3 bg-muted/20 border-2 border-dashed rounded-2xl">
                    <div className="p-3 bg-blue-500/10 rounded-full">
                      <Clock className="h-8 w-8 text-blue-400" />
                    </div>
                    <div>
                      <p className="font-medium">No upcoming classes</p>
                      <p className="text-sm text-muted-foreground">All scheduled classes have started or ended.</p>
                    </div>
                  </div>
                ) : (
                  upcomingClasses.map((cls, i) => (
                    <motion.div
                      key={cls.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                    >
                      <Card className="border-border/50 bg-card/80 hover:shadow-lg transition-all group">
                        <CardContent className="p-5">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 space-y-3">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-blue-500/30 text-blue-500">
                                  {cls.category}
                                </Badge>
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-amber-500/30 text-amber-500">
                                  Starts in {formatCountdown(cls.startTime)}
                                </Badge>
                              </div>
                              <div>
                                <h3 className="font-bold text-lg leading-tight">{cls.title}</h3>
                                <p className="text-sm text-muted-foreground mt-1">{cls.description}</p>
                              </div>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                                <span className="flex items-center gap-1.5">
                                  <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">
                                    {cls.instructor.split(" ").map((n) => n[0]).join("")}
                                  </div>
                                  {cls.instructor}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-3.5 w-3.5" />
                                  {formatDate(cls.startTime)}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5" />
                                  {formatTime(cls.startTime)} · {cls.duration}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Users className="h-3.5 w-3.5" />
                                  {cls.maxAttendees} seats
                                </span>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                <span className="font-medium">Topics:</span> {cls.topic}
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-2 shrink-0">
                              <Button
                                onClick={() => handleJoin(cls)}
                                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl cursor-pointer"
                              >
                                <ExternalLink className="h-4 w-4 mr-2" />
                                Join Class
                              </Button>
                              <Button
                                variant={cls.reminderSet ? "default" : "outline"}
                                size="sm"
                                onClick={() => handleToggleReminder(cls.id)}
                                className={`rounded-xl cursor-pointer ${cls.reminderSet ? "bg-amber-500/10 text-amber-500 border-amber-500/30 hover:bg-amber-500/20" : ""}`}
                              >
                                {cls.reminderSet ? (
                                  <>
                                    <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                                    Reminder Set
                                  </>
                                ) : (
                                  <>
                                    <Bell className="h-3.5 w-3.5 mr-1.5" />
                                    Set Reminder
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))
                )}
              </TabsContent>

              <TabsContent value="past" className="space-y-4 mt-4">
                {pastClasses.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center space-y-3 bg-muted/20 border-2 border-dashed rounded-2xl">
                    <div className="p-3 bg-muted rounded-full">
                      <Play className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">No past recordings</p>
                      <p className="text-sm text-muted-foreground">Recordings will appear here after sessions end.</p>
                    </div>
                  </div>
                ) : (
                  pastClasses.map((cls, i) => (
                    <motion.div
                      key={cls.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                    >
                      <Card className="border-border/50 bg-card/80 hover:shadow-lg transition-all group">
                        <CardContent className="p-5">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 space-y-3">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-green-500/30 text-green-500">
                                  Completed
                                </Badge>
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-border text-muted-foreground">
                                  {cls.category}
                                </Badge>
                              </div>
                              <div>
                                <h3 className="font-bold text-lg leading-tight">{cls.title}</h3>
                                <p className="text-sm text-muted-foreground mt-1">{cls.description}</p>
                              </div>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                                <span className="flex items-center gap-1.5">
                                  <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">
                                    {cls.instructor.split(" ").map((n) => n[0]).join("")}
                                  </div>
                                  {cls.instructor}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-3.5 w-3.5" />
                                  {formatDate(cls.startTime)}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5" />
                                  {cls.duration}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Users className="h-3.5 w-3.5" />
                                  {cls.attendees} attended
                                </span>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                <span className="font-medium">Topics:</span> {cls.topic}
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-2 shrink-0">
                              <Button
                                onClick={() => handleWatchRecording(cls)}
                                variant="outline"
                                className="border-green-500/30 hover:bg-green-500/10 text-green-500 rounded-xl cursor-pointer"
                              >
                                <Play className="h-4 w-4 mr-2" />
                                Watch Recording
                              </Button>
                              {cls.recordingUrl && (
                                <a
                                  href={cls.recordingUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors"
                                >
                                  <ExternalLink className="h-3 w-3" />
                                  Open in browser
                                </a>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <Button variant="ghost" size="icon" onClick={() => navigateCal(-1)}>
                    <ChevronLeft className="h-5 w-5" />
                  </Button>
                  <CardTitle className="text-sm font-bold">
                    {MONTH_NAMES[calMonth]} {calYear}
                  </CardTitle>
                  <Button variant="ghost" size="icon" onClick={() => navigateCal(1)}>
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                    <div key={i} className="text-center text-[10px] font-semibold text-muted-foreground py-1">
                      {d}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {calDays.map((day, index) => {
                    if (day === null) return <div key={`empty-${index}`} className="aspect-square" />;
                    const dk = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                    const isSelected = dk === selectedCalDate;
                    const isToday = dk === dateKey(new Date());
                    const dayClasses = classesByDate[dk] || [];
                    const hasLive = dayClasses.some((c) => c.status === "live");
                    const hasUpcoming = dayClasses.some((c) => c.status === "upcoming");

                    return (
                      <button
                        key={dk}
                        onClick={() => setSelectedCalDate(dk)}
                        className={`aspect-square rounded-lg flex flex-col items-center justify-center gap-0.5 text-xs font-medium transition-all cursor-pointer ${
                          isSelected
                            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30 scale-105"
                            : isToday
                              ? "bg-primary/10 text-primary border border-primary/30 font-bold"
                              : "hover:bg-muted/60 text-foreground"
                        }`}
                      >
                        <span>{day}</span>
                        {(hasLive || hasUpcoming || dayClasses.length > 0) && (
                          <div className="flex gap-0.5">
                            {hasLive && <div className="w-1 h-1 rounded-full bg-red-500" />}
                            {hasUpcoming && <div className="w-1 h-1 rounded-full bg-blue-500" />}
                            {!hasLive && !hasUpcoming && dayClasses.length > 0 && (
                              <div className="w-1 h-1 rounded-full bg-green-500" />
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border/40">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <span className="text-[10px] text-muted-foreground">Live</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    <span className="text-[10px] text-muted-foreground">Upcoming</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-[10px] text-muted-foreground">Past</span>
                  </div>
                </div>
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
                <CardTitle className="text-sm flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  {new Date(selectedCalDate + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {(classesByDate[selectedCalDate] || []).length === 0 ? (
                  <div className="flex flex-col items-center py-8 text-center space-y-2">
                    <Calendar className="h-6 w-6 text-muted-foreground/40" />
                    <p className="text-xs text-muted-foreground">No classes on this date</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(classesByDate[selectedCalDate] || []).map((cls) => (
                      <div key={cls.id} className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-muted/50 transition-colors">
                        <div className={`w-2 h-2 rounded-full shrink-0 ${
                          cls.status === "live" ? "bg-red-500 animate-pulse" : cls.status === "upcoming" ? "bg-blue-500" : "bg-green-500"
                        }`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold truncate">{cls.title}</p>
                          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                            <span>{formatTime(cls.startTime)}</span>
                            <span>{cls.duration}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
          >
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Filter className="h-4 w-4 text-primary" />
                  Class Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-center p-3 bg-red-500/5 rounded-xl border border-red-500/10">
                    <p className="text-2xl font-black text-red-500">{liveClasses.length}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Live</p>
                  </div>
                  <div className="text-center p-3 bg-blue-500/5 rounded-xl border border-blue-500/10">
                    <p className="text-2xl font-black text-blue-500">{upcomingClasses.length}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Upcoming</p>
                  </div>
                  <div className="text-center p-3 bg-green-500/5 rounded-xl border border-green-500/10">
                    <p className="text-2xl font-black text-green-500">{pastClasses.length}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Recorded</p>
                  </div>
                </div>
                <div className="pt-2 border-t border-border/40 space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Categories</p>
                  {CATEGORIES.filter((c) => c !== "All Categories").map((cat) => {
                    const count = classes.filter((c) => c.category === cat).length;
                    if (count === 0) return null;
                    return (
                      <div key={cat} className="flex items-center gap-2">
                        <span className="text-xs flex-1">{cat}</span>
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0">{count}</Badge>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
