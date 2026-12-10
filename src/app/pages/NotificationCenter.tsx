import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Bell,
  BellOff,
  Check,
  CheckCheck,
  Trash2,
  Filter,
  Clock,
  MessageSquare,
  Award,
  BookOpen,
  Target,
  AlertCircle,
  Settings,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Switch } from "../components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

type NotificationType = "achievement" | "course" | "reminder" | "system" | "message";

interface AppNotification {
  id: number;
  type: NotificationType;
  title: string;
  description: string;
  timestamp: number;
  read: boolean;
  category: "mention" | "system";
}

const TYPE_CONFIG: Record<NotificationType, { icon: typeof Bell; color: string; bg: string }> = {
  achievement: { icon: Award, color: "text-yellow-500", bg: "bg-yellow-500/10 border-yellow-500/20" },
  course: { icon: BookOpen, color: "text-blue-500", bg: "bg-blue-500/10 border-blue-500/20" },
  reminder: { icon: Target, color: "text-purple-500", bg: "bg-purple-500/10 border-purple-500/20" },
  system: { icon: AlertCircle, color: "text-rose-500", bg: "bg-rose-500/10 border-rose-500/20" },
  message: { icon: MessageSquare, color: "text-emerald-500", bg: "bg-emerald-500/10 border-emerald-500/20" },
};

const MOCK_NOTIFICATIONS: AppNotification[] = [
  {
    id: 1,
    type: "achievement",
    title: "Badge Unlocked: Code Warrior",
    description: "You completed 10 coding challenges in a row. Keep up the great work!",
    timestamp: Date.now() - 1000 * 60 * 5,
    read: false,
    category: "system",
  },
  {
    id: 2,
    type: "message",
    title: "New message from Mentor Arjun",
    description: "Great progress on the React module! I've left some feedback on your last submission.",
    timestamp: Date.now() - 1000 * 60 * 30,
    read: false,
    category: "mention",
  },
  {
    id: 3,
    type: "course",
    title: "New lesson available",
    description: "Advanced TypeScript Patterns has been added to the Full Stack Mastery course.",
    timestamp: Date.now() - 1000 * 60 * 60 * 2,
    read: false,
    category: "system",
  },
  {
    id: 4,
    type: "reminder",
    title: "Daily goal reminder",
    description: "You're 20 minutes away from hitting your daily study goal. Keep going!",
    timestamp: Date.now() - 1000 * 60 * 60 * 4,
    read: true,
    category: "system",
  },
  {
    id: 5,
    type: "system",
    title: "Scheduled maintenance",
    description: "The platform will be under maintenance tonight from 2 AM to 4 AM IST.",
    timestamp: Date.now() - 1000 * 60 * 60 * 6,
    read: true,
    category: "system",
  },
  {
    id: 6,
    type: "message",
    title: "Mentioned in Discussion Forum",
    description: "Sarah tagged you in 'Best practices for React state management'.",
    timestamp: Date.now() - 1000 * 60 * 60 * 8,
    read: true,
    category: "mention",
  },
  {
    id: 7,
    type: "achievement",
    title: "Weekly streak: 7 days!",
    description: "You've studied every day this week. You earned a 2x points bonus.",
    timestamp: Date.now() - 1000 * 60 * 60 * 12,
    read: true,
    category: "system",
  },
  {
    id: 8,
    type: "course",
    title: "Course completion certificate ready",
    description: "Your certificate for 'JavaScript Fundamentals' is now available for download.",
    timestamp: Date.now() - 1000 * 60 * 60 * 24,
    read: false,
    category: "system",
  },
  {
    id: 9,
    type: "system",
    title: "Profile verification complete",
    description: "Your student profile has been verified. You now have access to all premium features.",
    timestamp: Date.now() - 1000 * 60 * 60 * 24 * 2,
    read: true,
    category: "system",
  },
  {
    id: 10,
    type: "message",
    title: "New reply to your comment",
    description: "Rohan replied to your comment on 'Understanding Closures in JavaScript'.",
    timestamp: Date.now() - 1000 * 60 * 60 * 24 * 3,
    read: true,
    category: "mention",
  },
  {
    id: 11,
    type: "reminder",
    title: "Upcoming live class",
    description: "Advanced System Design with Priya starts in 1 hour. Don't forget to join!",
    timestamp: Date.now() - 1000 * 60 * 60 * 24 * 3,
    read: true,
    category: "system",
  },
  {
    id: 12,
    type: "course",
    title: "Course recommendation",
    description: "Based on your skills, we recommend 'Machine Learning Foundations' — check it out!",
    timestamp: Date.now() - 1000 * 60 * 60 * 24 * 5,
    read: true,
    category: "system",
  },
];

