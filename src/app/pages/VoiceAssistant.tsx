import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Mic, MicOff, Volume2, VolumeX, Send, Sparkles,
  RotateCcw, Phone, PhoneOff, Settings, AudioLines
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { api } from "../utils/api";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";
import { voiceService, PlaybackRate } from "../utils/voiceService";

interface VoiceMessage {
  id: number;
  role: "user" | "ai";
  content: string;
  timestamp: Date;
}

const QUICK_COMMANDS = [
  "Explain Python basics",
  "Quiz me on React",
  "What is machine learning?",
  "How does DNS work?",
  "Explain OOP concepts",
  "Help me with CSS Flexbox",
];

function formatTime(ts: any): string {
  if (!ts) return "";
  try {
    const d = ts instanceof Date ? ts : new Date(ts);
    if (isNaN(d.getTime())) return typeof ts === "string" ? ts : "";
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

export function VoiceAssistant() {
  useSessionTracker("voice_assistant");

  const [messages, setMessages] = useState<VoiceMessage[]>([]);
  const [transcript, setTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [speechRate, setSpeechRate] = useState<PlaybackRate>(() => {
    const saved = localStorage.getItem("va_speech_rate");
    return saved ? (parseFloat(saved) as PlaybackRate) : 1.0;
  });
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>(() => {
    return localStorage.getItem("va_selected_voice") || "";
  });
  const [autoSpeak, setAutoSpeak] = useState<boolean>(() => {
    return localStorage.getItem("va_auto_speak") === "true";
  });
  const [error, setError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const messageIdCounter = useRef(messages.length);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isProcessing]);

  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis?.getVoices() || [];
      setAvailableVoices(voices.filter(v => v.lang.startsWith("en")));
    };
    loadVoices();
    window.speechSynthesis?.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis?.removeEventListener("voiceschanged", loadVoices);
    };
  }, []);

  useEffect(() => {
    voiceService.setRate(speechRate);
    localStorage.setItem("va_speech_rate", speechRate.toString());
  }, [speechRate]);

  useEffect(() => {
    localStorage.setItem("va_selected_voice", selectedVoice);
  }, [selectedVoice]);

  useEffect(() => {
    localStorage.setItem("va_auto_speak", autoSpeak.toString());
  }, [autoSpeak]);

  useEffect(() => {
    return () => {
      voiceService.stopSpeaking();
      voiceService.stopListening();
    };
  }, []);

  const nextId = useCallback(() => {
    messageIdCounter.current += 1;
    return messageIdCounter.current;
  }, []);

  const handleSpeak = useCallback((text: string) => {
    const id = nextId();
    voiceService.speak(
      id,
      text,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false),
      () => {
        setIsSpeaking(false);
        toast.error("Speech playback failed.");
      }
    );
  }, [nextId]);

  const handleStopSpeaking = async () => {
    await voiceService.stopSpeaking();
    setIsSpeaking(false);
  };

  const handleStartListening = async () => {
    setError(null);
    if (isListening) {
      await voiceService.stopListening();
      setIsListening(false);
      return;
    }

    if (isSpeaking) {
      await handleStopSpeaking();
    }

    setIsListening(true);
    setTranscript("");

    await voiceService.startListening(
      (partialText) => {
        setTranscript(partialText);
      },
      (finalText) => {
        if (finalText) setTranscript(finalText);
        setIsListening(false);
      },
      (err) => {
        setIsListening(false);
        setError(err);
        toast.error(err);
      },
      () => {
        setIsListening(false);
      }
    );
  };

  const sendVoiceMessage = async (text?: string) => {
    const messageText = text || transcript;
    if (!messageText.trim()) return;

    if (isListening) {
      await voiceService.stopListening();
      setIsListening(false);
    }

    if (isSpeaking) {
      await handleStopSpeaking();
    }

    const userMsg: VoiceMessage = {
      id: nextId(),
      role: "user",
      content: messageText,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setTranscript("");
    setIsProcessing(true);
    setError(null);

    try {
      const historyPayload = [...messages, userMsg].map(m => ({
        role: m.role === "ai" ? "ai" : "user",
        content: m.content,
      }));

      const res = await api.ai.chat(messageText, historyPayload);

      const aiMsg: VoiceMessage = {
        id: nextId(),
        role: "ai",
        content: res.reply,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMsg]);

      if (autoSpeak) {
        setTimeout(() => handleSpeak(res.reply), 400);
      }
    } catch (err: any) {
      const errMsg = err.message || "Failed to get AI response.";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEndCall = async () => {
    if (isListening) {
      await voiceService.stopListening();
      setIsListening(false);
    }
    if (isSpeaking) {
      await handleStopSpeaking();
    }
    setIsCallActive(false);
    setTranscript("");
    toast.info("Voice session ended.");
  };

  const handleStartCall = () => {
    setIsCallActive(true);
    setMessages([]);
    setTranscript("");
    setError(null);
    toast.success("Voice session started. Tap the mic to speak.");
  };

  const handleReset = async () => {
    if (isListening) {
      await voiceService.stopListening();
      setIsListening(false);
    }
    if (isSpeaking) {
      await handleStopSpeaking();
    }
    setMessages([]);
    setTranscript("");
    setError(null);
    setIsCallActive(false);
  };

  const handleQuickCommand = (cmd: string) => {
    setTranscript(cmd);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="h-[calc(100vh-8.25rem)] lg:h-[calc(100vh-4rem)] flex flex-col bg-gradient-to-br from-background via-background to-primary/5 overflow-hidden"
    >
      <div className="border-b border-border/50 bg-card/80 backdrop-blur-xl px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative shrink-0">
            <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-full blur-md opacity-50" />
            <div className="relative bg-gradient-to-r from-primary to-accent p-2 rounded-full">
              <AudioLines className="h-5 w-5 text-primary-foreground" />
            </div>
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold">Voice Assistant</h2>
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${isCallActive ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground/50"}`} />
              <span className="text-xs text-muted-foreground">
                {isCallActive ? (isListening ? "Listening..." : isSpeaking ? "Speaking..." : "Active Session") : "Standby"}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowSettings(!showSettings)}
            className="h-8 text-xs font-bold rounded-xl border-border/60 hover:bg-muted/50 cursor-pointer"
          >
            <Settings className="h-3.5 w-3.5 mr-1" />
            Settings
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleReset}
            className="h-8 text-xs font-bold rounded-xl border-border/60 hover:bg-muted/50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1" />
            Reset
          </Button>
          {isCallActive ? (
            <Button
              size="sm"
              variant="destructive"
              onClick={handleEndCall}
              className="h-8 text-xs font-bold rounded-xl cursor-pointer"
            >
              <PhoneOff className="h-3.5 w-3.5 mr-1" />
              End
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={handleStartCall}
              className="h-8 text-xs font-bold rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 cursor-pointer"
            >
              <Phone className="h-3.5 w-3.5 mr-1" />
              Start Session
            </Button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-b border-border/50 bg-card/60 backdrop-blur-xl"
          >
            <div className="px-4 sm:px-6 py-4 space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground">Speech Rate</label>
                  <div className="flex items-center gap-1 bg-muted/40 p-1 rounded-xl border border-border/50">
                    {([0.75, 1.0, 1.25] as PlaybackRate[]).map(rate => (
                      <button
                        key={rate}
                        onClick={() => setSpeechRate(rate)}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                          speechRate === rate
                            ? "bg-accent text-accent-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground">Voice</label>
                  <select
                    value={selectedVoice}
                    onChange={e => setSelectedVoice(e.target.value)}
                    className="text-xs bg-muted/40 border border-border/50 rounded-xl px-3 py-1.5 text-foreground cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/50"
                  >
                    <option value="">System Default</option>
                    {availableVoices.map(v => (
                      <option key={v.name} value={v.name}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-muted-foreground">Auto-Speak Responses</label>
                  <button
                    onClick={() => setAutoSpeak(!autoSpeak)}
                    className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl border transition-all cursor-pointer font-semibold ${
                      autoSpeak
                        ? "bg-primary/15 border-primary text-primary shadow-sm"
                        : "bg-muted/40 border-border/50 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {autoSpeak ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                    {autoSpeak ? "On" : "Off"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <div className="px-4 sm:px-6 py-2 bg-rose-500/15 border-b border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center justify-between">
          <span>{error}</span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setError(null)}
            className="h-6 text-[10px] text-rose-400 hover:text-rose-300"
          >
            Dismiss
          </Button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto min-h-0 p-4 sm:p-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {!isCallActive && messages.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-16 gap-6"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-full blur-2xl opacity-20 scale-150" />
                <div className="relative bg-gradient-to-r from-primary to-accent p-6 rounded-full">
                  <AudioLines className="h-10 w-10 text-primary-foreground" />
                </div>
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-xl font-bold">Hands-Free AI Tutor</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  Start a voice session and ask anything. The AI tutor will respond with both text and speech.
                </p>
              </div>
              <Button
                onClick={handleStartCall}
                className="h-10 px-6 text-sm font-bold rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 cursor-pointer"
              >
                <Phone className="h-4 w-4 mr-2" />
                Start Voice Session
              </Button>
            </motion.div>
          )}

          {isCallActive && messages.length === 0 && !isProcessing && (
            <div className="flex flex-col items-center justify-center py-8 gap-4">
              <p className="text-xs text-muted-foreground font-medium">
                Tap the microphone below to begin speaking
              </p>
            </div>
          )}

          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <Card
                  className={`max-w-[85%] ${
                    msg.role === "user"
                      ? "bg-gradient-to-r from-primary to-accent text-primary-foreground border-0 shadow-md"
                      : "bg-card/80 backdrop-blur border-border/50 shadow-sm"
                  }`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-2 mb-1">
                      {msg.role === "ai" && (
                        <Sparkles className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                      )}
                      <div className="whitespace-pre-wrap leading-relaxed text-sm">
                        {msg.content}
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/30">
                      <span className="text-[10px] opacity-60">
                        {formatTime(msg.timestamp)}
                      </span>
                      {msg.role === "ai" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleSpeak(msg.content)}
                          className="h-6 px-1.5 text-[10px] opacity-60 hover:opacity-100 cursor-pointer"
                        >
                          {isSpeaking ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>

          {isProcessing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <Card className="bg-card/80 backdrop-blur border-border/50">
                <CardContent className="p-4 flex items-center gap-2 text-xs text-muted-foreground font-medium">
                  <div className="flex gap-1">
                    <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                  <span>AI is thinking...</span>
                </CardContent>
              </Card>
            </motion.div>
          )}

          <div ref={scrollRef} />
        </div>
      </div>

      {isCallActive && messages.length > 0 && !isListening && !isProcessing && (
        <div className="px-4 sm:px-6 py-2 border-t border-border/50 bg-card/50 backdrop-blur">
          <div className="max-w-3xl mx-auto flex gap-2 overflow-x-auto pb-1">
            {QUICK_COMMANDS.map((cmd, i) => (
              <Badge
                key={i}
                variant="outline"
                onClick={() => handleQuickCommand(cmd)}
                className="cursor-pointer hover:bg-primary/10 transition-colors whitespace-nowrap text-xs py-1 shrink-0"
              >
                <Sparkles className="h-3 w-3 mr-1" />
                {cmd}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {isCallActive && (
        <div className="p-4 sm:p-6 border-t border-border/50 bg-card/80 backdrop-blur-xl">
          <div className="max-w-3xl mx-auto space-y-3">
            {isListening && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-center gap-2 text-rose-400 text-xs font-semibold"
              >
                <div className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                Listening... Speak now
              </motion.div>
            )}

            {transcript && (
              <div className="text-center">
                <p className="text-sm text-muted-foreground italic max-w-md mx-auto">
                  "{transcript}"
                </p>
              </div>
            )}

            {transcript && !isListening && !isProcessing && (
              <div className="flex justify-center">
                <Button
                  size="sm"
                  onClick={() => sendVoiceMessage()}
                  className="h-8 text-xs font-bold rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5 mr-1.5" />
                  Send
                </Button>
              </div>
            )}

            <div className="flex justify-center items-center gap-6">
              {isSpeaking && (
                <Button
                  size="icon"
                  variant="outline"
                  onClick={handleStopSpeaking}
                  className="h-12 w-12 rounded-full border-border/60 hover:bg-muted/50 cursor-pointer"
                >
                  <VolumeX className="h-5 w-5" />
                </Button>
              )}

              <div className="relative">
                {isListening && (
                  <>
                    <motion.div
                      animate={{ scale: [1, 1.6, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute inset-0 rounded-full bg-rose-500/20"
                    />
                    <motion.div
                      animate={{ scale: [1, 2, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
                      className="absolute inset-0 rounded-full bg-rose-500/10"
                    />
                  </>
                )}
                {isSpeaking && (
                  <>
                    <motion.div
                      animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.6, 0.3] }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute inset-0 rounded-full bg-primary/20"
                    />
                    <motion.div
                      animate={{ scale: [1, 1.8, 1], opacity: [0.15, 0.4, 0.15] }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
                      className="absolute inset-0 rounded-full bg-primary/10"
                    />
                    <motion.div
                      className="absolute -bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-0.5"
                    >
                      {[0, 1, 2, 3, 4].map(i => (
                        <motion.div
                          key={i}
                          animate={{ height: [4, 16, 4] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }}
                          className="w-1 bg-primary rounded-full"
                        />
                      ))}
                    </motion.div>
                  </>
                )}

                <Button
                  size="icon"
                  onClick={handleStartListening}
                  disabled={isProcessing}
                  className={`h-20 w-20 rounded-full text-white shadow-lg cursor-pointer transition-all relative z-10 ${
                    isListening
                      ? "bg-rose-500 hover:bg-rose-600 shadow-rose-500/40"
                      : "bg-gradient-to-r from-primary to-accent hover:opacity-90 shadow-primary/30"
                  }`}
                >
                  {isListening ? (
                    <MicOff className="h-8 w-8" />
                  ) : (
                    <Mic className="h-8 w-8" />
                  )}
                </Button>
              </div>

              {isSpeaking && (
                <div className="w-12" />
              )}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
