import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import {
  Sparkles,
  Heart,
  Star,
  Trophy,
  Target,
  Flame,
  Sun,
  Cloud,
  Coffee,
  Send,
  RefreshCw,
  BookOpen,
  Brain,
  Zap,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { ScrollArea } from "../components/ui/scroll-area";
import { api } from "../utils/api";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

const QUOTES = [
  { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", icon: Star },
  { text: "The only way to do great work is to love what you do.", icon: Heart },
  { text: "Don't watch the clock; do what it does. Keep going.", icon: Flame },
  { text: "Every expert was once a beginner.", icon: BookOpen },
  { text: "Believe you can and you're halfway there.", icon: Target },
  { text: "Small daily improvements lead to stunning results.", icon: Zap },
  { text: "Your limitation—it's only your imagination.", icon: Brain },
  { text: "Dream big. Start small. Act now.", icon: Sun },
  { text: "Hard work beats talent when talent doesn't work hard.", icon: Flame },
  { text: "The secret of getting ahead is getting started.", icon: Sparkles },
];

const QUICK_PROMPTS = [
  { label: "I'm feeling stuck", icon: Cloud, prompt: "I'm feeling stuck with my learning. Can you help me get unstuck and find motivation again?" },
  { label: "Give me encouragement", icon: Heart, prompt: "Can you give me some encouragement? I need a boost to keep going." },
  { label: "Study tips", icon: BookOpen, prompt: "What are some effective study tips to help me learn better and stay focused?" },
  { label: "How to stay consistent", icon: Target, prompt: "How can I stay consistent with my studies even when I don't feel like it?" },
];

const MOODS = [
  { emoji: "😄", label: "Great", color: "text-green-400" },
  { emoji: "🙂", label: "Good", color: "text-blue-400" },
  { emoji: "😐", label: "Okay", color: "text-yellow-400" },
  { emoji: "😔", label: "Tough", color: "text-orange-400" },
  { emoji: "😞", label: "Struggling", color: "text-red-400" },
];

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface Achievement {
  title: string;
  description: string;
  icon: string;
  date: string;
}

interface Goal {
  id: string;
  text: string;
  completed: boolean;
}

interface GratitudeEntry {
  text: string;
  date: string;
}

export function AIMotivationCoach() {
  const { sessionData } = useSessionTracker();
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [streak, setStreak] = useState(0);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [newGoal, setNewGoal] = useState("");
  const [gratitudeEntries, setGratitudeEntries] = useState<GratitudeEntry[]>([]);
  const [newGratitude, setNewGratitude] = useState("");
  const [personalizedTips, setPersonalizedTips] = useState<string[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const progress = await api.stats.getProgress();
      if (progress) {
        if (progress.streak) {
          setStreak(progress.streak);
        }
        if (progress.achievements) {
          setAchievements(progress.achievements.slice(0, 4));
        }
        if (progress.topics) {
          generateTips(progress.topics, progress.streak || 0);
        }
      }
    } catch {
      toast.error("Failed to load progress data");
    }
  };

  const generateTips = (topics: string[], currentStreak: number) => {
    const tips: string[] = [];
    if (topics.length > 0) {
      tips.push(`Focus on your strength in "${topics[0]}" and build from there.`);
    }
    if (currentStreak > 3) {
      tips.push("Your streak is impressive! Keep the momentum going daily.");
    } else {
      tips.push("Try to study at least 15 minutes each day to build a habit.");
    }
    if (topics.length > 2) {
      tips.push("You're covering diverse topics—try spaced repetition for better retention.");
    }
    tips.push("Break your study sessions into 25-minute blocks with short breaks.");
    tips.push("Teach what you've learned to someone else—it's the best way to solidify knowledge.");
    setPersonalizedTips(tips.slice(0, 4));
  };

  const sendMessage = async (prompt?: string) => {
    const text = prompt || inputValue.trim();
    if (!text || isLoading) return;

    const userMessage: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      const contextPrompt = `You are a warm, supportive, and knowledgeable motivation coach. The user has been studying${streak > 0 ? ` for ${streak} days in a row` : ""}. ${selectedMood !== null ? `They currently feel ${MOODS[selectedMood].label.toLowerCase()}.` : ""} Respond with empathy, actionable advice, and encouragement. Keep responses concise but meaningful. ${text}`;

      const response = await api.ai.chat(contextPrompt, messages.slice(-10));

      if (response) {
        const assistantMessage: Message = { role: "assistant", content: response };
        setMessages((prev) => [...prev, assistantMessage]);
      }
    } catch {
      toast.error("Failed to get AI response. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleMoodSelect = (index: number) => {
    setSelectedMood(index);
    toast.success(`Mood set to ${MOODS[index].label}. Thanks for sharing!`);
    if (index <= 1) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `That's great to hear! Feeling ${MOODS[index].label.toLowerCase()} is a wonderful place to be. Let's channel this energy into achieving even more. What would you like to focus on today?` },
      ]);
    } else if (index === 2) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Feeling okay is perfectly normal. Remember, consistency matters more than perfection. Take it one step at a time—I'm here to help you through it." },
      ]);
    } else {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "I hear you, and it's okay to have tough days. What you're feeling is valid. Let's take this moment to breathe and reset. You've already shown resilience by being here. Would you like to talk about what's weighing on you?" },
      ]);
    }
  };

  const addGoal = () => {
    if (!newGoal.trim()) return;
    const goal: Goal = {
      id: Date.now().toString(),
      text: newGoal.trim(),
      completed: false,
    };
    setGoals((prev) => [...prev, goal]);
    setNewGoal("");
    toast.success("Goal added!");
  };

  const toggleGoal = (id: string) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id === id) {
          const updated = { ...g, completed: !g.completed };
          if (updated.completed) {
            toast.success("Goal completed! Great work!");
          }
          return updated;
        }
        return g;
      })
    );
  };

  const deleteGoal = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const addGratitude = () => {
    if (!newGratitude.trim()) return;
    const entry: GratitudeEntry = {
      text: newGratitude.trim(),
      date: new Date().toLocaleDateString(),
    };
    setGratitudeEntries((prev) => [entry, ...prev]);
    setNewGratitude("");
    toast.success("Gratitude entry saved!");
  };

  const refreshQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
  };

  const currentQuote = QUOTES[quoteIndex];
  const QuoteIcon = currentQuote.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-3">
        <Sparkles className="h-8 w-8 text-purple-500" />
        <h1 className="text-3xl font-bold">AI Motivation Coach</h1>
      </div>

      <Card className="bg-gradient-to-br from-purple-900/40 to-indigo-900/40 border-purple-500/30">
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <QuoteIcon className="h-10 w-10 text-purple-400 shrink-0" />
              <div>
                <p className="text-lg font-medium italic text-purple-100">
                  "{currentQuote.text}"
                </p>
                <p className="text-sm text-purple-300 mt-1">— Daily Inspiration</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={refreshQuote}
              className="shrink-0 text-purple-300 hover:text-purple-100 hover:bg-purple-500/20"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-purple-500" />
                AI Coach Chat
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ScrollArea className="h-[400px] pr-4">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground py-8">
                    <Sparkles className="h-12 w-12 mb-4 text-purple-400 opacity-50" />
                    <p className="text-lg font-medium">Start a conversation</p>
                    <p className="text-sm mt-1">
                      Ask your AI coach anything about motivation, study habits, or goals.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {messages.map((msg, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className={`flex ${
                          msg.role === "user" ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg px-4 py-3 ${
                            msg.role === "user"
                              ? "bg-purple-600 text-white"
                              : "bg-secondary text-secondary-foreground"
                          }`}
                        >
                          <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        </div>
                      </motion.div>
                    ))}
                    {isLoading && (
                      <div className="flex justify-start">
                        <div className="bg-secondary rounded-lg px-4 py-3">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <div className="flex gap-1">
                              <span className="animate-bounce">●</span>
                              <span className="animate-bounce" style={{ animationDelay: "0.1s" }}>●</span>
                              <span className="animate-bounce" style={{ animationDelay: "0.2s" }}>●</span>
                            </div>
                            Thinking...
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>
                )}
              </ScrollArea>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {QUICK_PROMPTS.map((qp) => {
                  const QPIcon = qp.icon;
                  return (
                    <Button
                      key={qp.label}
                      variant="outline"
                      size="sm"
                      onClick={() => sendMessage(qp.prompt)}
                      disabled={isLoading}
                      className="text-xs h-auto py-2 px-3 justify-start gap-2"
                    >
                      <QPIcon className="h-3 w-3 shrink-0" />
                      {qp.label}
                    </Button>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <Input
                  placeholder="Ask your AI coach..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isLoading}
                  className="flex-1"
                />
                <Button
                  onClick={() => sendMessage()}
                  disabled={!inputValue.trim() || isLoading}
                  size="icon"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sun className="h-5 w-5 text-yellow-500" />
                Mood Tracker
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3 justify-center">
                {MOODS.map((mood, index) => (
                  <Button
                    key={mood.label}
                    variant={selectedMood === index ? "default" : "outline"}
                    size="lg"
                    onClick={() => handleMoodSelect(index)}
                    className={`flex flex-col gap-1 h-auto py-3 px-5 ${
                      selectedMood === index
                        ? "ring-2 ring-purple-500 bg-purple-600"
                        : ""
                    }`}
                  >
                    <span className="text-2xl">{mood.emoji}</span>
                    <span className={`text-xs font-medium ${
                      selectedMood === index ? "" : mood.color
                    }`}>
                      {mood.label}
                    </span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-pink-500" />
                Gratitude Journal
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="What are you grateful for today?"
                  value={newGratitude}
                  onChange={(e) => setNewGratitude(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") addGratitude();
                  }}
                  className="flex-1"
                />
                <Button onClick={addGratitude} disabled={!newGratitude.trim()}>
                  Save
                </Button>
              </div>
              <ScrollArea className="h-[200px]">
                <div className="space-y-2">
                  {gratitudeEntries.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Start your gratitude practice by writing what you appreciate.
                    </p>
                  ) : (
                    gratitudeEntries.map((entry, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 p-3 rounded-lg bg-pink-500/10 border border-pink-500/20"
                      >
                        <Heart className="h-4 w-4 text-pink-400 mt-0.5 shrink-0" />
                        <div>
                          <p className="text-sm">{entry.text}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {entry.date}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-orange-900/40 to-red-900/40 border-orange-500/30">
            <CardContent className="p-6 text-center">
              <Flame className="h-12 w-12 mx-auto text-orange-400 mb-2" />
              <p className="text-4xl font-bold text-orange-300">{streak}</p>
              <p className="text-sm text-orange-200 mt-1">Day Streak</p>
              {streak >= 7 && (
                <Badge className="mt-2 bg-orange-500/20 text-orange-300 border-orange-500/30">
                  🔥 On Fire!
                </Badge>
              )}
              {streak >= 3 && streak < 7 && (
                <Badge className="mt-2 bg-blue-500/20 text-blue-300 border-blue-500/30">
                  Building Momentum
                </Badge>
              )}
              {streak < 3 && (
                <p className="text-xs text-orange-300/70 mt-2">
                  Keep showing up daily to build your streak!
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Trophy className="h-5 w-5 text-yellow-500" />
                Achievements
              </CardTitle>
            </CardHeader>
            <CardContent>
              {achievements.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Complete challenges to unlock achievements!
                </p>
              ) : (
                <div className="space-y-3">
                  {achievements.map((achievement, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-center gap-3 p-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20"
                    >
                      <span className="text-2xl">{achievement.icon}</span>
                      <div>
                        <p className="text-sm font-medium">{achievement.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {achievement.description}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Target className="h-5 w-5 text-green-500" />
                Goal Reminders
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  placeholder="Add a new goal..."
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") addGoal();
                  }}
                  className="flex-1 text-sm"
                />
                <Button onClick={addGoal} disabled={!newGoal.trim()} size="sm">
                  Add
                </Button>
              </div>
              <ScrollArea className="h-[200px]">
                <div className="space-y-2">
                  {goals.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Set goals to track your progress.
                    </p>
                  ) : (
                    goals.map((goal) => (
                      <div
                        key={goal.id}
                        className="flex items-center gap-2 p-2 rounded-lg bg-secondary/50"
                      >
                        <button
                          onClick={() => toggleGoal(goal.id)}
                          className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
                            goal.completed
                              ? "bg-green-500 border-green-500"
                              : "border-muted-foreground hover:border-green-400"
                          }`}
                        >
                          {goal.completed && (
                            <svg
                              className="h-3 w-3 text-white"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={3}
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          )}
                        </button>
                        <span
                          className={`text-sm flex-1 ${
                            goal.completed ? "line-through text-muted-foreground" : ""
                          }`}
                        >
                          {goal.text}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteGoal(goal.id)}
                          className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                        >
                          ×
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Zap className="h-5 w-5 text-blue-500" />
                Personalized Tips
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {personalizedTips.map((tip, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.15 }}
                    className="flex items-start gap-2 p-2 rounded-lg bg-blue-500/10 border border-blue-500/20"
                  >
                    <Coffee className="h-4 w-4 text-blue-400 mt-0.5 shrink-0" />
                    <p className="text-sm">{tip}</p>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>

          {sessionData && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <BookOpen className="h-5 w-5 text-indigo-500" />
                  Session Stats
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Today&apos;s Focus Time</span>
                    <span className="font-medium">
                      {sessionData.focusTime ? Math.round(sessionData.focusTime / 60) : 0}m
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tasks Completed</span>
                    <span className="font-medium">{sessionData.tasksCompleted || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Session Quality</span>
                    <span className="font-medium">
                      {sessionData.qualityScore
                        ? `${sessionData.qualityScore}%`
                        : "N/A"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </motion.div>
  );
}
