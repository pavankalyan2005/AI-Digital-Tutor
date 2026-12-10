import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import { motion } from "motion/react";
import {
  BookOpen, Clock, CheckCircle, ChevronRight, Play, AlertTriangle,
  RefreshCw, Layers, GraduationCap
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import { api } from "../utils/api";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

interface Course {
  id: string;
  title: string;
  description: string;
  skill: string;
  level: string;
  thumbnail: string;
  total_modules?: number;
  completed_modules?: number;
}

interface Topic {
  id: string | number;
  title: string;
  order_index: number;
  notes_content?: string;
  video_timestamp_seconds?: number | null;
  duration?: string;
  completed?: number;
}

function ModulesSkeleton() {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-pulse">
      <div className="relative overflow-hidden rounded-3xl border border-border/30 bg-card/40 p-6 h-40 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex gap-2">
            <div className="h-5 w-20 bg-muted rounded-full" />
            <div className="h-5 w-16 bg-muted rounded-full" />
          </div>
          <div className="h-8 w-2/3 bg-muted rounded-xl" />
          <div className="h-4 w-1/2 bg-muted rounded-lg" />
        </div>
        <div className="space-y-2 max-w-md pt-2">
          <div className="h-3 w-1/4 bg-muted rounded" />
          <div className="h-2 w-full bg-muted rounded-full" />
        </div>
      </div>
      <div className="space-y-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-24 bg-card/40 border border-border/30 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export function CourseModules() {
  const { courseId } = useParams<{ courseId: string }>();
  useSessionTracker("course-modules", courseId);

  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!courseId) return;

    async function loadData() {
      setLoading(true);
      try {
        const [courseData, topicsData] = await Promise.all([
          api.courses.getById(courseId!),
          api.courses.getCourseTopics(courseId!).catch(() => []),
        ]);
        setCourse(courseData);
        setModules(Array.isArray(topicsData) ? topicsData : []);
      } catch (err: any) {
        toast.error(err.message || "Failed to load course modules.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [courseId]);

  if (loading) {
    return <ModulesSkeleton />;
  }

  if (!course) {
    return (
      <div className="p-6 text-center max-w-lg mx-auto space-y-6 min-h-[400px] flex flex-col justify-center items-center">
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-full animate-bounce">
          <AlertTriangle className="h-12 w-12 text-rose-500" />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-black text-rose-500 uppercase tracking-wide">Course Not Found</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            The requested course could not be found in our database.
          </p>
        </div>
        <Link to="/app/skills">
          <Button className="rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground">
            Back to Skills Hub
          </Button>
        </Link>
      </div>
    );
  }

  const totalModules = modules.length;
  const completedCount = modules.filter((m) => m.completed === 1).length;
  const progressPercent = totalModules > 0 ? (completedCount / totalModules) * 100 : 0;

  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6 w-full max-w-full overflow-x-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-border/50 bg-gradient-to-r from-card to-card/60 backdrop-blur p-4 sm:p-6 shadow-2xl"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-primary/15 via-accent/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-3 sm:space-y-4 max-w-4xl">
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            <Badge className="bg-gradient-to-r from-primary to-accent border-0 text-primary-foreground text-xs">
              {course.skill}
            </Badge>
            <Badge variant="secondary" className="bg-background/80 text-xs">{course.level}</Badge>
            <Badge variant="outline" className="flex items-center gap-1 bg-background/40 uppercase text-[9px] sm:text-[10px]">
              <Layers className="h-3 w-3 text-accent" />
              {totalModules} Modules
            </Badge>
          </div>

          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text break-words">
            {course.title}
          </h1>

          <p className="text-muted-foreground text-xs sm:text-sm lg:text-base leading-relaxed break-words">
            {course.description}
          </p>

          <div className="space-y-2 max-w-md pt-1 sm:pt-2">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-muted-foreground uppercase tracking-wider text-[10px] sm:text-xs">Course Progress</span>
              <span className="text-primary font-extrabold text-[11px] sm:text-xs">
                {completedCount}/{totalModules} · {Math.round(progressPercent)}%
              </span>
            </div>
            <Progress value={progressPercent} className="h-2 rounded-full" />
          </div>
        </div>
      </motion.div>

      <div className="space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-black flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" />
            Course Modules
          </h2>
          <Link to={`/app/course/${courseId}`}>
            <Button variant="outline" size="sm" className="rounded-xl text-xs font-bold border-border/60 hover:bg-muted/10">
              <Play className="h-3.5 w-3.5 mr-1.5" />
              Watch Full Course
            </Button>
          </Link>
        </div>

        {modules.length === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center text-muted-foreground gap-4">
            <BookOpen className="h-14 w-14 opacity-25" />
            <h3 className="font-semibold text-lg">No Modules Available</h3>
            <p className="text-sm text-center max-w-sm">
              Course modules are being prepared. Check back soon!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {modules.map((mod, index) => {
              const isCompleted = mod.completed === 1;
              return (
                <motion.div
                  key={mod.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link to={`/app/learn/${mod.id}`}>
                    <div
                      className={`group p-4 sm:p-5 rounded-2xl border transition-all flex items-center gap-4 cursor-pointer ${
                        isCompleted
                          ? "bg-green-500/5 border-green-500/30 hover:border-green-500/50"
                          : "bg-card/50 border-border/40 hover:border-primary/40 hover:bg-card/70"
                      }`}
                    >
                      <div
                        className={`h-10 w-10 sm:h-12 sm:w-12 rounded-xl flex items-center justify-center shrink-0 font-black text-sm ${
                          isCompleted
                            ? "bg-green-500/20 text-green-500"
                            : "bg-primary/10 text-primary"
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6" />
                        ) : (
                          <span>{(mod.order_index ?? index + 1)}</span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-sm sm:text-base leading-tight break-words group-hover:text-primary transition-colors">
                            {mod.title}
                          </h3>
                          {isCompleted && (
                            <Badge className="text-[9px] bg-green-500/20 text-green-500 border-green-500/20 shrink-0">
                              Completed
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-muted-foreground flex-wrap">
                          {mod.video_timestamp_seconds != null && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {Math.floor(mod.video_timestamp_seconds / 60)}m
                            </span>
                          )}
                          <span>Module {(mod.order_index ?? index + 1)}</span>
                        </div>
                      </div>

                      <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
