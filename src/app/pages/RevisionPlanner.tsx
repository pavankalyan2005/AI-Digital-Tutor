import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BookOpen, Calendar, Clock, Plus, Trash2, CheckCircle2, Brain,
  Target, AlertCircle, RefreshCw, Sparkles, ChevronRight
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import { Input } from "../components/ui/input";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "../components/ui/dialog";
import { api } from "../utils/api";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

interface RevisionSession {
  id: string;
  topic: string;
  course: string;
  date: string;
  time: string;
  priority: "high" | "medium" | "low";
  status: "pending" | "in-progress" | "done";
  notes: string;
  createdAt: string;
}

interface Course {
  id: string;
  title: string;
  skill: string;
}

const PRIORITY_CONFIG = {
  high: { label: "High", color: "bg-red-500/15 text-red-400 border-red-500/30", dot: "bg-red-500" },
  medium: { label: "Medium", color: "bg-amber-500/15 text-amber-400 border-amber-500/30", dot: "bg-amber-500" },
  low: { label: "Low", color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", dot: "bg-emerald-500" },
};

const STATUS_CONFIG = {
  pending: { label: "Pending", color: "bg-slate-500/15 text-slate-400 border-slate-500/30", icon: Clock },
  "in-progress": { label: "In Progress", color: "bg-blue-500/15 text-blue-400 border-blue-500/30", icon: RefreshCw },
  done: { label: "Done", color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30", icon: CheckCircle2 },
};

const MOCK_SESSIONS: RevisionSession[] = [
  { id: "r1", topic: "React Hooks Deep Dive", course: "Full Stack Web Dev", date: "2026-08-26", time: "10:00", priority: "high", status: "pending", notes: "Review useEffect, useCallback, useMemo patterns", createdAt: "2026-08-25" },
  { id: "r2", topic: "Python Decorators & Closures", course: "Python Mastery", date: "2026-08-26", time: "14:00", priority: "medium", status: "in-progress", notes: "Focus on functools.wraps and real-world usage", createdAt: "2026-08-24" },
  { id: "r3", topic: "Binary Search Trees", course: "Data Structures", date: "2026-08-27", time: "09:00", priority: "high", status: "pending", notes: "Insert, delete, traverse operations", createdAt: "2026-08-23" },
  { id: "r4", topic: "REST API Best Practices", course: "Full Stack Web Dev", date: "2026-08-27", time: "11:00", priority: "medium", status: "pending", notes: "Status codes, versioning, pagination", createdAt: "2026-08-22" },
  { id: "r5", topic: "CSS Grid & Flexbox", course: "Frontend Fundamentals", date: "2026-08-28", time: "15:00", priority: "low", status: "pending", notes: "Grid templates, flex patterns, responsive design", createdAt: "2026-08-21" },
  { id: "r6", topic: "SQL Joins & Indexing", course: "Database Design", date: "2026-08-29", time: "10:00", priority: "high", status: "pending", notes: "Inner, left, right joins. B-tree vs hash indexes", createdAt: "2026-08-20" },
  { id: "r7", topic: "TypeScript Generics", course: "TypeScript Pro", date: "2026-08-25", time: "09:00", priority: "medium", status: "done", notes: "Generic constraints, utility types, mapped types", createdAt: "2026-08-19" },
  { id: "r8", topic: "Docker Containers", course: "DevOps Essentials", date: "2026-08-24", time: "13:00", priority: "low", status: "done", notes: "Dockerfile, compose, networking basics", createdAt: "2026-08-18" },
];

const MOCK_COURSES: Course[] = [
  { id: "1", title: "Full Stack Web Dev", skill: "Web Development" },
  { id: "2", title: "Python Mastery", skill: "Python" },
  { id: "3", title: "Data Structures", skill: "DSA" },
  { id: "4", title: "Frontend Fundamentals", skill: "CSS" },
  { id: "5", title: "Database Design", skill: "SQL" },
  { id: "6", title: "TypeScript Pro", skill: "TypeScript" },
  { id: "7", title: "DevOps Essentials", skill: "DevOps" },
];

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.floor((d.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  if (diff > 0 && diff <= 7) return `In ${diff} days`;
  if (diff < 0) return `${Math.abs(diff)} days ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function groupByDate(sessions: RevisionSession[]): Record<string, RevisionSession[]> {
  const groups: Record<string, RevisionSession[]> = {};
  sessions.forEach((s) => {
    if (!groups[s.date]) groups[s.date] = [];
    groups[s.date].push(s);
  });
  return groups;
}

export function RevisionPlanner() {
  useSessionTracker("revision_planner");

  const [sessions, setSessions] = useState<RevisionSession[]>(MOCK_SESSIONS);
  const [courses] = useState<Course[]>(MOCK_COURSES);
  const [showDialog, setShowDialog] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newSession, setNewSession] = useState({
    topic: "",
    course: "",
    date: "",
    time: "10:00",
    priority: "medium" as "high" | "medium" | "low",
    notes: "",
  });

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const grouped = groupByDate(sessions);
  const sortedDates = Object.keys(grouped).sort();
  const pendingSessions = sessions.filter((s) => s.status === "pending");
  const doneSessions = sessions.filter((s) => s.status === "done");
  const completionRate = sessions.length > 0 ? Math.round((doneSessions.length / sessions.length) * 100) : 0;

  const addSession = () => {
    if (!newSession.topic.trim() || !newSession.date) {
      toast.error("Topic and date are required.");
      return;
    }
    const session: RevisionSession = {
      id: `r_${Date.now()}`,
      topic: newSession.topic,
      course: newSession.course || "General",
      date: newSession.date,
      time: newSession.time,
      priority: newSession.priority,
      status: "pending",
      notes: newSession.notes,
      createdAt: new Date().toISOString().split("T")[0],
    };
    setSessions((prev) => [...prev, session]);
    setNewSession({ topic: "", course: "", date: "", time: "10:00", priority: "medium", notes: "" });
    setShowDialog(false);
    toast.success("Revision session added!");
  };

  const toggleStatus = (id: string) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const next = s.status === "pending" ? "in-progress" : s.status === "in-progress" ? "done" : "pending";
        if (next === "done") toast.success(`"${s.topic}" marked as done!`);
        return { ...s, status: next };
      })
    );
  };

  const deleteSession = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    toast.success("Session removed.");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-violet-950/20 p-4 md:p-6">
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-10 h-10 border-3 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm">Loading revision planner...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-violet-950/20 p-4 md:p-6 space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              Revision Planner
            </h1>
            <p className="text-sm text-muted-foreground">
              {pendingSessions.length} pending &middot; {doneSessions.length} completed
            </p>
          </div>
        </div>
        <Button onClick={() => setShowDialog(true)} className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white shadow-lg shadow-violet-500/20">
          <Plus className="w-4 h-4 mr-2" />
          Add Session
        </Button>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Sessions", value: sessions.length, icon: BookOpen, color: "from-violet-500 to-purple-600" },
          { label: "Pending", value: pendingSessions.length, icon: Clock, color: "from-amber-500 to-orange-500" },
          { label: "Completed", value: doneSessions.length, icon: CheckCircle2, color: "from-emerald-500 to-teal-500" },
          { label: "Completion Rate", value: `${completionRate}%`, icon: Target, color: "from-blue-500 to-indigo-500" },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="border-border/50 bg-card/60 backdrop-blur overflow-hidden relative">
              <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${stat.color} opacity-10 rounded-full blur-2xl`} />
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <stat.icon className="w-4 h-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{stat.label}</span>
                </div>
                <div className="text-2xl font-black">{stat.value}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="border-border/50 bg-card/60 backdrop-blur">
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-400" />
            Spaced Repetition Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={completionRate} className="h-2 mb-2" />
          <p className="text-xs text-muted-foreground">
            {completionRate >= 80 ? "Excellent progress! Keep up the revision rhythm." :
             completionRate >= 50 ? "Good progress. Try to complete more sessions this week." :
             "Just getting started. Consistency is key — aim for at least 2 sessions per day."}
          </p>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Calendar className="w-5 h-5 text-violet-400" />
          Upcoming Revisions
        </h2>
        {sortedDates.length === 0 ? (
          <Card className="border-border/50 bg-card/60 backdrop-blur">
            <CardContent className="py-12 text-center">
              <Brain className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
              <p className="text-muted-foreground text-sm">No revision sessions scheduled.</p>
              <Button onClick={() => setShowDialog(true)} className="mt-4 bg-violet-500/20 text-violet-300 hover:bg-violet-500/30 border border-violet-500/30">
                <Plus className="w-4 h-4 mr-2" />
                Schedule Your First Session
              </Button>
            </CardContent>
          </Card>
        ) : (
          sortedDates.map((date, di) => (
            <motion.div key={date} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: di * 0.05 }}>
              <Card className="border-border/50 bg-card/60 backdrop-blur">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-violet-400" />
                      {formatDate(date)}
                    </span>
                    <Badge variant="outline" className="text-xs border-border/50">
                      {grouped[date].length} {grouped[date].length === 1 ? "session" : "sessions"}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {grouped[date].map((session, si) => {
                    const statusConf = STATUS_CONFIG[session.status];
                    const priorityConf = PRIORITY_CONFIG[session.priority];
                    return (
                      <motion.div
                        key={session.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: si * 0.03 }}
                        className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                          session.status === "done"
                            ? "bg-emerald-500/5 border-emerald-500/20 opacity-60"
                            : "bg-background/40 border-border/30 hover:border-violet-500/20"
                        }`}
                      >
                        <button onClick={() => toggleStatus(session.id)} className="shrink-0">
                          {session.status === "done" ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : session.status === "in-progress" ? (
                            <RefreshCw className="w-5 h-5 text-blue-400 animate-spin" />
                          ) : (
                            <div className="w-5 h-5 rounded-full border-2 border-muted-foreground/30 hover:border-violet-400 transition-colors" />
                          )}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`font-medium text-sm ${session.status === "done" ? "line-through text-muted-foreground" : ""}`}>
                              {session.topic}
                            </span>
                            <Badge variant="outline" className={`text-[10px] border ${priorityConf.color}`}>
                              {priorityConf.label}
                            </Badge>
                            <Badge variant="outline" className={`text-[10px] border ${statusConf.color}`}>
                              {statusConf.label}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <BookOpen className="w-3 h-3" />
                              {session.course}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {session.time}
                            </span>
                          </div>
                          {session.notes && (
                            <p className="text-xs text-muted-foreground/70 mt-1 line-clamp-1">{session.notes}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-violet-400"
                            onClick={() => toggleStatus(session.id)}
                          >
                            <ChevronRight className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-red-400"
                            onClick={() => deleteSession(session.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </motion.div>
                    );
                  })}
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="bg-card/95 backdrop-blur border-border/50 max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-violet-400" />
              Add Revision Session
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Topic *</label>
              <Input
                placeholder="e.g. React Hooks Deep Dive"
                value={newSession.topic}
                onChange={(e) => setNewSession((p) => ({ ...p, topic: e.target.value }))}
                className="bg-background/60 border-border/50"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Course</label>
                <select
                  value={newSession.course}
                  onChange={(e) => setNewSession((p) => ({ ...p, course: e.target.value }))}
                  className="w-full h-9 rounded-md border border-border/50 bg-background/60 px-3 text-sm"
                >
                  <option value="">Select course</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.title}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Priority</label>
                <div className="flex gap-1.5">
                  {(["high", "medium", "low"] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setNewSession((prev) => ({ ...prev, priority: p }))}
                      className={`flex-1 h-9 rounded-md border text-xs font-medium transition-all ${
                        newSession.priority === p
                          ? PRIORITY_CONFIG[p].color + " border-current"
                          : "border-border/50 text-muted-foreground hover:border-border"
                      }`}
                    >
                      {PRIORITY_CONFIG[p].label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Date *</label>
                <Input
                  type="date"
                  value={newSession.date}
                  onChange={(e) => setNewSession((p) => ({ ...p, date: e.target.value }))}
                  className="bg-background/60 border-border/50"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Time</label>
                <Input
                  type="time"
                  value={newSession.time}
                  onChange={(e) => setNewSession((p) => ({ ...p, time: e.target.value }))}
                  className="bg-background/60 border-border/50"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Notes</label>
              <textarea
                placeholder="What to focus on during this session..."
                value={newSession.notes}
                onChange={(e) => setNewSession((p) => ({ ...p, notes: e.target.value }))}
                className="w-full h-20 rounded-md border border-border/50 bg-background/60 px-3 py-2 text-sm resize-none"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)} className="border-border/50">
              Cancel
            </Button>
            <Button onClick={addSession} className="bg-gradient-to-r from-violet-500 to-purple-600 text-white">
              Add Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
