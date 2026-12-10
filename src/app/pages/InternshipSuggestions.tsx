import { useState, useMemo } from "react";
import { motion } from "motion/react";
import {
  Briefcase,
  MapPin,
  Clock,
  DollarSign,
  ExternalLink,
  Star,
  Building,
  Filter,
  Search,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

interface Internship {
  id: string;
  company: string;
  role: string;
  location: string;
  type: "remote" | "onsite" | "hybrid";
  duration: string;
  stipend: string;
  skills: string[];
  matchScore: number;
  deadline: string;
  description: string;
  applyUrl: string;
  rating: number;
  featured: boolean;
}

type TrackerTab = "saved" | "applied" | "interviewing";

const USER_SKILLS = [
  "React",
  "TypeScript",
  "JavaScript",
  "Python",
  "Node.js",
  "SQL",
  "Git",
  "Docker",
  "AWS",
  "Figma",
  "PostgreSQL",
  "REST APIs",
  "GraphQL",
  "Tailwind CSS",
  "MongoDB",
];

const INTERNSHIPS: Internship[] = [
  {
    id: "1",
    company: "TechNova Solutions",
    role: "Frontend Developer Intern",
    location: "San Francisco, CA",
    type: "hybrid",
    duration: "3 months",
    stipend: "$2,500/month",
    skills: ["React", "TypeScript", "Tailwind CSS", "Git"],
    matchScore: 92,
    deadline: "2026-09-15",
    description:
      "Build responsive web applications using React and modern frontend tooling.",
    applyUrl: "https://example.com/apply/1",
    rating: 4.8,
    featured: true,
  },
  {
    id: "2",
    company: "DataFlow Analytics",
    role: "Data Engineering Intern",
    location: "Remote",
    type: "remote",
    duration: "6 months",
    stipend: "$3,000/month",
    skills: ["Python", "SQL", "AWS", "Docker"],
    matchScore: 78,
    deadline: "2026-09-30",
    description:
      "Work on large-scale data pipelines and ETL workflows for real-time analytics.",
    applyUrl: "https://example.com/apply/2",
    rating: 4.6,
    featured: false,
  },
  {
    id: "3",
    company: "CloudBase Inc",
    role: "Full Stack Developer Intern",
    location: "Austin, TX",
    type: "onsite",
    duration: "4 months",
    stipend: "$2,800/month",
    skills: ["React", "Node.js", "PostgreSQL", "REST APIs"],
    matchScore: 85,
    deadline: "2026-10-05",
    description:
      "Develop end-to-end features for a cloud-native SaaS platform.",
    applyUrl: "https://example.com/apply/3",
    rating: 4.5,
    featured: true,
  },
  {
    id: "4",
    company: "PixelCraft Studios",
    role: "UI/UX Design Intern",
    location: "New York, NY",
    type: "hybrid",
    duration: "3 months",
    stipend: "$2,200/month",
    skills: ["Figma", "Tailwind CSS", "React"],
    matchScore: 65,
    deadline: "2026-09-20",
    description:
      "Design intuitive interfaces and create component libraries for mobile and web.",
    applyUrl: "https://example.com/apply/4",
    rating: 4.3,
    featured: false,
  },
  {
    id: "5",
    company: "SecureNet Labs",
    role: "Backend Developer Intern",
    location: "Seattle, WA",
    type: "remote",
    duration: "5 months",
    stipend: "$3,200/month",
    skills: ["Node.js", "Python", "Docker", "SQL", "REST APIs"],
    matchScore: 88,
    deadline: "2026-10-10",
    description:
      "Build scalable microservices and REST APIs for a cybersecurity platform.",
    applyUrl: "https://example.com/apply/5",
    rating: 4.7,
    featured: false,
  },
  {
    id: "6",
    company: "GreenTech Innovations",
    role: "DevOps Intern",
    location: "Denver, CO",
    type: "onsite",
    duration: "4 months",
    stipend: "$2,600/month",
    skills: ["Docker", "AWS", "Git", "Python"],
    matchScore: 72,
    deadline: "2026-09-25",
    description:
      "Automate CI/CD pipelines and manage cloud infrastructure on AWS.",
    applyUrl: "https://example.com/apply/6",
    rating: 4.4,
    featured: false,
  },
  {
    id: "7",
    company: "NovaMind AI",
    role: "ML Engineering Intern",
    location: "Boston, MA",
    type: "hybrid",
    duration: "6 months",
    stipend: "$3,500/month",
    skills: ["Python", "SQL", "Docker", "AWS"],
    matchScore: 58,
    deadline: "2026-10-15",
    description:
      "Train and deploy machine learning models for natural language processing tasks.",
    applyUrl: "https://example.com/apply/7",
    rating: 4.9,
    featured: true,
  },
  {
    id: "8",
    company: "UrbanEdge Tech",
    role: "React Developer Intern",
    location: "Chicago, IL",
    type: "remote",
    duration: "3 months",
    stipend: "$2,400/month",
    skills: ["React", "TypeScript", "GraphQL", "Git"],
    matchScore: 95,
    deadline: "2026-09-12",
    description:
      "Create interactive dashboards and data visualization components.",
    applyUrl: "https://example.com/apply/8",
    rating: 4.6,
    featured: true,
  },
  {
    id: "9",
    company: "FinStack Global",
    role: "API Developer Intern",
    location: "Charlotte, NC",
    type: "onsite",
    duration: "4 months",
    stipend: "$2,900/month",
    skills: ["Node.js", "REST APIs", "MongoDB", "GraphQL"],
    matchScore: 80,
    deadline: "2026-10-01",
    description:
      "Design and develop RESTful and GraphQL APIs for a fintech platform.",
    applyUrl: "https://example.com/apply/9",
    rating: 4.5,
    featured: false,
  },
  {
    id: "10",
    company: "BrightPath Education",
    role: "Software Engineering Intern",
    location: "Portland, OR",
    type: "hybrid",
    duration: "3 months",
    stipend: "$2,100/month",
    skills: ["JavaScript", "React", "Node.js", "SQL"],
    matchScore: 90,
    deadline: "2026-09-18",
    description:
      "Build educational tools and interactive learning modules for students.",
    applyUrl: "https://example.com/apply/10",
    rating: 4.2,
    featured: false,
  },
];

const LOCATIONS = [
  "All Locations",
  "Remote",
  "San Francisco, CA",
  "Austin, TX",
  "New York, NY",
  "Seattle, WA",
  "Denver, CO",
  "Boston, MA",
  "Chicago, IL",
  "Charlotte, NC",
  "Portland, OR",
];

const TYPES = ["All Types", "remote", "onsite", "hybrid"];

const SKILL_FILTERS = [
  "All Skills",
  ...USER_SKILLS,
];

function CompanyAvatar({ name }: { name: string }) {
  const colors = [
    "from-blue-500 to-indigo-600",
    "from-emerald-500 to-teal-600",
    "from-purple-500 to-violet-600",
    "from-orange-500 to-red-600",
    "from-cyan-500 to-blue-600",
    "from-pink-500 to-rose-600",
    "from-amber-500 to-yellow-600",
    "from-fuchsia-500 to-pink-600",
  ];
  const letter = name.charAt(0).toUpperCase();
  const colorIndex = letter.charCodeAt(0) % colors.length;

  return (
    <div
      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors[colorIndex]} flex items-center justify-center text-white font-bold text-lg shrink-0`}
    >
      {letter}
    </div>
  );
}

function MatchScoreBadge({ score }: { score: number }) {
  let color = "bg-red-500/10 text-red-600";
  if (score >= 80) color = "bg-emerald-500/10 text-emerald-600";
  else if (score >= 60) color = "bg-amber-500/10 text-amber-600";

  return (
    <div
      className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${color}`}
    >
      <Star className="w-3 h-3" />
      {score}% match
    </div>
  );
}

