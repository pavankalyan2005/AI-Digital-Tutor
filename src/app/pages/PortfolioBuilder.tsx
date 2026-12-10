import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Briefcase,
  Plus,
  Trash2,
  Edit,
  Eye,
  Download,
  ExternalLink,
  Github,
  GripVertical,
  Star,
  Code,
  Award,
  BookOpen,
  ArrowUp,
  ArrowDown,
  Link2,
  Palette,
  Loader2,
  Copy,
  Check,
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
  DialogFooter,
} from "../components/ui/dialog";
import { Switch } from "../components/ui/switch";
import { api } from "../utils/api";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

interface PortfolioProject {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  link: string;
  imageUrl: string;
  featured: boolean;
}

interface SkillItem {
  name: string;
  proficiency: number;
  category: string;
}

interface EducationItem {
  id: string;
  title: string;
  institution: string;
  year: string;
  type: "degree" | "certification" | "course";
}

interface PortfolioTheme {
  name: string;
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  accent: string;
}

const THEMES: PortfolioTheme[] = [
  { name: "Midnight", primary: "#6366f1", secondary: "#8b5cf6", background: "#0f172a", surface: "#1e293b", text: "#f1f5f9", accent: "#22d3ee" },
  { name: "Aurora", primary: "#10b981", secondary: "#06b6d4", background: "#064e3b", surface: "#065f46", text: "#ecfdf5", accent: "#34d399" },
  { name: "Sunset", primary: "#f59e0b", secondary: "#ef4444", background: "#1c1917", surface: "#292524", text: "#fefce8", accent: "#fb923c" },
  { name: "Ocean", primary: "#3b82f6", secondary: "#6366f1", background: "#0c1222", surface: "#151f32", text: "#e0e7ff", accent: "#38bdf8" },
  { name: "Minimal", primary: "#18181b", secondary: "#3f3f46", background: "#ffffff", surface: "#f4f4f5", text: "#18181b", accent: "#18181b" },
  { name: "Neon", primary: "#d946ef", secondary: "#f43f5e", background: "#0a0a0a", surface: "#171717", text: "#fafafa", accent: "#e879f9" },
];

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function PortfolioBuilder() {
  useSessionTracker("portfolio-builder");

  const [loading, setLoading] = useState(true);
  const [allProjects, setAllProjects] = useState<any[]>([]);
  const [portfolioProjects, setPortfolioProjects] = useState<PortfolioProject[]>([]);
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [education, setEducation] = useState<EducationItem[]>([]);
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([]);
  const [activeTheme, setActiveTheme] = useState<PortfolioTheme>(THEMES[0]);
  const [activeSection, setActiveSection] = useState<"projects" | "skills" | "education" | "theme">("projects");
  const [previewMode, setPreviewMode] = useState(false);

  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(null);
  const [projectForm, setProjectForm] = useState({ title: "", description: "", technologies: "", link: "", imageUrl: "" });

  const [educationDialogOpen, setEducationDialogOpen] = useState(false);
  const [editingEducation, setEditingEducation] = useState<EducationItem | null>(null);
  const [educationForm, setEducationForm] = useState({ title: "", institution: "", year: "", type: "degree" as "degree" | "certification" | "course" });

  const [shareLinkCopied, setShareLinkCopied] = useState(false);
  const [generatedShareLink, setGeneratedShareLink] = useState("");

  useEffect(() => {
    loadPortfolioData();
  }, []);

  const loadPortfolioData = async () => {
    setLoading(true);
    try {
      const [projectsData, skillsData, coursesData] = await Promise.allSettled([
        api.projects.getAll(),
        api.stats.getSkillDistribution(),
        api.stats.getEnrolledCourses(),
      ]);

      if (projectsData.status === "fulfilled" && Array.isArray(projectsData.value)) {
        setAllProjects(projectsData.value);
      }

      if (skillsData.status === "fulfilled" && Array.isArray(skillsData.value)) {
        const mapped: SkillItem[] = skillsData.value.map((s: any) => ({
          name: s.skill || s.name || s.skill_name || "Unknown Skill",
          proficiency: s.proficiency || s.level || s.progress || 70,
          category: s.category || "General",
        }));
        setSkills(mapped);
      }

      if (coursesData.status === "fulfilled" && Array.isArray(coursesData.value)) {
        setEnrolledCourses(coursesData.value);
        const certs: EducationItem[] = coursesData.value
          .filter((c: any) => c.completed || c.status === "completed")
          .map((c: any) => ({
            id: generateId(),
            title: c.title || c.course_name || "Course",
            institution: "AI Digital Tutor",
            year: c.completed_date || c.updated_at || new Date().getFullYear().toString(),
            type: "course" as const,
          }));
        if (certs.length > 0) {
          setEducation((prev) => {
            const existing = new Set(prev.map((e) => e.title));
            return [...prev, ...certs.filter((c) => !existing.has(c.title))];
          });
        }
      }

      const stored = localStorage.getItem("portfolio-data");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.portfolioProjects) setPortfolioProjects(parsed.portfolioProjects);
        if (parsed.education) setEducation(parsed.education);
        if (parsed.theme) {
          const found = THEMES.find((t) => t.name === parsed.theme);
          if (found) setActiveTheme(found);
        }
      }
    } catch (err) {
      toast.error("Failed to load portfolio data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loading) {
      localStorage.setItem("portfolio-data", JSON.stringify({
        portfolioProjects,
        education,
        theme: activeTheme.name,
      }));
    }
  }, [portfolioProjects, education, activeTheme, loading]);

  const availableProjects = useMemo(() => {
    const ids = new Set(portfolioProjects.map((p) => p.id));
    return allProjects.filter((p: any) => !ids.has(p.id || p._id));
  }, [allProjects, portfolioProjects]);

  const addProjectFromExisting = (project: any) => {
    const newProject: PortfolioProject = {
      id: project.id || project._id || generateId(),
      title: project.title || project.name || "Untitled Project",
      description: project.description || project.content || "",
      technologies: project.tech || project.technologies || [],
      link: project.link || project.url || "",
      imageUrl: project.image_url || project.imageUrl || "",
      featured: false,
    };
    setPortfolioProjects((prev) => [...prev, newProject]);
    toast.success("Project added to portfolio");
  };

  const openAddProjectDialog = () => {
    setEditingProject(null);
    setProjectForm({ title: "", description: "", technologies: "", link: "", imageUrl: "" });
    setProjectDialogOpen(true);
  };

  const openEditProjectDialog = (project: PortfolioProject) => {
    setEditingProject(project);
    setProjectForm({
      title: project.title,
      description: project.description,
      technologies: project.technologies.join(", "),
      link: project.link,
      imageUrl: project.imageUrl,
    });
    setProjectDialogOpen(true);
  };

  const saveProject = () => {
    if (!projectForm.title.trim()) {
      toast.error("Project title is required");
      return;
    }

    const projectData: PortfolioProject = {
      id: editingProject?.id || generateId(),
      title: projectForm.title.trim(),
      description: projectForm.description.trim(),
      technologies: projectForm.technologies.split(",").map((t) => t.trim()).filter(Boolean),
      link: projectForm.link.trim(),
      imageUrl: projectForm.imageUrl.trim(),
      featured: editingProject?.featured || false,
    };

    if (editingProject) {
      setPortfolioProjects((prev) => prev.map((p) => (p.id === editingProject.id ? projectData : p)));
      toast.success("Project updated");
    } else {
      setPortfolioProjects((prev) => [...prev, projectData]);
      toast.success("Project added");
    }
    setProjectDialogOpen(false);
  };

  const removeProject = (id: string) => {
    setPortfolioProjects((prev) => prev.filter((p) => p.id !== id));
    toast.success("Project removed from portfolio");
  };

  const moveProject = (index: number, direction: "up" | "down") => {
    setPortfolioProjects((prev) => {
      const next = [...prev];
      const target = direction === "up" ? index - 1 : index + 1;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const toggleFeatured = (id: string) => {
    setPortfolioProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, featured: !p.featured } : p))
    );
  };

  const updateSkillProficiency = (index: number, value: number) => {
    setSkills((prev) => prev.map((s, i) => (i === index ? { ...s, proficiency: value } : s)));
  };

  const removeSkill = (index: number) => {
    setSkills((prev) => prev.filter((_, i) => i !== index));
  };

  const addCustomSkill = (name: string, category: string) => {
    if (!name.trim()) return;
    setSkills((prev) => [...prev, { name: name.trim(), proficiency: 50, category: category.trim() || "General" }]);
  };

  const openAddEducationDialog = () => {
    setEditingEducation(null);
    setEducationForm({ title: "", institution: "", year: "", type: "degree" });
    setEducationDialogOpen(true);
  };

  const openEditEducationDialog = (item: EducationItem) => {
    setEditingEducation(item);
    setEducationForm({ title: item.title, institution: item.institution, year: item.year, type: item.type });
    setEducationDialogOpen(true);
  };

  const saveEducation = () => {
    if (!educationForm.title.trim()) {
      toast.error("Title is required");
      return;
    }

    const item: EducationItem = {
      id: editingEducation?.id || generateId(),
      title: educationForm.title.trim(),
      institution: educationForm.institution.trim(),
      year: educationForm.year.trim(),
      type: educationForm.type,
    };

    if (editingEducation) {
      setEducation((prev) => prev.map((e) => (e.id === editingEducation.id ? item : e)));
      toast.success("Education updated");
    } else {
      setEducation((prev) => [...prev, item]);
      toast.success("Education added");
    }
    setEducationDialogOpen(false);
  };

  const removeEducation = (id: string) => {
    setEducation((prev) => prev.filter((e) => e.id !== id));
    toast.success("Education removed");
  };

  const exportPortfolio = () => {
    const data = {
      projects: portfolioProjects,
      skills,
      education,
      theme: activeTheme,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Portfolio exported as JSON");
  };

  const generateShareLink = () => {
    const encoded = btoa(JSON.stringify({ projects: portfolioProjects.length, skills: skills.length }));
    const link = `https://aidigitaltutor.com/portfolio/shared/${encoded}`;
    setGeneratedShareLink(link);
    toast.success("Share link generated");
  };

  const copyShareLink = () => {
    navigator.clipboard.writeText(generatedShareLink).then(() => {
      setShareLinkCopied(true);
      toast.success("Link copied to clipboard");
      setTimeout(() => setShareLinkCopied(false), 2000);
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
            <Briefcase className="h-7 w-7" />
            Portfolio Builder
          </h1>
          <p className="text-muted-foreground mt-1">Build and customize your professional portfolio</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={exportPortfolio}>
            <Download className="h-4 w-4 mr-1" />
            Export JSON
          </Button>
          <Button variant="outline" size="sm" onClick={generateShareLink}>
            <Link2 className="h-4 w-4 mr-1" />
            Share
          </Button>
          <Button
            variant={previewMode ? "default" : "outline"}
            size="sm"
            onClick={() => setPreviewMode(!previewMode)}
          >
            <Eye className="h-4 w-4 mr-1" />
            {previewMode ? "Edit" : "Preview"}
          </Button>
        </div>
      </div>

      {generatedShareLink && (
        <Card className="border-primary/30">
          <CardContent className="p-3 flex items-center gap-2">
            <Input readOnly value={generatedShareLink} className="flex-1 text-sm" />
            <Button size="sm" onClick={copyShareLink}>
              {shareLinkCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 xl:col-span-4 space-y-4">
          {!previewMode && (
            <div className="flex gap-1 overflow-x-auto pb-1">
              {([
                { key: "projects" as const, label: "Projects", icon: Code },
                { key: "skills" as const, label: "Skills", icon: Star },
                { key: "education" as const, label: "Education", icon: Award },
                { key: "theme" as const, label: "Theme", icon: Palette },
              ]).map((tab) => (
                <Button
                  key={tab.key}
                  variant={activeSection === tab.key ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveSection(tab.key)}
                  className="flex items-center gap-1 whitespace-nowrap"
                >
                  <tab.icon className="h-3.5 w-3.5" />
                  {tab.label}
                </Button>
              ))}
            </div>
          )}

          {activeSection === "projects" && !previewMode && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Projects ({portfolioProjects.length})</h2>
                <Button size="sm" onClick={openAddProjectDialog}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </div>

              {availableProjects.length > 0 && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">From Completed Projects</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 max-h-40 overflow-y-auto">
                    {availableProjects.map((p: any) => (
                      <div key={p.id || p._id} className="flex items-center justify-between gap-2 p-2 rounded border">
                        <span className="text-sm truncate flex-1">{p.title || p.name}</span>
                        <Button size="sm" variant="ghost" onClick={() => addProjectFromExisting(p)}>
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              <AnimatePresence>
                {portfolioProjects.map((project, index) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    layout
                  >
                    <Card className={project.featured ? "border-primary/50" : ""}>
                      <CardContent className="p-3">
                        <div className="flex items-start gap-2">
                          <div className="flex flex-col gap-0.5 mt-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-5 w-5 p-0"
                              onClick={() => moveProject(index, "up")}
                              disabled={index === 0}
                            >
                              <ArrowUp className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-5 w-5 p-0"
                              onClick={() => moveProject(index, "down")}
                              disabled={index === portfolioProjects.length - 1}
                            >
                              <ArrowDown className="h-3 w-3" />
                            </Button>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm truncate">{project.title}</span>
                              {project.featured && <Star className="h-3 w-3 fill-yellow-500 text-yellow-500 shrink-0" />}
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                              {project.description}
                            </p>
                            {project.technologies.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {project.technologies.map((t) => (
                                  <Badge key={t} variant="secondary" className="text-[10px] px-1.5 py-0">
                                    {t}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col gap-0.5 shrink-0">
                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => toggleFeatured(project.id)}>
                              <Star className={`h-3 w-3 ${project.featured ? "fill-yellow-500 text-yellow-500" : ""}`} />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => openEditProjectDialog(project)}>
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive" onClick={() => removeProject(project.id)}>
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>

              {portfolioProjects.length === 0 && (
                <Card className="border-dashed">
                  <CardContent className="p-6 text-center">
                    <Code className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">No projects added yet</p>
                    <Button size="sm" className="mt-2" onClick={openAddProjectDialog}>
                      <Plus className="h-4 w-4 mr-1" />
                      Add Project
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeSection === "skills" && !previewMode && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Skills ({skills.length})</h2>
              <AddSkillForm onAdd={addCustomSkill} />
              <AnimatePresence>
                {skills.map((skill, index) => (
                  <motion.div
                    key={`${skill.name}-${index}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                  >
                    <Card>
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-medium text-sm truncate">{skill.name}</span>
                            <Badge variant="outline" className="text-[10px] shrink-0">{skill.category}</Badge>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs font-mono text-muted-foreground">{skill.proficiency}%</span>
                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive" onClick={() => removeSkill(index)}>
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
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
              {skills.length === 0 && (
                <Card className="border-dashed">
                  <CardContent className="p-6 text-center">
                    <Star className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">No skills loaded</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeSection === "education" && !previewMode && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Education & Certifications</h2>
                <Button size="sm" onClick={openAddEducationDialog}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </div>
              <AnimatePresence>
                {education.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                  >
                    <Card>
                      <CardContent className="p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              {item.type === "degree" && <Award className="h-4 w-4 text-primary shrink-0" />}
                              {item.type === "certification" && <BookOpen className="h-4 w-4 text-emerald-500 shrink-0" />}
                              {item.type === "course" && <Code className="h-4 w-4 text-blue-500 shrink-0" />}
                              <span className="font-medium text-sm">{item.title}</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">{item.institution} • {item.year}</p>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => openEditEducationDialog(item)}>
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive" onClick={() => removeEducation(item.id)}>
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
              {education.length === 0 && (
                <Card className="border-dashed">
                  <CardContent className="p-6 text-center">
                    <Award className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">No education entries yet</p>
                    <Button size="sm" className="mt-2" onClick={openAddEducationDialog}>
                      <Plus className="h-4 w-4 mr-1" />
                      Add Entry
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeSection === "theme" && !previewMode && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Portfolio Theme</h2>
              <div className="grid grid-cols-2 gap-2">
                {THEMES.map((theme) => (
                  <button
                    key={theme.name}
                    onClick={() => setActiveTheme(theme)}
                    className={`rounded-lg p-3 border-2 transition-all text-left ${
                      activeTheme.name === theme.name ? "border-primary shadow-md" : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="flex gap-1 mb-2">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: theme.primary }} />
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: theme.secondary }} />
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: theme.accent }} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium">{theme.name}</span>
                      {activeTheme.name === theme.name && <Check className="h-3 w-3 text-primary" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {(previewMode || true) && !previewMode && (
            <div className="lg:hidden">
              <PortfolioPreview
                projects={portfolioProjects}
                skills={skills}
                education={education}
                theme={activeTheme}
              />
            </div>
          )}
        </div>

        <div className="lg:col-span-7 xl:col-span-8">
          <div className="sticky top-4">
            <Card className="overflow-hidden">
              <CardHeader className="border-b" style={{ backgroundColor: activeTheme.surface, color: activeTheme.text }}>
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  <CardTitle className="text-sm">Live Preview</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="min-h-[500px] max-h-[75vh] overflow-y-auto" style={{ backgroundColor: activeTheme.background, color: activeTheme.text }}>
                  <PortfolioPreview
                    projects={portfolioProjects}
                    skills={skills}
                    education={education}
                    theme={activeTheme}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={projectDialogOpen} onOpenChange={setProjectDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingProject ? "Edit Project" : "Add Project"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Title *</label>
              <Input
                value={projectForm.title}
                onChange={(e) => setProjectForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Project title"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={projectForm.description}
                onChange={(e) => setProjectForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe the project..."
                rows={3}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Technologies (comma separated)</label>
              <Input
                value={projectForm.technologies}
                onChange={(e) => setProjectForm((p) => ({ ...p, technologies: e.target.value }))}
                placeholder="React, TypeScript, Node.js"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Project Link</label>
              <Input
                value={projectForm.link}
                onChange={(e) => setProjectForm((p) => ({ ...p, link: e.target.value }))}
                placeholder="https://..."
              />
            </div>
            <div>
              <label className="text-sm font-medium">Image URL</label>
              <Input
                value={projectForm.imageUrl}
                onChange={(e) => setProjectForm((p) => ({ ...p, imageUrl: e.target.value }))}
                placeholder="https://image-url..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setProjectDialogOpen(false)}>Cancel</Button>
            <Button onClick={saveProject}>{editingProject ? "Update" : "Add"} Project</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={educationDialogOpen} onOpenChange={setEducationDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingEducation ? "Edit Entry" : "Add Education"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Title *</label>
              <Input
                value={educationForm.title}
                onChange={(e) => setEducationForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Degree or certification name"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Institution</label>
              <Input
                value={educationForm.institution}
                onChange={(e) => setEducationForm((p) => ({ ...p, institution: e.target.value }))}
                placeholder="University or organization"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Year</label>
              <Input
                value={educationForm.year}
                onChange={(e) => setEducationForm((p) => ({ ...p, year: e.target.value }))}
                placeholder="2024"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Type</label>
              <select
                value={educationForm.type}
                onChange={(e) => setEducationForm((p) => ({ ...p, type: e.target.value as any }))}
                className="w-full border rounded-md px-3 py-2 bg-background text-foreground text-sm"
              >
                <option value="degree">Degree</option>
                <option value="certification">Certification</option>
                <option value="course">Course</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEducationDialogOpen(false)}>Cancel</Button>
            <Button onClick={saveEducation}>{editingEducation ? "Update" : "Add"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}

function AddSkillForm({ onAdd }: { onAdd: (name: string, category: string) => void }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(name, category);
    setName("");
    setCategory("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Skill name" className="flex-1" />
      <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" className="w-28" />
      <Button type="submit" size="sm" className="shrink-0">
        <Plus className="h-4 w-4" />
      </Button>
    </form>
  );
}

function PortfolioPreview({
  projects,
  skills,
  education,
  theme,
}: {
  projects: PortfolioProject[];
  skills: SkillItem[];
  education: EducationItem[];
  theme: PortfolioTheme;
}) {
  return (
    <div className="p-6 space-y-8">
      <div className="text-center space-y-2">
        <h1
          className="text-3xl font-bold"
          style={{ color: theme.accent }}
        >
          My Portfolio
        </h1>
        <p className="text-sm opacity-70">Full Stack Developer & Designer</p>
        <div className="flex justify-center gap-4 mt-3">
          <Button
            size="sm"
            className="text-xs"
            style={{ backgroundColor: theme.primary, color: theme.text }}
          >
            <Github className="h-3.5 w-3.5 mr-1" />
            GitHub
          </Button>
          <Button
            size="sm"
            className="text-xs"
            style={{ backgroundColor: theme.secondary, color: theme.text }}
          >
            <ExternalLink className="h-3.5 w-3.5 mr-1" />
            LinkedIn
          </Button>
        </div>
      </div>

      {projects.length > 0 && (
        <div className="space-y-4">
          <h2
            className="text-lg font-semibold border-b pb-2"
            style={{ color: theme.accent, borderColor: `${theme.accent}33` }}
          >
            Featured Projects
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {projects.map((project) => (
              <div
                key={project.id}
                className="rounded-lg p-4 border"
                style={{
                  backgroundColor: theme.surface,
                  borderColor: project.featured ? `${theme.accent}55` : `${theme.text}15`,
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-medium text-sm" style={{ color: theme.text }}>
                        {project.title}
                      </h3>
                      {project.featured && (
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs mt-1 opacity-70 line-clamp-2" style={{ color: theme.text }}>
                      {project.description}
                    </p>
                  </div>
                  {project.imageUrl && (
                    <div
                      className="w-12 h-12 rounded-lg bg-cover bg-center shrink-0"
                      style={{ backgroundImage: `url(${project.imageUrl})`, backgroundColor: `${theme.primary}33` }}
                    />
                  )}
                </div>
                {project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {project.technologies.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] px-1.5 py-0.5 rounded-full"
                        style={{ backgroundColor: `${theme.primary}33`, color: theme.accent }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                {project.link && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] mt-2 hover:underline"
                    style={{ color: theme.accent }}
                  >
                    <ExternalLink className="h-3 w-3" />
                    View Project
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {skills.length > 0 && (
        <div className="space-y-3">
          <h2
            className="text-lg font-semibold border-b pb-2"
            style={{ color: theme.accent, borderColor: `${theme.accent}33` }}
          >
            Skills
          </h2>
          <div className="space-y-2.5">
            {skills.map((skill, i) => (
              <div key={`${skill.name}-${i}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium" style={{ color: theme.text }}>{skill.name}</span>
                  <span className="text-[10px] opacity-60" style={{ color: theme.text }}>{skill.proficiency}%</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: `${theme.text}15` }}>
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${skill.proficiency}%`,
                      background: `linear-gradient(90deg, ${theme.primary}, ${theme.accent})`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {education.length > 0 && (
        <div className="space-y-3">
          <h2
            className="text-lg font-semibold border-b pb-2"
            style={{ color: theme.accent, borderColor: `${theme.accent}33` }}
          >
            Education & Certifications
          </h2>
          <div className="space-y-2">
            {education.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 rounded-lg border"
                style={{ backgroundColor: theme.surface, borderColor: `${theme.text}15` }}
              >
                {item.type === "degree" && <Award className="h-5 w-5 shrink-0" style={{ color: theme.primary }} />}
                {item.type === "certification" && <BookOpen className="h-5 w-5 shrink-0" style={{ color: theme.accent }} />}
                {item.type === "course" && <Code className="h-5 w-5 shrink-0" style={{ color: theme.secondary }} />}
                <div className="min-w-0">
                  <p className="text-sm font-medium" style={{ color: theme.text }}>{item.title}</p>
                  <p className="text-xs opacity-60" style={{ color: theme.text }}>{item.institution} • {item.year}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {projects.length === 0 && skills.length === 0 && education.length === 0 && (
        <div className="text-center py-16 opacity-50">
          <Briefcase className="h-12 w-12 mx-auto mb-3" style={{ color: theme.text }} />
          <p className="text-sm" style={{ color: theme.text }}>Add projects, skills, and education to see your portfolio preview</p>
        </div>
      )}
    </div>
  );
}
