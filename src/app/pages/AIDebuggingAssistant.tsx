import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Bug, Play, Copy, Trash2, AlertTriangle, CheckCircle2,
  Code, Sparkles, RotateCcw, Loader2, History, Trash
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Textarea } from "../components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "../components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { api } from "../utils/api";
import { useSessionTracker } from "../hooks/useSessionTracker";
import { toast } from "sonner";

interface DebugSession {
  id: number;
  code: string;
  language: string;
  error: string;
  suggestion: string;
  timestamp: string;
}

export function AIDebuggingAssistant() {
  useSessionTracker("debugging");

  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [language, setLanguage] = useState("python");
  const [languages, setLanguages] = useState<{ name: string; value: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedError, setCopiedError] = useState(false);
  const [copiedSuggestion, setCopiedSuggestion] = useState(false);
  const [history, setHistory] = useState<DebugSession[]>(() => {
    try {
      const stored = localStorage.getItem("debug_history");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [activeTab, setActiveTab] = useState("editor");

  useEffect(() => {
    loadLanguages();
  }, []);

  const loadLanguages = async () => {
    try {
      const res = await api.code.getLanguages();
      if (res.languages && Array.isArray(res.languages)) {
        setLanguages(
          res.languages.map((l: any) => ({
            name: l.name || l,
            value: l.id || l.name || l,
          }))
        );
      }
    } catch {
      setLanguages([
        { name: "Python", value: "python" },
        { name: "JavaScript", value: "javascript" },
        { name: "TypeScript", value: "typescript" },
        { name: "Java", value: "java" },
        { name: "C++", value: "cpp" },
        { name: "C", value: "c" },
        { name: "Go", value: "go" },
        { name: "Rust", value: "rust" },
      ]);
    }
  };

  const handleRunCode = async () => {
    if (!code.trim()) {
      toast.error("Please enter some code to run.");
      return;
    }
    setRunning(true);
    setError("");
    try {
      const res = await api.code.executeCode(language, code);
      if (res.error || res.stderr) {
        setError(res.error || res.stderr);
        toast.error("Code execution failed. Check the error output.");
      } else if (res.stdout) {
        toast.success("Code executed successfully! No errors detected.");
      } else {
        toast.success("Code executed successfully.");
      }
    } catch (err: any) {
      const errMsg = err.message || "Failed to execute code.";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setRunning(false);
    }
  };

  const handleDebugWithAI = async () => {
    if (!code.trim()) {
      toast.error("Please enter code to debug.");
      return;
    }
    const errorToSend = error.trim() || "No error output captured. The user wants a general code review and potential bug analysis.";
    setLoading(true);
    setSuggestion("");
    try {
      toast.info("Analyzing code with AI...");
      const res = await api.ai.debug(code, errorToSend);
      const debugResult = res.suggestion || res.debug || res.result || JSON.stringify(res);
      setSuggestion(debugResult);
      toast.success("AI debugging analysis complete!");

      const newSession: DebugSession = {
        id: Date.now(),
        code,
        language,
        error: errorToSend,
        suggestion: debugResult,
        timestamp: new Date().toLocaleString(),
      };
      const updated = [newSession, ...history.slice(0, 49)];
      setHistory(updated);
      localStorage.setItem("debug_history", JSON.stringify(updated));
    } catch (err: any) {
      toast.error(err.message || "Failed to get AI debugging suggestions.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string, type: "code" | "error" | "suggestion") => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    if (type === "code") {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } else if (type === "error") {
      setCopiedError(true);
      setTimeout(() => setCopiedError(false), 2000);
    } else {
      setCopiedSuggestion(true);
      setTimeout(() => setCopiedSuggestion(false), 2000);
    }
    toast.success(`${type === "code" ? "Code" : type === "error" ? "Error" : "Suggestion"} copied to clipboard!`);
  };

  const handleClear = () => {
    setCode("");
    setError("");
    setSuggestion("");
    toast.info("Editor cleared.");
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem("debug_history");
    toast.info("Debug history cleared.");
  };

  const handleLoadFromHistory = (session: DebugSession) => {
    setCode(session.code);
    setLanguage(session.language);
    setError(session.error);
    setSuggestion(session.suggestion);
    setActiveTab("editor");
    toast.info("Loaded session from history.");
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-border/50 bg-gradient-to-r from-card via-card/75 to-background backdrop-blur-xl p-8 shadow-2xl"
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-red-500/20 via-orange-500/15 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-4 max-w-3xl">
          <div className="flex items-center gap-2">
            <Badge className="bg-gradient-to-r from-red-500 to-orange-500 border-0 text-white font-bold px-3 py-1">
              AI Debugging Assistant 🐛
            </Badge>
            <Badge variant="outline" className="text-xs">
              Powered by AI Analysis
            </Badge>
          </div>
          <h1 className="text-3xl lg:text-4xl font-black text-foreground tracking-tight leading-tight">
            Debug Code Errors with AI Intelligence
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Paste your code, run it to capture errors, and let AI analyze and suggest fixes. Track your debugging history and learn from every bug.
          </p>
        </div>
      </motion.div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-card/60 border border-border/40 rounded-2xl p-1">
          <TabsTrigger
            value="editor"
            className="rounded-xl px-5 py-2.5 text-xs font-bold data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-primary-foreground cursor-pointer"
          >
            <Code className="h-3.5 w-3.5 mr-1.5" />
            Editor & Debug
          </TabsTrigger>
          <TabsTrigger
            value="history"
            className="rounded-xl px-5 py-2.5 text-xs font-bold data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-primary-foreground cursor-pointer"
          >
            <History className="h-3.5 w-3.5 mr-1.5" />
            Debug History ({history.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="editor" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <Card className="border-border/50 bg-card/70 backdrop-blur-md rounded-3xl overflow-hidden shadow-xl">
                <CardHeader className="border-b border-border/40 bg-card/90 px-6 py-4 flex flex-row items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 text-primary">
                      <Code className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-sm font-black text-foreground">Code Editor</CardTitle>
                      <p className="text-[10px] text-muted-foreground">Paste or write your code</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger className="w-[140px] rounded-xl text-xs bg-background/60 border-border/50 cursor-pointer">
                        <SelectValue placeholder="Language" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-border/50">
                        {languages.map((lang) => (
                          <SelectItem key={lang.value} value={lang.value} className="text-xs rounded-lg cursor-pointer">
                            {lang.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Badge variant="outline" className="text-[10px] uppercase">
                      {language}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Paste your code here...&#10;&#10;Example:&#10;def divide(a, b):&#10;    return a / b&#10;&#10;result = divide(10, 0)"
                    className="min-h-[320px] bg-transparent border-0 rounded-none resize-none focus-visible:ring-0 focus-visible:ring-offset-0 text-sm font-mono text-foreground placeholder:text-muted-foreground/40 p-6 leading-relaxed"
                  />
                </CardContent>
              </Card>

              <div className="flex gap-3">
                <Button
                  onClick={handleRunCode}
                  disabled={running || !code.trim()}
                  className="flex-1 rounded-xl py-5 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-bold cursor-pointer shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-shadow"
                >
                  {running ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Play className="h-4 w-4 mr-2" />
                  )}
                  {running ? "Running..." : "Run Code"}
                </Button>
                <Button
                  onClick={handleDebugWithAI}
                  disabled={loading || !code.trim()}
                  className="flex-1 rounded-xl py-5 bg-gradient-to-r from-primary to-accent text-primary-foreground font-bold cursor-pointer shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-shadow"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Sparkles className="h-4 w-4 mr-2" />
                  )}
                  {loading ? "Analyzing..." : "Debug with AI"}
                </Button>
                <Button
                  onClick={handleClear}
                  variant="outline"
                  className="rounded-xl px-4 border-border/60 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                <Button
                  onClick={() => handleCopy(code, "code")}
                  variant="outline"
                  className="rounded-xl px-4 border-border/60 cursor-pointer"
                >
                  {copiedCode ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              {error && (
                <Card className="border-red-500/30 bg-red-500/5 backdrop-blur-md rounded-3xl overflow-hidden shadow-xl">
                  <CardHeader className="border-b border-red-500/20 bg-red-500/10 px-6 py-4 flex flex-row items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-red-500/20 text-red-400">
                        <AlertTriangle className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-sm font-black text-red-400">Error Output</CardTitle>
                        <p className="text-[10px] text-red-400/70">Captured from code execution</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(error, "error")}
                      className="rounded-xl text-xs cursor-pointer"
                    >
                      {copiedError ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </Button>
                  </CardHeader>
                  <CardContent className="p-6">
                    <pre className="text-xs font-mono text-red-400 whitespace-pre-wrap break-words leading-relaxed">
                      {error}
                    </pre>
                  </CardContent>
                </Card>
              )}

              {suggestion && (
                <Card className="border-emerald-500/30 bg-emerald-500/5 backdrop-blur-md rounded-3xl overflow-hidden shadow-xl">
                  <CardHeader className="border-b border-emerald-500/20 bg-emerald-500/10 px-6 py-4 flex flex-row items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-sm font-black text-emerald-400">AI Debugging Suggestion</CardTitle>
                        <p className="text-[10px] text-emerald-400/70">Analysis and recommended fix</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(suggestion, "suggestion")}
                      className="rounded-xl text-xs cursor-pointer"
                    >
                      {copiedSuggestion ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="text-xs leading-relaxed whitespace-pre-wrap font-sans text-foreground">
                      {suggestion}
                    </div>
                  </CardContent>
                </Card>
              )}

              {!error && !suggestion && (
                <Card className="border-border/50 bg-card/70 backdrop-blur-md rounded-3xl overflow-hidden shadow-xl min-h-[300px] flex items-center justify-center">
                  <CardContent className="text-center space-y-4 p-8">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 inline-block mx-auto">
                      <Bug className="h-10 w-10 text-primary/60" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-foreground">Ready to Debug</h3>
                      <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                        Paste your code in the editor, run it to capture any errors, then click "Debug with AI" for intelligent suggestions.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <History className="h-4 w-4 text-primary" /> Recent Debugging Sessions
            </h3>
            {history.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearHistory}
                className="text-xs text-red-400 hover:text-red-300 cursor-pointer"
              >
                <Trash className="h-3.5 w-3.5 mr-1.5" />
                Clear All
              </Button>
            )}
          </div>

          {history.length === 0 ? (
            <Card className="border-border/50 bg-card/70 rounded-3xl p-12 text-center">
              <CardContent className="space-y-3">
                <RotateCcw className="h-10 w-10 text-muted-foreground/40 mx-auto" />
                <p className="text-xs text-muted-foreground">No debugging sessions yet. Debug some code to see your history here.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {history.map((session) => (
                <Card
                  key={session.id}
                  className="border-border/50 bg-card/70 backdrop-blur-md rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
                  onClick={() => handleLoadFromHistory(session)}
                >
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-primary/20 text-primary border-primary/30 text-[10px] uppercase font-bold">
                          {session.language}
                        </Badge>
                        {session.error && session.error !== "No error output captured. The user wants a general code review and potential bug analysis." ? (
                          <Badge variant="destructive" className="text-[10px]">Had Error</Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px] text-emerald-400 border-emerald-500/30">No Error</Badge>
                        )}
                      </div>
                      <span className="text-[10px] text-muted-foreground">{session.timestamp}</span>
                    </div>
                    <div className="bg-background/40 rounded-xl p-3 max-h-[80px] overflow-hidden">
                      <pre className="text-[10px] font-mono text-muted-foreground whitespace-pre-wrap truncate leading-relaxed">
                        {session.code.substring(0, 200)}
                      </pre>
                    </div>
                    <p className="text-[10px] text-muted-foreground line-clamp-2">
                      {session.suggestion.substring(0, 150)}...
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