function SkillTag({
  skill,
  userSkills,
}: {
  skill: string;
  userSkills: string[];
}) {
  const isMatch = userSkills.some(
    (s) => s.toLowerCase() === skill.toLowerCase()
  );
  const isPartial = !isMatch && userSkills.some(
    (s) =>
      s.toLowerCase().includes(skill.toLowerCase()) ||
      skill.toLowerCase().includes(s.toLowerCase())
  );

  return (
    <Badge
      variant="outline"
      className={`text-[10px] px-1.5 py-0 ${
        isMatch
          ? "border-emerald-500/50 text-emerald-600 bg-emerald-500/5"
          : isPartial
          ? "border-amber-500/50 text-amber-600 bg-amber-500/5"
          : "border-muted-foreground/30 text-muted-foreground"
      }`}
    >
      {skill}
    </Badge>
  );
}

function DeadlineIndicator({ deadline }: { deadline: string }) {
  const deadlineDate = new Date(deadline);
  const today = new Date();
  const daysLeft = Math.ceil(
    (deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  let urgency = "text-muted-foreground";
  let label = `${daysLeft} days left`;

  if (daysLeft <= 3) {
    urgency = "text-red-600 font-semibold";
    label = daysLeft <= 0 ? "Expired" : `${daysLeft} days left`;
  } else if (daysLeft <= 7) {
    urgency = "text-amber-600 font-medium";
  } else if (daysLeft <= 14) {
    urgency = "text-blue-600";
  }

  return (
    <span className={`text-[11px] flex items-center gap-1 ${urgency}`}>
      <Clock className="w-3 h-3" />
      {label}
    </span>
  );
}

function TypeBadge({ type }: { type: string }) {
  const styles: Record<string, string> = {
    remote: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
    onsite: "bg-blue-500/10 text-blue-600 border-blue-500/30",
    hybrid: "bg-purple-500/10 text-purple-600 border-purple-500/30",
  };

  return (
    <Badge variant="outline" className={`text-[10px] ${styles[type] || ""}`}>
      {type.charAt(0).toUpperCase() + type.slice(1)}
    </Badge>
  );
}

export function InternshipSuggestions() {
  useSessionTracker("internship-suggestions");

  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("All Locations");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [skillFilter, setSkillFilter] = useState("All Skills");
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<TrackerTab>("saved");
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set());
  const [interviewingIds] = useState<Set<string>>(
    new Set(["1", "8"])
  );
  const [showFilters, setShowFilters] = useState(false);

  const toggleBookmark = (id: string) => {
    setBookmarked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        toast.success("Removed from saved internships");
      } else {
        next.add(id);
        toast.success("Saved to bookmarks");
      }
      return next;
    });
  };

  const handleApply = (internship: Internship) => {
    setAppliedIds((prev) => {
      const next = new Set(prev);
      next.add(internship.id);
      return next;
    });
    toast.success(`Application started for ${internship.role}`);
    window.open(internship.applyUrl, "_blank");
  };

  const filteredInternships = useMemo(() => {
    return INTERNSHIPS.filter((i) => {
      const matchesSearch =
        searchQuery === "" ||
        i.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesLocation =
        locationFilter === "All Locations" || i.location === locationFilter;

      const matchesType =
        typeFilter === "All Types" || i.type === typeFilter;

      const matchesSkill =
        skillFilter === "All Skills" ||
        i.skills.some(
          (s) => s.toLowerCase() === skillFilter.toLowerCase()
        );

      return matchesSearch && matchesLocation && matchesType && matchesSkill;
    });
  }, [searchQuery, locationFilter, typeFilter, skillFilter]);

  const trackerInternships = useMemo(() => {
    switch (activeTab) {
      case "saved":
        return INTERNSHIPS.filter((i) => bookmarked.has(i.id));
      case "applied":
        return INTERNSHIPS.filter((i) => appliedIds.has(i.id));
      case "interviewing":
        return INTERNSHIPS.filter((i) => interviewingIds.has(i.id));
    }
  }, [activeTab, bookmarked, appliedIds, interviewingIds]);

  const recommended = useMemo(
    () =>
      [...INTERNSHIPS]
        .sort((a, b) => b.matchScore - a.matchScore)
        .filter((i) => i.featured || i.matchScore >= 85)
        .slice(0, 4),
    []
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30 p-4 md:p-6 lg:p-8 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
              <Briefcase className="w-7 h-7 text-primary" />
              Internship Suggestions
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Personalized recommendations based on your skills
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Building className="w-4 h-4" />
            {INTERNSHIPS.length} opportunities available
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="space-y-3"
      >
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by role, company, or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button
            variant={showFilters ? "default" : "outline"}
            size="icon"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="w-4 h-4" />
          </Button>
        </div>

        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-2"
          >
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t === "All Types"
                    ? "All Types"
                    : t.charAt(0).toUpperCase() + t.slice(1)}
                </option>
              ))}
            </select>
            <select
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              {SKILL_FILTERS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </motion.div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
      >
        <div className="flex items-center gap-2 mb-3">
          <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
          <h2 className="text-lg font-semibold">Recommended for You</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {recommended.map((internship, idx) => (
            <motion.div
              key={internship.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.05 * idx }}
            >
              <Card className="relative overflow-hidden hover:shadow-lg transition-all duration-300 border-primary/20">
                {internship.featured && (
                  <div className="absolute top-0 right-0">
                    <div className="bg-gradient-to-l from-primary to-primary/80 text-primary-foreground text-[10px] font-bold px-3 py-0.5 rounded-bl-lg">
                      FEATURED
                    </div>
                  </div>
                )}
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <CompanyAvatar name={internship.company} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-sm leading-tight">
                            {internship.role}
                          </h3>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {internship.company}
                          </p>
                        </div>
                        <MatchScoreBadge score={internship.matchScore} />
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {internship.location}
                        </span>
                        <TypeBadge type={internship.type} />
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {internship.duration}
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-3 h-3" />
                          {internship.stipend}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {internship.skills.slice(0, 4).map((skill) => (
                          <SkillTag
                            key={skill}
                            skill={skill}
                            userSkills={USER_SKILLS}
                          />
                        ))}
                        {internship.skills.length > 4 && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                            +{internship.skills.length - 4}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <DeadlineIndicator deadline={internship.deadline} />
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => toggleBookmark(internship.id)}
                          >
                            {bookmarked.has(internship.id) ? (
                              <BookmarkCheck className="w-4 h-4 text-primary fill-primary" />
                            ) : (
                              <Bookmark className="w-4 h-4" />
                            )}
                          </Button>
                          <Button
                            size="sm"
                            className="h-7 text-xs gap-1"
                            onClick={() => handleApply(internship)}
                          >
                            Apply Now
                            <ExternalLink className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {(["saved", "applied", "interviewing"] as TrackerTab[]).map((tab) => {
          const count =
            tab === "saved"
              ? bookmarked.size
              : tab === "applied"
              ? appliedIds.size
              : interviewingIds.size;
          const labels: Record<TrackerTab, string> = {
            saved: "Saved",
            applied: "Applied",
            interviewing: "Interviewing",
          };
          return (
            <Button
              key={tab}
              variant={activeTab === tab ? "default" : "outline"}
              size="sm"
              className="shrink-0 gap-1.5"
              onClick={() => setActiveTab(tab)}
            >
              {tab === "saved" && <Bookmark className="w-3.5 h-3.5" />}
              {tab === "applied" && <Briefcase className="w-3.5 h-3.5" />}
              {tab === "interviewing" && <Star className="w-3.5 h-3.5" />}
              {labels[tab]}
              <span className="ml-1 text-[10px] bg-muted-foreground/20 px-1.5 py-0.5 rounded-full">
                {count}
              </span>
            </Button>
          );
        })}
      </motion.div>

      {trackerInternships.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
        >
          <div className="space-y-2">
            {trackerInternships.map((internship) => (
              <Card key={internship.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    <CompanyAvatar name={internship.company} />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate">
                        {internship.role}
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        {internship.company} · {internship.location}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <MatchScoreBadge score={internship.matchScore} />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() =>
                          window.open(internship.applyUrl, "_blank")
                        }
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>
      )}

      {trackerInternships.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="text-center py-12 text-muted-foreground"
        >
          <Bookmark className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">
            {activeTab === "saved"
              ? "No saved internships yet. Bookmark internships to track them here."
              : activeTab === "applied"
              ? "No applications yet. Apply to internships to track your progress."
              : "No interviews scheduled yet."}
          </p>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">All Internships</h2>
          <span className="text-sm text-muted-foreground">
            {filteredInternships.length} results
          </span>
        </div>
        <div className="space-y-3">
          {filteredInternships.map((internship, idx) => (
            <motion.div
              key={internship.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.03 * idx }}
            >
              <Card className="hover:shadow-lg transition-all duration-300">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <CompanyAvatar name={internship.company} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-sm leading-tight">
                            {internship.role}
                          </h3>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {internship.company}
                          </p>
                        </div>
                        <MatchScoreBadge score={internship.matchScore} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                        {internship.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {internship.location}
                        </span>
                        <TypeBadge type={internship.type} />
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {internship.duration}
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-3 h-3" />
                          {internship.stipend}
                        </span>
                        <span className="flex items-center gap-1">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {internship.rating}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {internship.skills.map((skill) => (
                          <SkillTag
                            key={skill}
                            skill={skill}
                            userSkills={USER_SKILLS}
                          />
                        ))}
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <DeadlineIndicator deadline={internship.deadline} />
                        <div className="flex items-center gap-1.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => toggleBookmark(internship.id)}
                          >
                            {bookmarked.has(internship.id) ? (
                              <BookmarkCheck className="w-4 h-4 text-primary fill-primary" />
                            ) : (
                              <Bookmark className="w-4 h-4" />
                            )}
                          </Button>
                          <Button
                            size="sm"
                            className="h-8 text-xs gap-1.5"
                            onClick={() => handleApply(internship)}
                          >
                            Apply Now
                            <ExternalLink className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {filteredInternships.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Search className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="text-sm">
                No internships match your filters. Try adjusting your search.
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}