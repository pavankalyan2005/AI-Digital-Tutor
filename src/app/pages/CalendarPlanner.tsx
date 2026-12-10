import { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Calendar,
  Plus,
  Clock,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Edit,
  CheckCircle2,
  AlertCircle,
  Filter,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";
import { api } from "../utils/api";

type EventType = "study" | "quiz" | "review";

interface CalendarEvent {
  id: number;
  title: string;
  course: string;
  time: string;
  duration: string;
  type: EventType;
  date: string;
  completed: boolean;
}

const EVENT_TYPE_CONFIG: Record<EventType, { color: string; bg: string; label: string }> = {
  study: { color: "text-blue-500", bg: "bg-blue-500", label: "Study" },
  quiz: { color: "text-purple-500", bg: "bg-purple-500", label: "Quiz" },
  review: { color: "text-emerald-500", bg: "bg-emerald-500", label: "Review" },
};

const COURSES = [
  "React Fundamentals",
  "TypeScript Advanced",
  "Node.js Backend",
  "System Design",
  "Data Structures",
  "Machine Learning",
  "Web Security",
  "Cloud Architecture",
];

const DURATIONS = ["30 min", "45 min", "1 hour", "1.5 hours", "2 hours", "3 hours"];

const MOCK_EVENTS: CalendarEvent[] = [
  { id: 1, title: "Hooks Deep Dive", course: "React Fundamentals", time: "09:00", duration: "1 hour", type: "study", date: (() => { const d = new Date(); d.setDate(d.getDate()); return d.toISOString().split("T")[0]; })(), completed: false },
  { id: 2, title: "Generics Quiz", course: "TypeScript Advanced", time: "11:00", duration: "45 min", type: "quiz", date: (() => { const d = new Date(); d.setDate(d.getDate()); return d.toISOString().split("T")[0]; })(), completed: true },
  { id: 3, title: "REST API Review", course: "Node.js Backend", time: "14:00", duration: "1.5 hours", type: "review", date: (() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().split("T")[0]; })(), completed: false },
  { id: 4, title: "Design Patterns", course: "System Design", time: "10:00", duration: "2 hours", type: "study", date: (() => { const d = new Date(); d.setDate(d.getDate() + 2); return d.toISOString().split("T")[0]; })(), completed: false },
  { id: 5, title: "Binary Trees Practice", course: "Data Structures", time: "08:30", duration: "1 hour", type: "study", date: (() => { const d = new Date(); d.setDate(d.getDate() + 2); return d.toISOString().split("T")[0]; })(), completed: false },
  { id: 6, title: "Neural Networks Quiz", course: "Machine Learning", time: "16:00", duration: "45 min", type: "quiz", date: (() => { const d = new Date(); d.setDate(d.getDate() + 3); return d.toISOString().split("T")[0]; })(), completed: false },
  { id: 7, title: "SQL Injection Review", course: "Web Security", time: "11:30", duration: "1.5 hours", type: "review", date: (() => { const d = new Date(); d.setDate(d.getDate() + 3); return d.toISOString().split("T")[0]; })(), completed: false },
  { id: 8, title: "AWS Lambda Study", course: "Cloud Architecture", time: "09:00", duration: "2 hours", type: "study", date: (() => { const d = new Date(); d.setDate(d.getDate() + 5); return d.toISOString().split("T")[0]; })(), completed: false },
  { id: 9, title: "Advanced Types Quiz", course: "TypeScript Advanced", time: "13:00", duration: "45 min", type: "quiz", date: (() => { const d = new Date(); d.setDate(d.getDate() + 5); return d.toISOString().split("T")[0]; })(), completed: false },
  { id: 10, title: "React Context Review", course: "React Fundamentals", time: "15:00", duration: "1 hour", type: "review", date: (() => { const d = new Date(); d.setDate(d.getDate() + 7); return d.toISOString().split("T")[0]; })(), completed: false },
  { id: 11, title: "Graph Algorithms", course: "Data Structures", time: "10:00", duration: "2 hours", type: "study", date: (() => { const d = new Date(); d.setDate(d.getDate() - 2); return d.toISOString().split("T")[0]; })(), completed: true },
  { id: 12, title: "Express Middleware", course: "Node.js Backend", time: "14:30", duration: "1 hour", type: "study", date: (() => { const d = new Date(); d.setDate(d.getDate() - 3); return d.toISOString().split("T")[0]; })(), completed: true },
  { id: 13, title: "Load Balancing Review", course: "Cloud Architecture", time: "09:00", duration: "1.5 hours", type: "review", date: (() => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toISOString().split("T")[0]; })(), completed: true },
  { id: 14, title: "XSS Prevention Quiz", course: "Web Security", time: "11:00", duration: "30 min", type: "quiz", date: (() => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toISOString().split("T")[0]; })(), completed: true },
  { id: 15, title: "API Design Patterns", course: "System Design", time: "13:00", duration: "1.5 hours", type: "study", date: (() => { const d = new Date(); d.setDate(d.getDate() - 4); return d.toISOString().split("T")[0]; })(), completed: true },
];

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

