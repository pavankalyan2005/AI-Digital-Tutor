import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Send,
  Bot,
  User,
  RotateCcw,
  Sparkles,
  Clock,
  CheckCircle2,
  Mic,
  Code,
  Brain,
  MessageSquare,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { api } from "../utils/api";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

interface ChatMessage {
  id: number;
  role: "user" | "ai";
  content: string;
  timestamp: Date;
}

type InterviewType = "technical" | "behavioral" | "general";

const INTERVIEW_TYPES: { key: InterviewType; label: string; icon: any; description: string; color: string }[] = [
  {
    key: "technical",
    label: "Technical",
    icon: Code,
    description: "Data structures, algorithms, system design & coding challenges",
    color: "from-blue-500 to-cyan-500",
  },
  {
    key: "behavioral",
    label: "Behavioral",
    icon: Brain,
    description: "STAR method, leadership, teamwork & situational questions",
    color: "from-purple-500 to-pink-500",
  },
  {
    key: "general",
    label: "General",
    icon: MessageSquare,
    description: "Career goals, strengths, weaknesses & industry fit",
    color: "from-emerald-500 to-teal-500",
  },
];

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function formatMessageTime(ts: any): string {
  if (!ts) return "";
  try {
    const d = ts instanceof Date ? ts : new Date(ts);
    if (isNaN(d.getTime())) return typeof ts === "string" ? ts : "";
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

export function MockInterview() {
  useSessionTracker("mock_interview");

  const [phase, setPhase] = useState<"welcome" | "interview" | "summary">("welcome");
  const [interviewType, setInterviewType] = useState<InterviewType | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [messageCount, setMessageCount] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const typeConfig = INTERVIEW_TYPES.find((t) => t.key === interviewType);

  useEffect(() => {
    if (phase === "interview") {
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const startInterview = useCallback(async (type: InterviewType) => {
    setInterviewType(type);
    setPhase("interview");
    setElapsedSeconds(0);
    setMessageCount(0);
    setMessages([]);
    setIsLoading(true);

    const promptMap: Record<InterviewType, string> = {
      technical:
        "You are a senior technical interviewer. Start a technical mock interview. Ask the candidate about their background and then proceed with a technical question. Be professional and encouraging.",
      behavioral:
        "You are an experienced HR interviewer. Start a behavioral mock interview using the STAR method. Ask the candidate to tell you about themselves and then proceed with situational questions.",
      general:
        "You are a friendly career coach conducting a general mock interview. Start by welcoming the candidate and asking about their career goals and what role they are interviewing for.",
    };

    try {
      const res = await api.ai.interview([], promptMap[type]);
      const aiMessage: ChatMessage = {
        id: 1,
        role: "ai",
        content: res.reply || res.response || res.message || "Welcome to your mock interview! Let's get started.",
        timestamp: new Date(),
      };
      setMessages([aiMessage]);
      setMessageCount(1);
    } catch (err: any) {
      toast.error(err.message || "Failed to start interview.");
      const fallback: ChatMessage = {
        id: 1,
        role: "ai",
        content:
          "Welcome to your mock interview! I'm your AI interviewer today. Let's begin — can you start by introducing yourself and sharing a bit about your background?",
        timestamp: new Date(),
      };
      setMessages([fallback]);
      setMessageCount(1);
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, []);

  const sendMessage = useCallback(async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: messages.length + 1,
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    setMessageCount((prev) => prev + 1);

    const chatHistory = [...messages, userMessage].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const res = await api.ai.interview(
        chatHistory,
        userMessage.content
      );

      const aiMessage: ChatMessage = {
        id: messages.length + 2,
        role: "ai",
        content: res.reply || res.response || res.message || "Thank you for your response. Let me ask the next question.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
      setMessageCount((prev) => prev + 1);
    } catch (err: any) {
      toast.error(err.message || "Failed to get AI response.");
      const fallback: ChatMessage = {
        id: messages.length + 2,
        role: "ai",
        content: "Thank you for that answer. Could you elaborate a bit more on your experience? I'd like to understand your approach better.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, fallback]);
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [input, isLoading, messages]);

  const endInterview = useCallback(async () => {
    setIsLoading(true);
    const summaryPrompt =
      "Please provide a comprehensive summary of this mock interview. Include: 1) Overall impression of the candidate, 2) Key strengths demonstrated, 3) Areas for improvement, 4) Specific tips for the actual interview, 5) A score out of 10 for interview readiness. Format your response clearly with sections.";

    const chatHistory = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const res = await api.ai.interview(chatHistory, summaryPrompt);
      const summaryMessage: ChatMessage = {
        id: messages.length + 1,
        role: "ai",
        content: res.reply || res.response || res.message || "Interview complete. Great effort!",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, summaryMessage]);
    } catch (err: any) {
      toast.error(err.message || "Failed to generate summary.");
    } finally {
      setIsLoading(false);
      setPhase("summary");
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [messages]);

  const resetInterview = useCallback(() => {
    setPhase("welcome");
    setInterviewType(null);
    setMessages([]);
    setInput("");
    setElapsedSeconds(0);
    setMessageCount(0);
    setIsLoading(false);
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  if (phase === "welcome") {
    return (
      <div className="p-6 max-w-5xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl border border-border/50 bg-gradient-to-r from-card via-card/70 to-background backdrop-blur-xl p-8 shadow-2xl"
        >
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-primary/20 via-accent/10 to-transparent rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 text-center space-y-4 max-w-2xl mx-auto">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-full blur-md opacity-50" />
                <div className="relative bg-gradient-to-r from-primary to-accent p-3 rounded-full">
                  <Bot className="h-8 w-8 text-primary-foreground" />
                </div>
              </div>
            </div>
            <Badge className="bg-gradient-to-r from-primary to-accent border-0 text-primary-foreground font-bold px-4 py-1">
              AI-Powered Mock Interviews
            </Badge>
            <h1 className="text-3xl lg:text-4xl font-black text-foreground tracking-tight leading-tight">
              Ace Your Next Interview
            </h1>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-lg mx-auto">
              Practice with our AI interviewer that adapts to your responses, provides real-time feedback, and gives you a comprehensive performance summary at the end.
            </p>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {INTERVIEW_TYPES.map((type, index) => {
            const Icon = type.icon;
            return (
              <motion.div
                key={type.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -4 }}
              >
                <Card className="border-border/50 bg-card/65 backdrop-blur-md rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all h-full cursor-pointer group" onClick={() => startInterview(type.key)}>
                  <div className={`h-2 bg-gradient-to-r ${type.color}`} />
                  <CardHeader className="space-y-3">
                    <div className={`inline-flex p-3 rounded-2xl bg-gradient-to-br ${type.color} text-white w-fit group-hover:scale-105 transition-transform`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-xl font-black text-foreground group-hover:text-primary transition-colors">
                      {type.label}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {type.description}
                    </p>
                    <Button className={`w-full rounded-xl bg-gradient-to-r ${type.color} text-white font-bold shadow-md cursor-pointer`}>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Start Interview
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {[
            { label: "AI-Powered", value: "Real-time feedback" },
            { label: "Adaptive", value: "Follow-up questions" },
            { label: "Structured", value: "Interview format" },
            { label: "Summary", value: "Detailed scoring" },
          ].map((item, idx) => (
            <Card key={idx} className="border-border/40 bg-card/40 backdrop-blur rounded-2xl p-4 text-center">
              <p className="text-xs font-black text-primary">{item.label}</p>
              <p className="text-[11px] text-muted-foreground mt-1">{item.value}</p>
            </Card>
          ))}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8.25rem)] lg:h-[calc(100vh-4rem)] flex flex-col bg-gradient-to-br from-background via-background to-primary/5 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-b border-border/50 bg-card/80 backdrop-blur-xl px-4 sm:px-6 py-3 flex items-center justify-between gap-3 shrink-0"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className={`relative shrink-0`}>
            <div className={`absolute inset-0 bg-gradient-to-r ${typeConfig?.color || "from-primary to-accent"} rounded-full blur-md opacity-50`} />
            <div className={`relative bg-gradient-to-r ${typeConfig?.color || "from-primary to-accent"} p-2 rounded-full`}>
              <Bot className="h-5 w-5 text-white" />
            </div>
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold truncate">
              {typeConfig?.label || "Mock"} Interview
            </h2>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs text-muted-foreground truncate">
                {phase === "summary" ? "Interview Complete" : "In Progress"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border/50 bg-muted/30 text-xs font-bold text-foreground">
            <Clock className="h-3.5 w-3.5 text-primary" />
            {formatTime(elapsedSeconds)}
          </div>

          <Badge variant="outline" className="text-[10px] font-bold hidden sm:flex">
            {messageCount} messages
          </Badge>

          {phase === "interview" && (
            <Button
              size="sm"
              variant="destructive"
              onClick={endInterview}
              disabled={isLoading || messages.length < 2}
              className="rounded-xl text-xs font-bold cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
              End Interview
            </Button>
          )}

          <Button
            size="sm"
            variant="outline"
            onClick={resetInterview}
            className="rounded-xl text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1" />
            <span className="hidden sm:inline">New</span>
          </Button>
        </div>
      </motion.div>

      {phase === "summary" && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="bg-emerald-500/10 border-b border-emerald-500/30 px-6 py-3 flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400 font-semibold shrink-0"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>Interview completed — review your summary below</span>
          </div>
          <Badge variant="outline" className="border-emerald-500/40 text-emerald-600 dark:text-emerald-400 text-[10px] bg-emerald-500/10">
            Duration: {formatTime(elapsedSeconds)}
          </Badge>
        </motion.div>
      )}

      <div className="flex-1 overflow-y-auto min-h-0 p-4 sm:p-6 scroll-smooth">
        <div className="max-w-4xl mx-auto space-y-6">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`flex gap-4 ${message.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
                    message.role === "ai"
                      ? `bg-gradient-to-r ${typeConfig?.color || "from-primary to-accent"} text-white ring-2 ring-primary/20`
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {message.role === "ai" ? (
                    <Bot className="h-5 w-5" />
                  ) : (
                    <User className="h-5 w-5" />
                  )}
                </div>

                <div className={`flex-1 max-w-2xl ${message.role === "user" ? "flex justify-end" : ""}`}>
                  <Card
                    className={`p-4 ${
                      message.role === "user"
                        ? "bg-gradient-to-r from-primary to-accent text-primary-foreground border-0 shadow-md"
                        : "bg-card/80 backdrop-blur border-border/50 shadow-sm"
                    }`}
                  >
                    <div className="whitespace-pre-wrap leading-relaxed text-sm">
                      {message.content}
                    </div>
                  </Card>
                  <span className="text-[10px] text-muted-foreground mt-1.5 block">
                    {formatMessageTime(message.timestamp)}
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-4"
            >
              <div className={`h-10 w-10 rounded-full flex items-center justify-center bg-gradient-to-r ${typeConfig?.color || "from-primary to-accent"} text-white ring-2 ring-primary/20 shrink-0`}>
                <Bot className="h-5 w-5" />
              </div>
              <Card className="p-4 bg-card/80 backdrop-blur border-border/50">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                  <div className="flex gap-1">
                    <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                  <span>Interviewer is thinking...</span>
                </div>
              </Card>
            </motion.div>
          )}

          <div ref={scrollRef} />
        </div>
      </div>

      {phase === "interview" && (
        <div className="p-4 sm:p-6 border-t border-border/50 bg-card/80 backdrop-blur-xl shrink-0">
          <div className="max-w-4xl mx-auto">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex gap-2 sm:gap-3"
            >
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="rounded-2xl cursor-pointer shrink-0"
              >
                <Mic className="h-5 w-5" />
              </Button>

              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your answer here..."
                className="flex-1 rounded-2xl text-sm"
                disabled={isLoading}
              />

              <Button
                type="submit"
                size="icon"
                className="rounded-2xl bg-gradient-to-r from-primary to-accent hover:shadow-lg hover:shadow-primary/30 cursor-pointer shrink-0"
                disabled={!input.trim() || isLoading}
              >
                <Send className="h-5 w-5" />
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
