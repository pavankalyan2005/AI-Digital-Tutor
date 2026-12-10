import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Coffee,
  Brain,
  Volume2,
  VolumeX,
  Bell,
  BellOff,
  Maximize,
  Minimize,
  Clock,
  Target,
  CheckCircle2,
  Settings,
  Plus,
  Trash2,
  Sparkles,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import { Slider } from "../components/ui/slider";
import { Switch } from "../components/ui/switch";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

type TimerMode = "work" | "shortBreak" | "longBreak";

interface FocusTask {
  id: number;
  text: string;
  done: boolean;
}

interface TimerDurations {
  work: number;
  shortBreak: number;
  longBreak: number;
}

interface DayStats {
  totalFocusMinutes: number;
  sessionsCompleted: number;
  tasksDone: number;
}

const AMBIENT_SOUNDS = ["Rain", "Forest", "White Noise", "None"] as const;

const STORAGE_KEY = "focus-mode-state";

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as { durations: TimerDurations; autoStart: boolean; dnd: boolean; ambient: string };
  } catch {}
  return null;
}

export function FocusMode() {
  useSessionTracker("focus_mode");

  const saved = useRef(loadSavedState());

  const [durations, setDurations] = useState<TimerDurations>(
    saved.current?.durations ?? { work: 25, shortBreak: 5, longBreak: 20 }
  );
  const [mode, setMode] = useState<TimerMode>("work");
  const [secondsLeft, setSecondsLeft] = useState(durations.work * 60);
  const [running, setRunning] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const [autoStart, setAutoStart] = useState(saved.current?.autoStart ?? false);
  const [dnd, setDnd] = useState(saved.current?.dnd ?? false);
  const [ambient, setAmbient] = useState(saved.current?.ambient ?? "None");
  const [tasks, setTasks] = useState<FocusTask[]>([]);
  const [newTaskText, setNewTaskText] = useState("");
  const [stats, setStats] = useState<DayStats>({ totalFocusMinutes: 0, sessionsCompleted: 0, tasksDone: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [taskInputFocused, setTaskInputFocused] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalSeconds = durations[mode] * 60;
  const progress = totalSeconds > 0 ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0;
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ durations, autoStart, dnd, ambient })
    );
  }, [durations, autoStart, dnd, ambient]);

  const switchMode = useCallback(
    (next: TimerMode) => {
      setMode(next);
      setSecondsLeft(durations[next] * 60);
      setRunning(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
    },
    [durations]
  );

  const completeSession = useCallback(() => {
    if (mode === "work") {
      const newCount = sessionsCompleted + 1;
      setSessionsCompleted(newCount);
      setStats((prev) => ({
        totalFocusMinutes: prev.totalFocusMinutes + durations.work,
        sessionsCompleted: prev.sessionsCompleted + 1,
        tasksDone: prev.tasksDone,
      }));
      toast.success(`Pomodoro #${newCount} completed! Time for a break.`);
      if (newCount % 4 === 0) {
        switchMode("longBreak");
      } else {
        switchMode("shortBreak");
      }
    } else {
      toast.success("Break over! Ready to focus?");
      switchMode("work");
    }
    if (autoStart) {
      setTimeout(() => setRunning(true), 500);
    }
  }, [mode, sessionsCompleted, durations, switchMode, autoStart]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            completeSession();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, completeSession]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const togglePlay = () => setRunning((r) => !r);

  const resetTimer = () => {
    setRunning(false);
    setSecondsLeft(durations[mode] * 60);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  };

  const addTask = () => {
    const text = newTaskText.trim();
    if (!text) return;
    setTasks((prev) => [...prev, { id: Date.now(), text, done: false }]);
    setNewTaskText("");
  };

  const toggleTask = (id: number) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const newDone = !t.done;
          if (newDone) {
            setStats((s) => ({ ...s, tasksDone: s.tasksDone + 1 }));
            toast.success("Task completed!");
          } else {
            setStats((s) => ({ ...s, tasksDone: Math.max(0, s.tasksDone - 1) }));
          }
          return { ...t, done: newDone };
        }
        return t;
      })
    );
  };

  const deleteTask = (id: number) => {
    setTasks((prev) => {
      const task = prev.find((t) => t.id === id);
      if (task?.done) {
        setStats((s) => ({ ...s, tasksDone: Math.max(0, s.tasksDone - 1) }));
      }
      return prev.filter((t) => t.id !== id);
    });
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  const ringRadius = 120;
  const ringStroke = 8;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (progress / 100) * ringCircumference;

  const modeConfig: Record<TimerMode, { label: string; icon: typeof Brain; color: string; gradient: string }> = {
    work: { label: "Focus Time", icon: Brain, color: "text-rose-500", gradient: "from-rose-500 to-orange-500" },
    shortBreak: { label: "Short Break", icon: Coffee, color: "text-emerald-500", gradient: "from-emerald-500 to-teal-500" },
    longBreak: { label: "Long Break", icon: Coffee, color: "text-blue-500", gradient: "from-blue-500 to-indigo-500" },
  };

  const currentConfig = modeConfig[mode];
  const ModeIcon = currentConfig.icon;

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
              <Timer className="h-8 w-8 text-rose-500" />
              Focus Mode
            </h1>
            <p className="text-muted-foreground mt-1">Distraction-free study with Pomodoro timer</p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              className="cursor-pointer"
              onClick={() => {
                setDnd((d) => {
                  const next = !d;
                  toast(next ? "Do Not Disturb enabled" : "Do Not Disturb disabled");
                  return next;
                });
              }}
            >
              {dnd ? <BellOff className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="cursor-pointer"
              onClick={toggleFullscreen}
            >
              {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="cursor-pointer"
              onClick={() => setShowSettings((s) => !s)}
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </header>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Card className="border-border/50 bg-card/80 backdrop-blur overflow-hidden">
              <CardContent className="p-8 flex flex-col items-center">
                <div className="flex items-center gap-2 mb-6">
                  {(["work", "shortBreak", "longBreak"] as TimerMode[]).map((m) => {
                    const cfg = modeConfig[m];
                    const Icon = cfg.icon;
                    return (
                      <Button
                        key={m}
                        variant={mode === m ? "default" : "ghost"}
                        size="sm"
                        className={`cursor-pointer ${mode === m ? `bg-gradient-to-r ${cfg.gradient} text-white` : ""}`}
                        onClick={() => switchMode(m)}
                      >
                        <Icon className="h-4 w-4 mr-1" />
                        {cfg.label}
                      </Button>
                    );
                  })}
                </div>

                <div className="relative w-[280px] h-[280px] flex items-center justify-center">
                  <svg
                    width="280"
                    height="280"
                    viewBox="0 0 280 280"
                    className="absolute inset-0 -rotate-90"
                  >
                    <circle
                      cx="140"
                      cy="140"
                      r={ringRadius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={ringStroke}
                      className="text-muted/30"
                    />
                    <circle
                      cx="140"
                      cy="140"
                      r={ringRadius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={ringStroke}
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      className={`transition-all duration-1000 ease-linear ${
                        mode === "work"
                          ? "text-rose-500"
                          : mode === "shortBreak"
                            ? "text-emerald-500"
                            : "text-blue-500"
                      }`}
                    />
                  </svg>
                  <div className="text-center z-10">
                    <motion.p
                      key={secondsLeft}
                      initial={{ scale: running ? 1.02 : 1 }}
                      animate={{ scale: 1 }}
                      className="text-6xl font-mono font-bold tabular-nums"
                    >
                      {formatTime(secondsLeft)}
                    </motion.p>
                    <p className={`text-sm font-semibold mt-2 ${currentConfig.color}`}>
                      <ModeIcon className="h-4 w-4 inline mr-1" />
                      {currentConfig.label}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 mt-8">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-12 w-12 rounded-full cursor-pointer"
                    onClick={resetTimer}
                  >
                    <RotateCcw className="h-5 w-5" />
                  </Button>
                  <Button
                    size="icon"
                    className={`h-16 w-16 rounded-full cursor-pointer bg-gradient-to-r ${currentConfig.gradient} text-white shadow-lg hover:shadow-xl transition-shadow`}
                    onClick={togglePlay}
                  >
                    {running ? <Pause className="h-7 w-7" /> : <Play className="h-7 w-7 ml-0.5" />}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-12 w-12 rounded-full cursor-pointer"
                    onClick={() => {
                      setAmbient((a) => {
                        const idx = AMBIENT_SOUNDS.indexOf(a as typeof AMBIENT_SOUNDS[number]);
                        const next = AMBIENT_SOUNDS[(idx + 1) % AMBIENT_SOUNDS.length];
                        return next;
                      });
                    }}
                  >
                    {ambient === "None" ? (
                      <VolumeX className="h-5 w-5" />
                    ) : (
                      <Volume2 className="h-5 w-5" />
                    )}
                  </Button>
                </div>

                <div className="mt-4">
                  <Badge variant="outline" className="text-xs">
                    {ambient !== "None" ? `${ambient} playing` : "No ambient sound"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <AnimatePresence>
            {showSettings && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="border-border/50 bg-card/80 backdrop-blur">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Settings className="h-5 w-5" />
                      Timer Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Work Duration</label>
                        <span className="text-sm font-mono font-bold text-rose-500">{durations.work} min</span>
                      </div>
                      <Slider
                        value={[durations.work]}
                        min={15}
                        max={60}
                        step={5}
                        onValueChange={([v]) => {
                          setDurations((d) => ({ ...d, work: v }));
                          if (mode === "work" && !running) setSecondsLeft(v * 60);
                        }}
                      />
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Short Break</label>
                        <span className="text-sm font-mono font-bold text-emerald-500">{durations.shortBreak} min</span>
                      </div>
                      <Slider
                        value={[durations.shortBreak]}
                        min={3}
                        max={15}
                        step={1}
                        onValueChange={([v]) => {
                          setDurations((d) => ({ ...d, shortBreak: v }));
                          if (mode === "shortBreak" && !running) setSecondsLeft(v * 60);
                        }}
                      />
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Long Break</label>
                        <span className="text-sm font-mono font-bold text-blue-500">{durations.longBreak} min</span>
                      </div>
                      <Slider
                        value={[durations.longBreak]}
                        min={15}
                        max={30}
                        step={5}
                        onValueChange={([v]) => {
                          setDurations((d) => ({ ...d, longBreak: v }));
                          if (mode === "longBreak" && !running) setSecondsLeft(v * 60);
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-border/40">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-amber-500" />
                        <span className="text-sm font-medium">Auto-start next session</span>
                      </div>
                      <Switch checked={autoStart} onCheckedChange={setAutoStart} />
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-medium">Ambient Sound</label>
                      <div className="grid grid-cols-2 gap-2">
                        {AMBIENT_SOUNDS.map((sound) => (
                          <Button
                            key={sound}
                            variant={ambient === sound ? "default" : "outline"}
                            size="sm"
                            className={`cursor-pointer ${ambient === sound ? "bg-gradient-to-r from-violet-500 to-purple-500 text-white" : ""}`}
                            onClick={() => setAmbient(sound)}
                          >
                            {sound === "None" ? <VolumeX className="h-4 w-4 mr-1" /> : <Volume2 className="h-4 w-4 mr-1" />}
                            {sound}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Target className="h-5 w-5 text-amber-500" />
                  Session Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-muted/30 rounded-xl p-4 text-center">
                    <Clock className="h-5 w-5 text-rose-500 mx-auto mb-1" />
                    <p className="text-2xl font-bold">{stats.totalFocusMinutes}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Focus min</p>
                  </div>
                  <div className="bg-muted/30 rounded-xl p-4 text-center">
                    <Brain className="h-5 w-5 text-purple-500 mx-auto mb-1" />
                    <p className="text-2xl font-bold">{stats.sessionsCompleted}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Sessions</p>
                  </div>
                  <div className="bg-muted/30 rounded-xl p-4 text-center col-span-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500 mx-auto mb-1" />
                    <p className="text-2xl font-bold">{stats.tasksDone}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Tasks Done</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Pomodoros today</span>
                    <span className="font-bold">{sessionsCompleted} / {sessionsCompleted > 0 ? Math.ceil(sessionsCompleted / 4) * 4 : 0}</span>
                  </div>
                  <Progress
                    value={sessionsCompleted > 0 ? ((sessionsCompleted % 4) / 4) * 100 : 0}
                    className="h-2"
                  />
                  <p className="text-[10px] text-muted-foreground">
                    {sessionsCompleted % 4 === 0 && sessionsCompleted > 0
                      ? "Long break time!"
                      : `${4 - (sessionsCompleted % 4)} pomodoro${4 - (sessionsCompleted % 4) !== 1 ? "s" : ""} until long break`}
                  </p>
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
                <CardTitle className="text-lg flex items-center gap-2">
                  <Target className="h-5 w-5 text-emerald-500" />
                  Focus Tasks
                  {tasks.length > 0 && (
                    <Badge variant="outline" className="ml-auto text-xs">
                      {tasks.filter((t) => t.done).length}/{tasks.length}
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add a focus task..."
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    onFocus={() => setTaskInputFocused(true)}
                    onBlur={() => setTaskInputFocused(false)}
                    onKeyDown={(e) => e.key === "Enter" && addTask()}
                    className="flex-1 bg-muted/50 border border-border/50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-shadow"
                  />
                  <Button
                    size="icon"
                    variant="outline"
                    className="shrink-0 cursor-pointer"
                    onClick={addTask}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  <AnimatePresence>
                    {tasks.length === 0 && !taskInputFocused && (
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="text-xs text-muted-foreground text-center py-4"
                      >
                        No tasks yet. Add one to stay focused!
                      </motion.p>
                    )}
                    {tasks.map((task) => (
                      <motion.div
                        key={task.id}
                        layout
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border transition-colors ${
                          task.done
                            ? "bg-emerald-500/5 border-emerald-500/20"
                            : "bg-muted/20 border-border/30 hover:border-border/60"
                        }`}
                      >
                        <button
                          className="cursor-pointer shrink-0"
                          onClick={() => toggleTask(task.id)}
                        >
                          <CheckCircle2
                            className={`h-5 w-5 transition-colors ${
                              task.done ? "text-emerald-500" : "text-muted-foreground hover:text-primary"
                            }`}
                          />
                        </button>
                        <span
                          className={`flex-1 text-sm ${
                            task.done ? "line-through text-muted-foreground" : ""
                          }`}
                        >
                          {task.text}
                        </span>
                        <button
                          className="cursor-pointer shrink-0 text-muted-foreground hover:text-destructive transition-colors"
                          onClick={() => deleteTask(task.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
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
                <CardTitle className="text-lg flex items-center gap-2">
                  <Bell className="h-5 w-5 text-blue-500" />
                  Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {dnd ? <BellOff className="h-4 w-4 text-orange-500" /> : <Bell className="h-4 w-4 text-muted-foreground" />}
                    <span className="text-sm font-medium">Do Not Disturb</span>
                  </div>
                  <Switch checked={dnd} onCheckedChange={(v) => {
                    setDnd(v);
                    toast(v ? "DND enabled — notifications paused" : "DND disabled");
                  }} />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    <span className="text-sm font-medium">Auto-start sessions</span>
                  </div>
                  <Switch checked={autoStart} onCheckedChange={setAutoStart} />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {ambient !== "None" ? <Volume2 className="h-4 w-4 text-violet-500" /> : <VolumeX className="h-4 w-4 text-muted-foreground" />}
                    <span className="text-sm font-medium">Ambient Sound</span>
                  </div>
                  <Badge variant="outline" className="text-xs">{ambient}</Badge>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