function formatDateKey(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function getMonthName(month: number): string {
  const names = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return names[month];
}

export function CalendarPlanner() {
  useSessionTracker("calendar_planner");
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentYear, setCurrentYear] = useState(() => new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(() => new Date().getMonth());
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const d = new Date();
    return formatDateKey(d.getFullYear(), d.getMonth(), d.getDate());
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filterType, setFilterType] = useState<EventType | "all">("all");

  const [formTitle, setFormTitle] = useState("");
  const [formCourse, setFormCourse] = useState("");
  const [formTime, setFormTime] = useState("");
  const [formDuration, setFormDuration] = useState("");
  const [formType, setFormType] = useState<EventType>("study");

  const today = useMemo(() => {
    const d = new Date();
    return formatDateKey(d.getFullYear(), d.getMonth(), d.getDate());
  }, []);

  useEffect(() => {
    let isMounted = true;
    async function loadCalendarEvents() {
      try {
        const data = await api.calendar.getAll();
        if (isMounted) {
          if (Array.isArray(data) && data.length > 0) {
            setEvents(data);
          } else {
            setEvents(MOCK_EVENTS);
          }
        }
      } catch (err) {
        console.warn("Failed to load events from server, using default events:", err);
        if (isMounted) setEvents(MOCK_EVENTS);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadCalendarEvents();
    return () => { isMounted = false; };
  }, []);

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  const calendarDays = useMemo(() => {
    const days: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  }, [firstDay, daysInMonth]);

  const eventsByDate = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    for (const event of events) {
      if (!map[event.date]) {
        map[event.date] = [];
      }
      map[event.date].push(event);
    }
    return map;
  }, [events]);

  const selectedDayEvents = useMemo(() => {
    return eventsByDate[selectedDate] || [];
  }, [eventsByDate, selectedDate]);

  const upcomingEvents = useMemo(() => {
    return events
      .filter((e) => e.date >= today && !e.completed)
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.time.localeCompare(b.time);
      })
      .slice(0, 8);
  }, [events, today]);

  const weeklyStats = useMemo(() => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    const weekEvents = events.filter((e) => {
      const d = new Date(e.date);
      return d >= weekStart && d <= weekEnd;
    });

    const completed = weekEvents.filter((e) => e.completed).length;
    const total = weekEvents.length;
    const byType: Record<EventType, number> = { study: 0, quiz: 0, review: 0 };
    for (const e of weekEvents) {
      byType[e.type]++;
    }

    const totalMinutes = weekEvents.reduce((sum, e) => {
      const match = e.duration.match(/([\d.]+)\s*(hour|min)/);
      if (!match) return sum;
      const val = parseFloat(match[1]);
      return sum + (match[2] === "hour" ? val * 60 : val);
    }, 0);

    return { completed, total, byType, totalHours: Math.round(totalMinutes / 60 * 10) / 10 };
  }, [events]);

  const navigateMonth = useCallback((dir: number) => {
    setCurrentMonth((prev) => {
      let next = prev + dir;
      if (next > 11) {
        setCurrentYear((y) => y + 1);
        next = 0;
      } else if (next < 0) {
        setCurrentYear((y) => y - 1);
        next = 11;
      }
      return next;
    });
  }, []);

  const selectDay = (day: number) => {
    setSelectedDate(formatDateKey(currentYear, currentMonth, day));
  };

  const resetForm = () => {
    setFormTitle("");
    setFormCourse("");
    setFormTime("09:00");
    setFormDuration("1 hour");
    setFormType("study");
  };

  const handleAddEvent = async () => {
    if (!formTitle.trim()) {
      toast.error("Please enter a title for the event");
      return;
    }
    if (!formCourse) {
      toast.error("Please select a course");
      return;
    }

    try {
      const created = await api.calendar.create({
        title: formTitle.trim(),
        course: formCourse,
        time: formTime || "09:00",
        duration: formDuration || "1 hour",
        type: formType,
        date: selectedDate,
      });
      setEvents((prev) => [...prev, created]);
      toast.success("Study session scheduled and synced with database!");
    } catch (err: any) {
      const fallbackEvent: CalendarEvent = {
        id: Date.now(),
        title: formTitle.trim(),
        course: formCourse,
        time: formTime || "09:00",
        duration: formDuration || "1 hour",
        type: formType,
        date: selectedDate,
        completed: false,
      };
      setEvents((prev) => [...prev, fallbackEvent]);
      toast.success("Study session scheduled!");
    }
    resetForm();
    setDialogOpen(false);
  };

  const handleDeleteEvent = async (id: number) => {
    try {
      await api.calendar.delete(id);
    } catch (err) {
      console.warn("Delete event API warning:", err);
    }
    setEvents((prev) => prev.filter((e) => e.id !== id));
    toast.success("Event removed from calendar");
  };

  const handleToggleComplete = async (id: number) => {
    const target = events.find(e => e.id === id);
    if (!target) return;
    const newCompleted = !target.completed;
    
    setEvents((prev) =>
      prev.map((e) => (e.id === id ? { ...e, completed: newCompleted } : e))
    );

    try {
      await api.calendar.update(id, { completed: newCompleted });
      if (newCompleted) {
        toast.success(`"${target.title}" marked as completed!`);
      }
    } catch (err) {
      console.warn("Toggle complete API warning:", err);
    }
  };

  const filteredSelectedEvents = filterType === "all" ? selectedDayEvents : selectedDayEvents.filter((e) => e.type === filterType);

  if (loading) {
    return (
      <div className="p-6 max-w-6xl mx-auto flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground">Loading your calendar...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Calendar className="h-8 w-8 text-primary" />
              Calendar Planner
            </h1>
            <p className="text-muted-foreground mt-1">Schedule and plan your study sessions.</p>
          </div>
          <Button onClick={() => { resetForm(); setDialogOpen(true); }} className="bg-gradient-to-r from-primary to-accent">
            <Plus className="h-4 w-4 mr-2" />
            Schedule Session
          </Button>
        </header>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <Button variant="ghost" size="icon" onClick={() => navigateMonth(-1)}>
                    <ChevronLeft className="h-5 w-5" />
                  </Button>
                  <CardTitle className="text-xl font-bold">
                    {getMonthName(currentMonth)} {currentYear}
                  </CardTitle>
                  <Button variant="ghost" size="icon" onClick={() => navigateMonth(1)}>
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                    <div key={day} className="text-center text-xs font-semibold text-muted-foreground py-2">
                      {day}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {calendarDays.map((day, index) => {
                    if (day === null) {
                      return <div key={`empty-${index}`} className="aspect-square" />;
                    }
                    const dateKey = formatDateKey(currentYear, currentMonth, day);
                    const isToday = dateKey === today;
                    const isSelected = dateKey === selectedDate;
                    const dayEvents = eventsByDate[dateKey] || [];
                    const eventTypes = [...new Set(dayEvents.map((e) => e.type))];

                    return (
                      <button
                        key={dateKey}
                        onClick={() => selectDay(day)}
                        className={`aspect-square rounded-xl flex flex-col items-center justify-center gap-1 text-sm font-medium transition-all relative cursor-pointer ${
                          isSelected
                            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30 scale-105"
                            : isToday
                              ? "bg-primary/10 text-primary border border-primary/30 font-bold"
                              : "hover:bg-muted/60 text-foreground"
                        }`}
                      >
                        <span>{day}</span>
                        {eventTypes.length > 0 && (
                          <div className="flex gap-0.5">
                            {eventTypes.map((t) => (
                              <div
                                key={t}
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isSelected ? "bg-white/80" : EVENT_TYPE_CONFIG[t].bg
                                }`}
                              />
                            ))}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    Sessions for {new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <Select value={filterType} onValueChange={(v) => setFilterType(v as EventType | "all")}>
                      <SelectTrigger className="w-[120px] h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="study">Study</SelectItem>
                        <SelectItem value="quiz">Quiz</SelectItem>
                        <SelectItem value="review">Review</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <AnimatePresence mode="popLayout">
                  {filteredSelectedEvents.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center justify-center py-12 text-center space-y-3 bg-muted/20 border-2 border-dashed rounded-2xl"
                    >
                      <div className="p-3 bg-muted rounded-full">
                        <Calendar className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">No sessions scheduled</p>
                        <p className="text-sm text-muted-foreground">Click "Schedule Session" to plan a study block.</p>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="space-y-3">
                      {filteredSelectedEvents.map((event, index) => {
                        const cfg = EVENT_TYPE_CONFIG[event.type];
                        return (
                          <motion.div
                            key={event.id}
                            layout
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <Card className={`group transition-all hover:shadow-md ${event.completed ? "bg-green-500/5 border-green-500/20" : "bg-card"}`}>
                              <CardContent className="p-4">
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex items-start gap-3 flex-1">
                                    <div className={`mt-0.5 w-1 h-full min-h-[3rem] rounded-full ${cfg.bg}`} />
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                                        <h3 className={`font-bold text-sm ${event.completed ? "text-green-600 dark:text-green-400 line-through" : ""}`}>
                                          {event.title}
                                        </h3>
                                        <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${cfg.color}`}>
                                          {cfg.label}
                                        </Badge>
                                        {event.completed && (
                                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-green-500/10 text-green-500 border-green-500/30">
                                            Done
                                          </Badge>
                                        )}
                                      </div>
                                      <p className="text-xs text-muted-foreground mb-2">{event.course}</p>
                                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                          <Clock className="h-3 w-3" />
                                          {event.time}
                                        </span>
                                        <span className="flex items-center gap-1">
                                          <BookOpen className="h-3 w-3" />
                                          {event.duration}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8"
                                      onClick={() => handleToggleComplete(event.id)}
                                    >
                                      <CheckCircle2 className={`h-4 w-4 ${event.completed ? "text-green-500" : "text-muted-foreground"}`} />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                      onClick={() => handleDeleteEvent(event.id)}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
          >
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  Weekly Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-3 bg-primary/5 rounded-xl border border-primary/10">
                    <p className="text-2xl font-black">{weeklyStats.total}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Sessions</p>
                  </div>
                  <div className="text-center p-3 bg-green-500/5 rounded-xl border border-green-500/10">
                    <p className="text-2xl font-black text-green-500">{weeklyStats.completed}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Completed</p>
                  </div>
                </div>
                <div className="text-center p-3 bg-accent/5 rounded-xl border border-accent/10">
                  <p className="text-lg font-bold">{weeklyStats.totalHours}h</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Hours Planned</p>
                </div>
                <div className="space-y-2 pt-2 border-t border-border/40">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">By Type</p>
                  {(["study", "quiz", "review"] as EventType[]).map((type) => {
                    const cfg = EVENT_TYPE_CONFIG[type];
                    const count = weeklyStats.byType[type];
                    const pct = weeklyStats.total > 0 ? Math.round((count / weeklyStats.total) * 100) : 0;
                    return (
                      <div key={type} className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${cfg.bg}`} />
                        <span className="text-sm flex-1 capitalize">{cfg.label}</span>
                        <span className="text-sm font-bold">{count}</span>
                        <span className="text-xs text-muted-foreground w-10 text-right">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
          >
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-amber-500" />
                  Upcoming Sessions
                </CardTitle>
              </CardHeader>
              <CardContent>
                {upcomingEvents.length === 0 ? (
                  <div className="flex flex-col items-center py-6 text-center space-y-2">
                    <CheckCircle2 className="h-8 w-8 text-green-500" />
                    <p className="text-sm font-medium">All caught up!</p>
                    <p className="text-xs text-muted-foreground">No upcoming sessions.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {upcomingEvents.map((event) => {
                      const cfg = EVENT_TYPE_CONFIG[event.type];
                      const eventDate = new Date(event.date + "T00:00:00");
                      const isToday = event.date === today;
                      const isTomorrow = (() => {
                        const d = new Date();
                        d.setDate(d.getDate() + 1);
                        return event.date === formatDateKey(d.getFullYear(), d.getMonth(), d.getDate());
                      })();

                      let dateLabel = eventDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
                      if (isToday) dateLabel = "Today";
                      if (isTomorrow) dateLabel = "Tomorrow";

                      return (
                        <div key={event.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-muted/50 transition-colors group">
                          <div className={`w-2 h-2 rounded-full shrink-0 ${cfg.bg}`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate">{event.title}</p>
                            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                              <span>{dateLabel}</span>
                              <span>{event.time}</span>
                            </div>
                          </div>
                          <Badge variant="outline" className={`text-[9px] px-1.5 py-0 shrink-0 ${cfg.color}`}>
                            {cfg.label}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.35 }}
          >
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Edit className="h-4 w-4 text-primary" />
                  <span className="text-sm font-semibold">Quick Tip</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Consistent study sessions of 45-60 minutes are more effective than marathon cramming. Use the calendar to block focused time and stick to it!
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {(["study", "quiz", "review"] as EventType[]).map((type) => {
                    const cfg = EVENT_TYPE_CONFIG[type];
                    return (
                      <div key={type} className="flex items-center gap-1.5">
                        <div className={`w-2 h-2 rounded-full ${cfg.bg}`} />
                        <span className="text-[10px] text-muted-foreground capitalize">{cfg.label}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Schedule Study Session</DialogTitle>
            <DialogDescription>
              Plan a new study block for{" "}
              {new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Title</label>
              <Input
                placeholder="e.g. React Hooks Review"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="bg-background"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Course</label>
              <Select value={formCourse} onValueChange={setFormCourse}>
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Select a course" />
                </SelectTrigger>
                <SelectContent>
                  {COURSES.map((course) => (
                    <SelectItem key={course} value={course}>
                      {course}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Time</label>
                <Input
                  type="time"
                  value={formTime}
                  onChange={(e) => setFormTime(e.target.value)}
                  className="bg-background"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Duration</label>
                <Select value={formDuration} onValueChange={setFormDuration}>
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder="Duration" />
                  </SelectTrigger>
                  <SelectContent>
                    {DURATIONS.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Session Type</label>
              <Select value={formType} onValueChange={(v) => setFormType(v as EventType)}>
                <SelectTrigger className="bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="study">Study</SelectItem>
                  <SelectItem value="quiz">Quiz</SelectItem>
                  <SelectItem value="review">Review</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddEvent} className="bg-gradient-to-r from-primary to-accent">
              <Plus className="h-4 w-4 mr-2" />
              Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
