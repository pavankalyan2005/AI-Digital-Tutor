import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FileText,
  Download,
  Share2,
  Plus,
  Trash2,
  Edit,
  Sparkles,
  User,
  Mail,
  Phone,
  MapPin,
  Globe,
  Briefcase,
  GraduationCap,
  Award,
  Code,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import { api } from "../utils/api";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  title: string;
}

interface Experience {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  description: string;
}

interface Skill {
  name: string;
  proficiency: number;
  category: string;
}

interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string;
  link: string;
}

interface ResumeData {
  personal: PersonalInfo;
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: Skill[];
  projects: Project[];
}

interface ResumeDraft {
  id: string;
  name: string;
  data: ResumeData;
  template: string;
  savedAt: string;
}

type TemplateType = "minimal" | "professional" | "creative";

const EMPTY_RESUME: ResumeData = {
  personal: { fullName: "", email: "", phone: "", location: "", website: "", title: "" },
  summary: "",
  experience: [],
  education: [],
  skills: [],
  projects: [],
};

const TEMPLATE_COLORS: Record<TemplateType, { primary: string; accent: string; bg: string }> = {
  minimal: { primary: "#1e293b", accent: "#6366f1", bg: "#ffffff" },
  professional: { primary: "#0f172a", accent: "#2563eb", bg: "#f8fafc" },
  creative: { primary: "#1e1b4b", accent: "#a855f7", bg: "#faf5ff" },
};

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function AIResumeBuilder() {
  useSessionTracker("ai-resume-builder");

  const [resume, setResume] = useState<ResumeData>({ ...EMPTY_RESUME });
  const [template, setTemplate] = useState<TemplateType>("minimal");
  const [activeTab, setActiveTab] = useState("personal");
  const [aiGenerating, setAiGenerating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState<ResumeDraft[]>([]);
  const [draftName, setDraftName] = useState("");
  const [showDrafts, setShowDrafts] = useState(false);
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillCategory, setNewSkillCategory] = useState("");

  useEffect(() => {
    loadInitialData();
    loadDrafts();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [progressRes, skillsRes, coursesRes] = await Promise.allSettled([
        api.stats.getProgress(),
        api.stats.getSkillDistribution(),
        api.stats.getEnrolledCourses(),
      ]);

      const personalUpdate: Partial<PersonalInfo> = {};

      if (progressRes.status === "fulfilled") {
        const p = progressRes.value as any;
        if (p.full_name || p.name) personalUpdate.fullName = p.full_name || p.name;
        if (p.email) personalUpdate.email = p.email;
        if (p.phone) personalUpdate.phone = p.phone;
        if (p.location) personalUpdate.location = p.location;
      }

      setResume((prev) => ({
        ...prev,
        personal: { ...prev.personal, ...personalUpdate },
      }));

      const newSkills: Skill[] = [];
      if (skillsRes.status === "fulfilled" && Array.isArray(skillsRes.value)) {
        skillsRes.value.forEach((s: any) => {
          newSkills.push({
            name: s.skill || s.name || s.skill_name || "Unknown",
            proficiency: s.proficiency || s.level || s.progress || 70,
            category: s.category || "General",
          });
        });
      }

      const newEducation: Education[] = [];
      if (coursesRes.status === "fulfilled" && Array.isArray(coursesRes.value)) {
        coursesRes.value.forEach((c: any) => {
          newEducation.push({
            id: generateId(),
            institution: "AI Digital Tutor",
            degree: c.completed ? "Completed" : "In Progress",
            field: c.title || c.course_name || "Course",
            startDate: c.enrolled_date || c.created_at || "",
            endDate: c.completed_date || "",
            description: c.description || "",
          });
        });
      }

      setResume((prev) => ({
        ...prev,
        skills: prev.skills.length === 0 ? newSkills : prev.skills,
        education: prev.education.length === 0 ? newEducation : prev.education,
      }));
    } catch {
      toast.error("Failed to load profile data");
    } finally {
      setLoading(false);
    }
  };

  const loadDrafts = () => {
    try {
      const stored = localStorage.getItem("resume-drafts");
      if (stored) setDrafts(JSON.parse(stored));
    } catch { /* empty */ }
  };

  const saveDraftsToStorage = (updated: ResumeDraft[]) => {
    setDrafts(updated);
    localStorage.setItem("resume-drafts", JSON.stringify(updated));
  };

  const saveDraft = () => {
    if (!draftName.trim()) {
      toast.error("Enter a draft name");
      return;
    }
    const draft: ResumeDraft = {
      id: generateId(),
      name: draftName.trim(),
      data: resume,
      template,
      savedAt: new Date().toISOString(),
    };
    saveDraftsToStorage([...drafts, draft]);
    setDraftName("");
    toast.success("Draft saved");
  };

  const loadDraft = (draft: ResumeDraft) => {
    setResume(draft.data);
    setTemplate(draft.template as TemplateType);
    setShowDrafts(false);
    toast.success("Draft loaded");
  };

  const deleteDraft = (id: string) => {
    saveDraftsToStorage(drafts.filter((d) => d.id !== id));
    toast.success("Draft deleted");
  };

  const updatePersonal = (field: keyof PersonalInfo, value: string) => {
    setResume((prev) => ({
      ...prev,
      personal: { ...prev.personal, [field]: value },
    }));
  };

  const addExperience = () => {
    setResume((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        { id: generateId(), company: "", role: "", startDate: "", endDate: "", current: false, description: "" },
      ],
    }));
  };

  const updateExperience = (id: string, field: keyof Experience, value: any) => {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    }));
  };

  const removeExperience = (id: string) => {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.filter((e) => e.id !== id),
    }));
  };

  const addEducationEntry = () => {
    setResume((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { id: generateId(), institution: "", degree: "", field: "", startDate: "", endDate: "", description: "" },
      ],
    }));
  };

  const updateEducation = (id: string, field: keyof Education, value: string) => {
    setResume((prev) => ({
      ...prev,
      education: prev.education.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    }));
  };

  const removeEducationEntry = (id: string) => {
    setResume((prev) => ({
      ...prev,
      education: prev.education.filter((e) => e.id !== id),
    }));
  };

  const addSkill = () => {
    if (!newSkillName.trim()) return;
    setResume((prev) => ({
      ...prev,
      skills: [...prev.skills, { name: newSkillName.trim(), proficiency: 50, category: newSkillCategory.trim() || "General" }],
    }));
    setNewSkillName("");
    setNewSkillCategory("");
  };

  const updateSkillProficiency = (index: number, value: number) => {
    setResume((prev) => ({
      ...prev,
      skills: prev.skills.map((s, i) => (i === index ? { ...s, proficiency: value } : s)),
    }));
  };

  const removeSkill = (index: number) => {
    setResume((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index),
    }));
  };

  const addProjectEntry = () => {
    setResume((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        { id: generateId(), name: "", description: "", technologies: "", link: "" },
      ],
    }));
  };

  const updateProject = (id: string, field: keyof Project, value: string) => {
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, [field]: value } : p)),
    }));
  };

  const removeProjectEntry = (id: string) => {
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  const generateAISummary = async () => {
    setAiGenerating(true);
    try {
      const skillsList = resume.skills.map((s) => s.name).join(", ");
      const rolesList = resume.experience.map((e) => e.role).filter(Boolean).join(", ");
      const prompt = [
        "Write a professional resume summary (3-4 sentences).",
        "Name: " + (resume.personal.fullName || "Professional"),
        "Title: " + (resume.personal.title || "Developer"),
        "Skills: " + (skillsList || "various technical skills"),
        "Experience roles: " + (rolesList || "entry-level"),
        "Education: " + (resume.education.map((e) => e.degree + " in " + e.field).join(", ") || "N/A"),
        "Make it concise, impactful, and ATS-friendly. No markdown.",
      ].join("\n");

      const result = await api.ai.chat(prompt, []);
      const content = (result as any).response || (result as any).message || (result as any).reply || JSON.stringify(result);
      setResume((prev) => ({ ...prev, summary: content }));
      toast.success("AI summary generated");
    } catch {
      toast.error("Failed to generate summary");
    } finally {
      setAiGenerating(false);
    }
  };

  const downloadPDF = useCallback(() => {
    const el = document.getElementById("resume-preview-content");
    if (!el) {
      toast.error("Preview not available");
      return;
    }
    const win = window.open("", "_blank");
    if (!win) {
      toast.error("Popup blocked. Allow popups to download PDF.");
      return;
    }
    win.document.write("<!DOCTYPE html><html><head><title>Resume</title><style>body{font-family:Segoe UI,Tahoma,Geneva,Verdana,sans-serif;margin:40px;color:#1e293b}h1{font-size:24px;margin:0 0 4px}h2{font-size:14px;text-transform:uppercase;letter-spacing:1px;border-bottom:2px solid #6366f1;padding-bottom:4px;margin:20px 0 8px;color:#6366f1}.meta{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:#64748b;margin-bottom:16px}.meta span{display:flex;align-items:center;gap:4px}.section{margin-bottom:14px}.section p{font-size:13px;line-height:1.6;margin:4px 0}.entry{margin-bottom:10px}.entry-header{display:flex;justify-content:space-between;align-items:baseline}.entry-header strong{font-size:14px}.entry-header span{font-size:11px;color:#64748b}.entry-sub{font-size:12px;color:#475569;font-style:italic;margin-bottom:2px}.entry-desc{font-size:12px;line-height:1.5;color:#334155}.skills-grid{display:flex;flex-wrap:wrap;gap:6px}.skill-tag{font-size:11px;background:#eef2ff;color:#4f46e5;padding:3px 8px;border-radius:4px}.proj{margin-bottom:8px}.proj strong{font-size:13px}.proj-tech{font-size:11px;color:#6366f1;margin:2px 0}.proj-desc{font-size:12px;color:#475569}</style></head><body>");
    win.document.write(el.innerHTML);
    win.document.write("</body></html>");
    win.document.close();
    setTimeout(() => {
      win.print();
    }, 500);
    toast.success("PDF dialog opened");
  }, []);

  const shareResume = () => {
    const text = [
      resume.personal.fullName + "'s Resume",
      resume.personal.title,
      resume.summary,
      "Skills: " + resume.skills.map((s) => s.name).join(", "),
    ].filter(Boolean).join("\n");
    navigator.clipboard.writeText(text).then(() => {
      toast.success("Resume copied to clipboard");
    }).catch(() => {
      toast.error("Failed to copy");
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-7xl mx-auto p-4 md:p-6 space-y-6"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <FileText className="h-7 w-7" />
            AI Resume Builder
          </h1>
          <p className="text-muted-foreground mt-1">Create a professional resume with AI assistance</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => setShowDrafts(!showDrafts)}>
            <Briefcase className="h-4 w-4 mr-1" />
            Drafts ({drafts.length})
          </Button>
          <Button variant="outline" size="sm" onClick={downloadPDF}>
            <Download className="h-4 w-4 mr-1" />
            PDF
          </Button>
          <Button variant="outline" size="sm" onClick={shareResume}>
            <Share2 className="h-4 w-4 mr-1" />
            Share
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {showDrafts && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">Saved Drafts</CardTitle>
                  <div className="flex items-center gap-2">
                    <Input
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      placeholder="Draft name..."
                      className="h-8 w-48 text-xs"
                      onKeyDown={(e) => { if (e.key === "Enter") saveDraft(); }}
                    />
                    <Button size="sm" onClick={saveDraft} className="h-8">
                      <Plus className="h-3 w-3 mr-1" />
                      Save Current
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {drafts.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No drafts saved yet</p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {drafts.map((d) => (
                      <div key={d.id} className="flex items-center justify-between gap-2 p-2 rounded border">
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{d.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(d.savedAt).toLocaleDateString()} - {d.template} template
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button size="sm" variant="ghost" className="h-7" onClick={() => loadDraft(d)}>
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="ghost" className="h-7 text-destructive" onClick={() => deleteDraft(d.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 xl:col-span-5 space-y-4">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid grid-cols-3 lg:grid-cols-6 h-auto w-full">
              <TabsTrigger value="personal" className="text-xs">
                <User className="h-3 w-3 mr-1" />
                Personal
              </TabsTrigger>
              <TabsTrigger value="summary" className="text-xs">
                <FileText className="h-3 w-3 mr-1" />
                Summary
              </TabsTrigger>
              <TabsTrigger value="experience" className="text-xs">
                <Briefcase className="h-3 w-3 mr-1" />
                Experience
              </TabsTrigger>
              <TabsTrigger value="education" className="text-xs">
                <GraduationCap className="h-3 w-3 mr-1" />
                Education
              </TabsTrigger>
              <TabsTrigger value="skills" className="text-xs">
                <Code className="h-3 w-3 mr-1" />
                Skills
              </TabsTrigger>
              <TabsTrigger value="projects" className="text-xs">
                <Award className="h-3 w-3 mr-1" />
                Projects
              </TabsTrigger>
            </TabsList>

            <TabsContent value="personal" className="mt-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Personal Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        value={resume.personal.fullName}
                        onChange={(e) => updatePersonal("fullName", e.target.value)}
                        placeholder="John Doe"
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Professional Title</label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        value={resume.personal.title}
                        onChange={(e) => updatePersonal("title", e.target.value)}
                        placeholder="Full Stack Developer"
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        value={resume.personal.email}
                        onChange={(e) => updatePersonal("email", e.target.value)}
                        placeholder="john@example.com"
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Phone</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        value={resume.personal.phone}
                        onChange={(e) => updatePersonal("phone", e.target.value)}
                        placeholder="+1 (555) 123-4567"
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Location</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        value={resume.personal.location}
                        onChange={(e) => updatePersonal("location", e.target.value)}
                        placeholder="San Francisco, CA"
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Website / Portfolio</label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        value={resume.personal.website}
                        onChange={(e) => updatePersonal("website", e.target.value)}
                        placeholder="https://johndoe.dev"
                        className="pl-9"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="summary" className="mt-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Professional Summary
                    </CardTitle>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={generateAISummary}
                      disabled={aiGenerating}
                      className="h-8"
                    >
                      {aiGenerating ? (
                        <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                      ) : (
                        <Sparkles className="h-3 w-3 mr-1" />
                      )}
                      AI Generate
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={resume.summary}
                    onChange={(e) => setResume((prev) => ({ ...prev, summary: e.target.value }))}
                    placeholder="Write a compelling professional summary or click AI Generate..."
                    rows={6}
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    A strong summary highlights your key strengths, experience, and career goals in 3-4 sentences.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="experience" className="mt-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Work Experience</h3>
                  <Button size="sm" onClick={addExperience} className="h-8">
                    <Plus className="h-3 w-3 mr-1" />
                    Add
                  </Button>
                </div>
                <AnimatePresence>
                  {resume.experience.map((exp) => (
                    <motion.div
                      key={exp.id}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <Card>
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 space-y-3">
                              <Input
                                value={exp.role}
                                onChange={(e) => updateExperience(exp.id, "role", e.target.value)}
                                placeholder="Job Title"
                              />
                              <Input
                                value={exp.company}
                                onChange={(e) => updateExperience(exp.id, "company", e.target.value)}
                                placeholder="Company Name"
                              />
                              <div className="grid grid-cols-2 gap-2">
                                <Input
                                  type="month"
                                  value={exp.startDate}
                                  onChange={(e) => updateExperience(exp.id, "startDate", e.target.value)}
                                />
                                <Input
                                  type="month"
                                  value={exp.endDate}
                                  onChange={(e) => updateExperience(exp.id, "endDate", e.target.value)}
                                  disabled={exp.current}
                                  placeholder="Present"
                                />
                              </div>
                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={exp.current}
                                  onChange={(e) => updateExperience(exp.id, "current", e.target.checked)}
                                  className="rounded"
                                />
                                <label className="text-xs text-muted-foreground">Currently working here</label>
                              </div>
                              <Textarea
                                value={exp.description}
                                onChange={(e) => updateExperience(exp.id, "description", e.target.value)}
                                placeholder="Describe your responsibilities and achievements..."
                                rows={3}
                              />
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-destructive shrink-0"
                              onClick={() => removeExperience(exp.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {resume.experience.length === 0 && (
                  <Card className="border-dashed">
                    <CardContent className="p-6 text-center">
                      <Briefcase className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">No experience entries yet</p>
                      <Button size="sm" className="mt-2" onClick={addExperience}>
                        <Plus className="h-4 w-4 mr-1" />
                        Add Experience
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            <TabsContent value="education" className="mt-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Education</h3>
                  <Button size="sm" onClick={addEducationEntry} className="h-8">
                    <Plus className="h-3 w-3 mr-1" />
                    Add
                  </Button>
                </div>
                <AnimatePresence>
                  {resume.education.map((edu) => (
                    <motion.div
                      key={edu.id}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <Card>
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 space-y-3">
                              <Input
                                value={edu.degree}
                                onChange={(e) => updateEducation(edu.id, "degree", e.target.value)}
                                placeholder="Degree (e.g. B.S. Computer Science)"
                              />
                              <Input
                                value={edu.institution}
                                onChange={(e) => updateEducation(edu.id, "institution", e.target.value)}
                                placeholder="Institution Name"
                              />
                              <Input
                                value={edu.field}
                                onChange={(e) => updateEducation(edu.id, "field", e.target.value)}
                                placeholder="Field of Study"
                              />
                              <div className="grid grid-cols-2 gap-2">
                                <Input
                                  type="month"
                                  value={edu.startDate}
                                  onChange={(e) => updateEducation(edu.id, "startDate", e.target.value)}
                                />
                                <Input
                                  type="month"
                                  value={edu.endDate}
                                  onChange={(e) => updateEducation(edu.id, "endDate", e.target.value)}
                                />
                              </div>
                              <Textarea
                                value={edu.description}
                                onChange={(e) => updateEducation(edu.id, "description", e.target.value)}
                                placeholder="Additional details, honors, relevant coursework..."
                                rows={2}
                              />
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-destructive shrink-0"
                              onClick={() => removeEducationEntry(edu.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {resume.education.length === 0 && (
                  <Card className="border-dashed">
                    <CardContent className="p-6 text-center">
                      <GraduationCap className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">No education entries yet</p>
                      <Button size="sm" className="mt-2" onClick={addEducationEntry}>
                        <Plus className="h-4 w-4 mr-1" />
                        Add Education
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            <TabsContent value="skills" className="mt-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Code className="h-4 w-4" />
                    Skills ({resume.skills.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      value={newSkillName}
                      onChange={(e) => setNewSkillName(e.target.value)}
                      placeholder="Skill name"
                      className="flex-1"
                      onKeyDown={(e) => { if (e.key === "Enter") addSkill(); }}
                    />
                    <Input
                      value={newSkillCategory}
                      onChange={(e) => setNewSkillCategory(e.target.value)}
                      placeholder="Category"
                      className="w-28"
                      onKeyDown={(e) => { if (e.key === "Enter") addSkill(); }}
                    />
                    <Button size="sm" onClick={addSkill} className="shrink-0">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <AnimatePresence>
                    {resume.skills.map((skill, index) => (
                      <motion.div
                        key={`${skill.name}-${index}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm font-medium truncate">{skill.name}</span>
                            <Badge variant="outline" className="text-[10px] shrink-0">{skill.category}</Badge>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs font-mono text-muted-foreground">{skill.proficiency}%</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 text-destructive"
                              onClick={() => removeSkill(index)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={skill.proficiency}
                          onChange={(e) => updateSkillProficiency(index, Number(e.target.value))}
                          className="w-full h-1.5 bg-secondary rounded-full appearance-none cursor-pointer accent-primary"
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  {resume.skills.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">No skills added yet</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="projects" className="mt-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Projects</h3>
                  <Button size="sm" onClick={addProjectEntry} className="h-8">
                    <Plus className="h-3 w-3 mr-1" />
                    Add
                  </Button>
                </div>
                <AnimatePresence>
                  {resume.projects.map((proj) => (
                    <motion.div
                      key={proj.id}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <Card>
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 space-y-3">
                              <Input
                                value={proj.name}
                                onChange={(e) => updateProject(proj.id, "name", e.target.value)}
                                placeholder="Project Name"
                              />
                              <Input
                                value={proj.technologies}
                                onChange={(e) => updateProject(proj.id, "technologies", e.target.value)}
                                placeholder="Technologies (comma separated)"
                              />
                              <Textarea
                                value={proj.description}
                                onChange={(e) => updateProject(proj.id, "description", e.target.value)}
                                placeholder="Describe the project..."
                                rows={2}
                              />
                              <Input
                                value={proj.link}
                                onChange={(e) => updateProject(proj.id, "link", e.target.value)}
                                placeholder="https://..."
                              />
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-destructive shrink-0"
                              onClick={() => removeProjectEntry(proj.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {resume.projects.length === 0 && (
                  <Card className="border-dashed">
                    <CardContent className="p-6 text-center">
                      <Award className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">No projects added yet</p>
                      <Button size="sm" className="mt-2" onClick={addProjectEntry}>
                        <Plus className="h-4 w-4 mr-1" />
                        Add Project
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>
          </Tabs>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Template</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2">
                {(["minimal", "professional", "creative"] as TemplateType[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTemplate(t)}
                    className={`rounded-lg p-3 border-2 transition-all text-center capitalize ${
                      template === t
                        ? "border-primary shadow-md bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div
                      className="w-full h-6 rounded mb-2"
                      style={{
                        background: `linear-gradient(135deg, ${TEMPLATE_COLORS[t].primary}, ${TEMPLATE_COLORS[t].accent})`,
                      }}
                    />
                    <span className="text-xs font-medium">{t}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7 xl:col-span-7">
          <div className="sticky top-4">
            <Card className="overflow-hidden">
              <CardHeader className="border-b py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    <CardTitle className="text-sm">Live Preview</CardTitle>
                  </div>
                  <Badge variant="outline" className="text-[10px] capitalize">{template}</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="min-h-[600px] max-h-[80vh] overflow-y-auto bg-white" id="resume-preview-content">
                  <ResumePreview resume={resume} template={template} />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ResumePreview({ resume, template }: { resume: ResumeData; template: TemplateType }) {
  const colors = TEMPLATE_COLORS[template];

  if (template === "minimal") {
    return (
      <div className="p-8 space-y-6" style={{ fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" }}>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: colors.primary }}>
            {resume.personal.fullName || "Your Name"}
          </h1>
          <p className="text-sm font-medium mt-1" style={{ color: colors.accent }}>
            {resume.personal.title || "Professional Title"}
          </p>
          <div className="flex flex-wrap gap-3 mt-2 text-xs" style={{ color: "#64748b" }}>
            {resume.personal.email && (
              <span className="flex items-center gap-1">
                <Mail className="h-3 w-3" /> {resume.personal.email}
              </span>
            )}
            {resume.personal.phone && (
              <span className="flex items-center gap-1">
                <Phone className="h-3 w-3" /> {resume.personal.phone}
              </span>
            )}
            {resume.personal.location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" /> {resume.personal.location}
              </span>
            )}
            {resume.personal.website && (
              <span className="flex items-center gap-1">
                <Globe className="h-3 w-3" /> {resume.personal.website}
              </span>
            )}
          </div>
        </div>

        {resume.summary && (
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider mb-2 pb-1 border-b-2" style={{ color: colors.accent, borderColor: colors.accent }}>
              Professional Summary
            </h2>
            <p className="text-xs leading-relaxed" style={{ color: "#334155" }}>{resume.summary}</p>
          </div>
        )}

        {resume.experience.length > 0 && (
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider mb-2 pb-1 border-b-2" style={{ color: colors.accent, borderColor: colors.accent }}>
              Work Experience
            </h2>
            <div className="space-y-3">
              {resume.experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex justify-between items-baseline">
                    <strong className="text-xs" style={{ color: colors.primary }}>{exp.role || "Job Title"}</strong>
                    <span className="text-[10px]" style={{ color: "#94a3b8" }}>
                      {exp.startDate && new Date(exp.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                      {exp.startDate && " - "}
                      {exp.current ? "Present" : exp.endDate ? new Date(exp.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : ""}
                    </span>
                  </div>
                  <p className="text-[11px] italic" style={{ color: "#475569" }}>{exp.company}</p>
                  {exp.description && (
                    <p className="text-[11px] leading-relaxed mt-1" style={{ color: "#334155" }}>{exp.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {resume.education.length > 0 && (
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider mb-2 pb-1 border-b-2" style={{ color: colors.accent, borderColor: colors.accent }}>
              Education
            </h2>
            <div className="space-y-3">
              {resume.education.map((edu) => (
                <div key={edu.id}>
                  <div className="flex justify-between items-baseline">
                    <strong className="text-xs" style={{ color: colors.primary }}>{edu.degree || "Degree"}{edu.field ? ` in ${edu.field}` : ""}</strong>
                    <span className="text-[10px]" style={{ color: "#94a3b8" }}>
                      {edu.startDate && new Date(edu.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                      {edu.startDate && " - "}
                      {edu.endDate ? new Date(edu.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "Present"}
                    </span>
                  </div>
                  <p className="text-[11px] italic" style={{ color: "#475569" }}>{edu.institution}</p>
                  {edu.description && (
                    <p className="text-[11px] leading-relaxed mt-1" style={{ color: "#334155" }}>{edu.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {resume.skills.length > 0 && (
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider mb-2 pb-1 border-b-2" style={{ color: colors.accent, borderColor: colors.accent }}>
              Skills
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {resume.skills.map((skill, i) => (
                <span
                  key={`${skill.name}-${i}`}
                  className="text-[10px] px-2 py-0.5 rounded"
                  style={{ backgroundColor: `${colors.accent}15`, color: colors.accent }}
                >
                  {skill.name} ({skill.proficiency}%)
                </span>
              ))}
            </div>
          </div>
        )}

        {resume.projects.length > 0 && (
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider mb-2 pb-1 border-b-2" style={{ color: colors.accent, borderColor: colors.accent }}>
              Projects
            </h2>
            <div className="space-y-3">
              {resume.projects.map((proj) => (
                <div key={proj.id}>
                  <strong className="text-xs" style={{ color: colors.primary }}>{proj.name || "Project Name"}</strong>
                  {proj.technologies && (
                    <p className="text-[10px] mt-0.5" style={{ color: colors.accent }}>{proj.technologies}</p>
                  )}
                  {proj.description && (
                    <p className="text-[11px] leading-relaxed mt-1" style={{ color: "#334155" }}>{proj.description}</p>
                  )}
                  {proj.link && (
                    <p className="text-[10px] mt-0.5" style={{ color: "#6366f1" }}>{proj.link}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {!resume.summary && resume.experience.length === 0 && resume.education.length === 0 && resume.skills.length === 0 && resume.projects.length === 0 && (
          <div className="text-center py-16" style={{ color: "#cbd5e1" }}>
            <FileText className="h-12 w-12 mx-auto mb-3" />
            <p className="text-sm">Start filling in your details to see a live preview</p>
          </div>
        )}
      </div>
    );
  }

  if (template === "professional") {
    return (
      <div className="flex" style={{ fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" }}>
        <div className="w-1/3 p-6 space-y-5" style={{ backgroundColor: colors.primary, color: "#e2e8f0" }}>
          <div className="text-center">
            <div className="w-20 h-20 rounded-full mx-auto mb-3 flex items-center justify-center text-2xl font-bold" style={{ backgroundColor: colors.accent, color: "#ffffff" }}>
              {(resume.personal.fullName || "YN").split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
            </div>
            <h1 className="text-lg font-bold text-white">{resume.personal.fullName || "Your Name"}</h1>
            <p className="text-xs mt-1" style={{ color: colors.accent }}>{resume.personal.title || "Professional Title"}</p>
          </div>

          <div className="space-y-2 text-[11px]">
            {resume.personal.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-3 w-3 shrink-0" style={{ color: colors.accent }} />
                <span className="break-all">{resume.personal.email}</span>
              </div>
            )}
            {resume.personal.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-3 w-3 shrink-0" style={{ color: colors.accent }} />
                <span>{resume.personal.phone}</span>
              </div>
            )}
            {resume.personal.location && (
              <div className="flex items-center gap-2">
                <MapPin className="h-3 w-3 shrink-0" style={{ color: colors.accent }} />
                <span>{resume.personal.location}</span>
              </div>
            )}
            {resume.personal.website && (
              <div className="flex items-center gap-2">
                <Globe className="h-3 w-3 shrink-0" style={{ color: colors.accent }} />
                <span className="break-all">{resume.personal.website}</span>
              </div>
            )}
          </div>

          {resume.skills.length > 0 && (
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-wider mb-2 pb-1 border-b" style={{ borderColor: `${colors.accent}44`, color: colors.accent }}>
                Skills
              </h3>
              <div className="space-y-2">
                {resume.skills.map((skill, i) => (
                  <div key={`${skill.name}-${i}`}>
                    <div className="flex justify-between text-[10px] mb-0.5">
                      <span>{skill.name}</span>
                      <span style={{ color: colors.accent }}>{skill.proficiency}%</span>
                    </div>
                    <div className="h-1 rounded-full overflow-hidden" style={{ backgroundColor: `${colors.accent}22` }}>
                      <div className="h-full rounded-full" style={{ width: `${skill.proficiency}%`, backgroundColor: colors.accent }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 p-6 space-y-5" style={{ backgroundColor: colors.bg }}>
          {resume.summary && (
            <div>
              <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 pb-1 border-b-2" style={{ color: colors.accent, borderColor: colors.accent }}>
                Profile
              </h2>
              <p className="text-[11px] leading-relaxed" style={{ color: "#334155" }}>{resume.summary}</p>
            </div>
          )}

          {resume.experience.length > 0 && (
            <div>
              <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 pb-1 border-b-2" style={{ color: colors.accent, borderColor: colors.accent }}>
                Experience
              </h2>
              <div className="space-y-3">
                {resume.experience.map((exp) => (
                  <div key={exp.id} className="pl-3" style={{ borderLeft: `2px solid ${colors.accent}` }}>
                    <div className="flex justify-between items-baseline">
                      <strong className="text-xs" style={{ color: colors.primary }}>{exp.role || "Job Title"}</strong>
                      <span className="text-[9px]" style={{ color: "#94a3b8" }}>
                        {exp.startDate && new Date(exp.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                        {exp.startDate && " - "}
                        {exp.current ? "Present" : exp.endDate ? new Date(exp.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : ""}
                      </span>
                    </div>
                    <p className="text-[10px] font-medium" style={{ color: colors.accent }}>{exp.company}</p>
                    {exp.description && (
                      <p className="text-[11px] leading-relaxed mt-1" style={{ color: "#334155" }}>{exp.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {resume.education.length > 0 && (
            <div>
              <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 pb-1 border-b-2" style={{ color: colors.accent, borderColor: colors.accent }}>
                Education
              </h2>
              <div className="space-y-3">
                {resume.education.map((edu) => (
                  <div key={edu.id} className="pl-3" style={{ borderLeft: `2px solid ${colors.accent}` }}>
                    <div className="flex justify-between items-baseline">
                      <strong className="text-xs" style={{ color: colors.primary }}>{edu.degree || "Degree"}{edu.field ? ` in ${edu.field}` : ""}</strong>
                      <span className="text-[9px]" style={{ color: "#94a3b8" }}>
                        {edu.startDate && new Date(edu.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                        {edu.startDate && " - "}
                        {edu.endDate ? new Date(edu.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "Present"}
                      </span>
                    </div>
                    <p className="text-[10px] font-medium" style={{ color: colors.accent }}>{edu.institution}</p>
                    {edu.description && (
                      <p className="text-[11px] leading-relaxed mt-1" style={{ color: "#334155" }}>{edu.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {resume.projects.length > 0 && (
            <div>
              <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 pb-1 border-b-2" style={{ color: colors.accent, borderColor: colors.accent }}>
                Projects
              </h2>
              <div className="space-y-2">
                {resume.projects.map((proj) => (
                  <div key={proj.id} className="pl-3" style={{ borderLeft: `2px solid ${colors.accent}` }}>
                    <strong className="text-xs" style={{ color: colors.primary }}>{proj.name || "Project"}</strong>
                    {proj.technologies && (
                      <p className="text-[10px]" style={{ color: colors.accent }}>{proj.technologies}</p>
                    )}
                    {proj.description && (
                      <p className="text-[11px] leading-relaxed mt-0.5" style={{ color: "#334155" }}>{proj.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {!resume.summary && resume.experience.length === 0 && resume.education.length === 0 && (
            <div className="text-center py-16" style={{ color: "#cbd5e1" }}>
              <FileText className="h-12 w-12 mx-auto mb-3" />
              <p className="text-sm">Start filling in your details to see a live preview</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6" style={{ fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" }}>
      <div className="text-center pb-4" style={{ borderBottom: `3px solid ${colors.accent}` }}>
        <h1 className="text-2xl font-black tracking-tight" style={{ color: colors.primary }}>
          {resume.personal.fullName || "Your Name"}
        </h1>
        <p className="text-sm font-semibold mt-1" style={{ color: colors.accent }}>
          {resume.personal.title || "Professional Title"}
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-2 text-[11px]" style={{ color: "#64748b" }}>
          {resume.personal.email && (
            <span className="flex items-center gap-1">
              <Mail className="h-3 w-3" /> {resume.personal.email}
            </span>
          )}
          {resume.personal.phone && (
            <span className="flex items-center gap-1">
              <Phone className="h-3 w-3" /> {resume.personal.phone}
            </span>
          )}
          {resume.personal.location && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {resume.personal.location}
            </span>
          )}
          {resume.personal.website && (
            <span className="flex items-center gap-1">
              <Globe className="h-3 w-3" /> {resume.personal.website}
            </span>
          )}
        </div>
      </div>

      {resume.summary && (
        <div className="px-4 py-3 rounded-lg" style={{ backgroundColor: `${colors.accent}08` }}>
          <h2 className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: colors.accent }}>
            Professional Summary
          </h2>
          <p className="text-[11px] leading-relaxed" style={{ color: "#334155" }}>{resume.summary}</p>
        </div>
      )}

      {resume.experience.length > 0 && (
        <div>
          <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: colors.accent }}>
            <Briefcase className="h-3 w-3" />
            Work Experience
          </h2>
          <div className="space-y-3">
            {resume.experience.map((exp) => (
              <div key={exp.id} className="relative pl-4">
                <div className="absolute left-0 top-1 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: colors.accent }} />
                <div className="flex justify-between items-baseline">
                  <strong className="text-xs" style={{ color: colors.primary }}>{exp.role || "Job Title"}</strong>
                  <span className="text-[9px] font-mono" style={{ color: "#94a3b8" }}>
                    {exp.startDate && new Date(exp.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                    {exp.startDate && " - "}
                    {exp.current ? "Present" : exp.endDate ? new Date(exp.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : ""}
                  </span>
                </div>
                <p className="text-[11px] font-medium" style={{ color: colors.accent }}>{exp.company}</p>
                {exp.description && (
                  <p className="text-[11px] leading-relaxed mt-1" style={{ color: "#334155" }}>{exp.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {resume.education.length > 0 && (
        <div>
          <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: colors.accent }}>
            <GraduationCap className="h-3 w-3" />
            Education
          </h2>
          <div className="space-y-3">
            {resume.education.map((edu) => (
              <div key={edu.id} className="relative pl-4">
                <div className="absolute left-0 top-1 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: colors.accent }} />
                <div className="flex justify-between items-baseline">
                  <strong className="text-xs" style={{ color: colors.primary }}>{edu.degree || "Degree"}{edu.field ? ` in ${edu.field}` : ""}</strong>
                  <span className="text-[9px] font-mono" style={{ color: "#94a3b8" }}>
                    {edu.startDate && new Date(edu.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                    {edu.startDate && " - "}
                    {edu.endDate ? new Date(edu.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "Present"}
                  </span>
                </div>
                <p className="text-[11px] font-medium" style={{ color: colors.accent }}>{edu.institution}</p>
                {edu.description && (
                  <p className="text-[11px] leading-relaxed mt-1" style={{ color: "#334155" }}>{edu.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {resume.skills.length > 0 && (
        <div>
          <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: colors.accent }}>
            <Code className="h-3 w-3" />
            Skills
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {resume.skills.map((skill, i) => (
              <span
                key={`${skill.name}-${i}`}
                className="text-[10px] px-2 py-1 rounded-full font-medium"
                style={{ backgroundColor: `${colors.accent}15`, color: colors.accent, border: `1px solid ${colors.accent}30` }}
              >
                {skill.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {resume.projects.length > 0 && (
        <div>
          <h2 className="text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5" style={{ color: colors.accent }}>
            <Award className="h-3 w-3" />
            Projects
          </h2>
          <div className="grid grid-cols-1 gap-2">
            {resume.projects.map((proj) => (
              <div key={proj.id} className="p-3 rounded-lg" style={{ backgroundColor: `${colors.accent}06`, border: `1px solid ${colors.accent}15` }}>
                <strong className="text-xs" style={{ color: colors.primary }}>{proj.name || "Project"}</strong>
                {proj.technologies && (
                  <p className="text-[10px] font-medium mt-0.5" style={{ color: colors.accent }}>{proj.technologies}</p>
                )}
                {proj.description && (
                  <p className="text-[11px] leading-relaxed mt-1" style={{ color: "#334155" }}>{proj.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {!resume.summary && resume.experience.length === 0 && resume.education.length === 0 && resume.skills.length === 0 && resume.projects.length === 0 && (
        <div className="text-center py-16" style={{ color: "#cbd5e1" }}>
          <FileText className="h-12 w-12 mx-auto mb-3" />
          <p className="text-sm">Start filling in your details to see a live preview</p>
        </div>
      )}
    </div>
  );
}