function timeAgo(ts: number): string {
  const seconds = Math.floor((Date.now() - ts) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  return `${days}d ago`;
}

export function NotificationCenter() {
  useSessionTracker("notification_center");
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [preferences, setPreferences] = useState({
    pushEnabled: true,
    emailEnabled: false,
    achievements: true,
    courses: true,
    reminders: true,
    messages: true,
  });
  const [showPreferences, setShowPreferences] = useState(false);
  const [deletedIds, setDeletedIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    const timer = setTimeout(() => {
      setNotifications(MOCK_NOTIFICATIONS);
      setLoading(false);
    }, 700);
    return () => clearTimeout(timer);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read && !deletedIds.has(n.id)).length;

  const filteredNotifications = notifications.filter((n) => {
    if (deletedIds.has(n.id)) return false;
    if (activeTab === "all") return true;
    if (activeTab === "unread") return !n.read;
    if (activeTab === "mentions") return n.category === "mention";
    if (activeTab === "system") return n.category === "system";
    return true;
  });

  const markAsRead = useCallback((id: number) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
  }, []);

  const deleteNotification = useCallback((id: number) => {
    setDeletedIds((prev) => new Set(prev).add(id));
    toast.success("Notification removed");
  }, []);

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-muted-foreground">Loading notifications...</p>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-6 max-w-4xl mx-auto space-y-5 sm:space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
              <Bell className="h-6 w-6 sm:h-8 sm:w-8 text-primary shrink-0" />
              Notifications
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              {unreadCount > 0
                ? `${unreadCount} unread notification${unreadCount !== 1 ? "s" : ""}`
                : "You're all caught up"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPreferences(!showPreferences)}
              className="cursor-pointer"
            >
              <Settings className="h-4 w-4 mr-1.5" />
              Preferences
            </Button>
            {unreadCount > 0 && (
              <Button
                size="sm"
                onClick={markAllAsRead}
                className="cursor-pointer"
              >
                <CheckCheck className="h-4 w-4 mr-1.5" />
                Mark all read
              </Button>
            )}
          </div>
        </header>
      </motion.div>

      <AnimatePresence>
        {showPreferences && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-border/50 bg-card/80 backdrop-blur">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Settings className="h-4 w-4 text-primary" />
                  Notification Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Push Notifications</p>
                    <p className="text-xs text-muted-foreground">Receive push alerts on your device</p>
                  </div>
                  <Switch
                    checked={preferences.pushEnabled}
                    onCheckedChange={(checked) =>
                      setPreferences((p) => ({ ...p, pushEnabled: checked }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Email Notifications</p>
                    <p className="text-xs text-muted-foreground">Get notified via email</p>
                  </div>
                  <Switch
                    checked={preferences.emailEnabled}
                    onCheckedChange={(checked) =>
                      setPreferences((p) => ({ ...p, emailEnabled: checked }))
                    }
                  />
                </div>
                <div className="h-px bg-border/40" />
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Categories
                </p>
                {(
                  [
                    ["achievements", "Achievements"],
                    ["courses", "Courses"],
                    ["reminders", "Reminders"],
                    ["messages", "Messages"],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="flex items-center justify-between">
                    <p className="text-sm font-medium">{label}</p>
                    <Switch
                      checked={preferences[key]}
                      onCheckedChange={(checked) =>
                        setPreferences((p) => ({ ...p, [key]: checked }))
                      }
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-card/60 border border-border/40 rounded-xl p-1">
            <TabsTrigger value="all" className="rounded-lg">
              All
              <Badge variant="secondary" className="ml-1.5 text-[10px] px-1.5 py-0">
                {notifications.filter((n) => !deletedIds.has(n.id)).length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="unread" className="rounded-lg">
              Unread
              {unreadCount > 0 && (
                <Badge variant="secondary" className="ml-1.5 text-[10px] px-1.5 py-0">
                  {unreadCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="mentions" className="rounded-lg">
              Mentions
            </TabsTrigger>
            <TabsTrigger value="system" className="rounded-lg">
              System
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-2 mt-4">
            {filteredNotifications.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="border-border/30">
                  <CardContent className="flex flex-col items-center justify-center py-16 space-y-4">
                    <div className="p-4 rounded-2xl bg-muted/30">
                      <BellOff className="h-12 w-12 text-muted-foreground/40" />
                    </div>
                    <div className="text-center">
                      <p className="font-semibold text-lg">No notifications</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {activeTab === "unread"
                          ? "You've read all your notifications"
                          : activeTab === "mentions"
                            ? "No mentions yet"
                            : "Nothing here right now"}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <AnimatePresence mode="popLayout">
                {filteredNotifications.map((notification, index) => {
                  const config = TYPE_CONFIG[notification.type];
                  const TypeIcon = config.icon;

                  return (
                    <motion.div
                      key={notification.id}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20, scale: 0.95 }}
                      transition={{ delay: index * 0.04, duration: 0.3 }}
                    >
                      <Card
                        className={`group transition-all hover:shadow-md cursor-pointer ${
                          notification.read
                            ? "bg-card/60 border-border/30"
                            : "bg-primary/5 border-primary/20 shadow-sm shadow-primary/5"
                        }`}
                        onClick={() => markAsRead(notification.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <div className={`mt-0.5 p-2.5 rounded-xl border shrink-0 ${config.bg}`}>
                              <TypeIcon className={`h-5 w-5 ${config.color}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3
                                  className={`text-sm font-semibold ${
                                    notification.read
                                      ? "text-muted-foreground"
                                      : "text-foreground"
                                  }`}
                                >
                                  {notification.title}
                                </h3>
                                {!notification.read && (
                                  <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {notification.description}
                              </p>
                              <div className="flex items-center gap-3 mt-2">
                                <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {timeAgo(notification.timestamp)}
                                </span>
                                <Badge
                                  variant="outline"
                                  className="text-[10px] px-1.5 py-0 capitalize"
                                >
                                  {notification.type}
                                </Badge>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                              {!notification.read && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 cursor-pointer"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    markAsRead(notification.id);
                                  }}
                                >
                                  <Check className="h-4 w-4 text-muted-foreground" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 cursor-pointer hover:text-rose-500"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteNotification(notification.id);
                                }}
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
              </AnimatePresence>
            )}
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
