import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Users, Star, Calendar, Clock, Video, MessageSquare,
  BookOpen, Award, ChevronRight, Filter, Search, Check,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "../components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../components/ui/select";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

interface Mentor {
  id: string;
  name: string;
  initials: string;
  gradient: string;
  title: string;
  expertise: string[];
  rating: number;
  reviewCount: number;
  hourlyRate: number;
  bio: string;
  availability: string[];
  sessionsCompleted: number;
}

interface Booking {
  id: string;
  mentorId: string;
  mentorName: string;
  mentorInitials: string;
  mentorGradient: string;
  date: string;
  time: string;
  topic: string;
  duration: string;
  sessionType: "video" | "text";
  status: "upcoming" | "completed" | "cancelled";
}

const MENTORS: Mentor[] = [
  {
    id: "m1",
    name: "Dr. Sarah Chen",
    initials: "SC",
    gradient: "from-purple-500 to-pink-500",
    title: "Senior ML Engineer at Google",
    expertise: ["Machine Learning", "Python", "TensorFlow", "Deep Learning"],
    rating: 4.9,
    reviewCount: 142,
    hourlyRate: 75,
    bio: "10+ years in ML research and production systems. Published 15+ papers in top conferences.",
    availability: ["Mon", "Wed", "Fri"],
    sessionsCompleted: 340,
  },
  {
    id: "m2",
    name: "Marcus Johnson",
    initials: "MJ",
    gradient: "from-blue-500 to-cyan-500",
    title: "Staff Engineer at Stripe",
    expertise: ["System Design", "Go", "Kubernetes", "Architecture"],
    rating: 4.8,
    reviewCount: 98,
    hourlyRate: 90,
    bio: "Scaled payment systems handling $1B+ transactions. Passionate about distributed systems.",
    availability: ["Tue", "Thu", "Sat"],
    sessionsCompleted: 215,
  },
  {
    id: "m3",
    name: "Aisha Patel",
    initials: "AP",
    gradient: "from-emerald-500 to-teal-500",
    title: "Frontend Lead at Vercel",
    expertise: ["React", "TypeScript", "Next.js", "CSS"],
    rating: 4.9,
    reviewCount: 176,
    hourlyRate: 85,
    bio: "Core contributor to React ecosystem. Built UIs used by millions daily.",
    availability: ["Mon", "Tue", "Thu"],
    sessionsCompleted: 420,
  },
  {
    id: "m4",
    name: "David Kim",
    initials: "DK",
    gradient: "from-orange-500 to-amber-500",
    title: "VP of Engineering at Databricks",
    expertise: ["Leadership", "Java", "Spark", "Data Engineering"],
    rating: 4.7,
    reviewCount: 64,
    hourlyRate: 110,
    bio: "Led teams of 50+ engineers. Expert in building and scaling data platforms.",
    availability: ["Wed", "Fri"],
    sessionsCompleted: 128,
  },
  {
    id: "m5",
    name: "Elena Rodriguez",
    initials: "ER",
    gradient: "from-rose-500 to-red-500",
    title: "Security Engineer at Cloudflare",
    expertise: ["Cybersecurity", "Networking", "Rust", "Cryptography"],
    rating: 4.8,
    reviewCount: 53,
    hourlyRate: 95,
    bio: "Former penetration tester. Secured infrastructure serving 25M+ internet requests per second.",
    availability: ["Mon", "Wed", "Thu", "Sat"],
    sessionsCompleted: 187,
  },
  {
    id: "m6",
    name: "James Wright",
    initials: "JW",
    gradient: "from-violet-500 to-indigo-500",
    title: "iOS Architect at Apple",
    expertise: ["Swift", "iOS", "SwiftUI", "AR/VR"],
    rating: 4.9,
    reviewCount: 112,
    hourlyRate: 100,
    bio: "Shipped 20+ apps on the App Store. Former Apple Developer Relations team member.",
    availability: ["Tue", "Fri", "Sat"],
    sessionsCompleted: 264,
  },
];

const EXPERTISE_FILTERS = [
  "All", "Machine Learning", "System Design", "React", "Leadership",
  "Cybersecurity", "iOS", "Python", "TypeScript", "Go",
];

const TIME_SLOTS = [
  "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM",
];

const DURATION_OPTIONS = ["30 min", "45 min", "60 min", "90 min"];

const TOPIC_OPTIONS = [
  "Career Guidance",
  "Technical Interview Prep",
  "Code Review",
  "System Design",
  "Project Planning",
  "Learning Path",
  "Resume Review",
  "General Advice",
];

function getInitialBookings(): Booking[] {
  return [
    {
      id: "b1",
      mentorId: "m3",
      mentorName: "Aisha Patel",
      mentorInitials: "AP",
      mentorGradient: "from-emerald-500 to-teal-500",
      date: "2026-08-28",
      time: "10:00 AM",
      topic: "React Architecture Review",
      duration: "60 min",
      sessionType: "video",
      status: "upcoming",
    },
    {
      id: "b2",
      mentorId: "m1",
      mentorName: "Dr. Sarah Chen",
      mentorInitials: "SC",
      mentorGradient: "from-purple-500 to-pink-500",
      date: "2026-09-02",
      time: "02:00 PM",
      topic: "ML Career Path",
      duration: "45 min",
      sessionType: "text",
      status: "upcoming",
    },
    {
      id: "b3",
      mentorId: "m2",
      mentorName: "Marcus Johnson",
      mentorInitials: "MJ",
      mentorGradient: "from-blue-500 to-cyan-500",
      date: "2026-08-15",
      time: "11:00 AM",
      topic: "System Design Deep Dive",
      duration: "60 min",
      sessionType: "video",
      status: "completed",
    },
    {
      id: "b4",
      mentorId: "m5",
      mentorName: "Elena Rodriguez",
      mentorInitials: "ER",
      mentorGradient: "from-rose-500 to-red-500",
      date: "2026-08-10",
      time: "03:00 PM",
      topic: "Security Best Practices",
      duration: "30 min",
      sessionType: "video",
      status: "completed",
    },
  ];
}

export function MentorBooking() {
  useSessionTracker("mentor_booking");

  const [mentors] = useState<Mentor[]>(MENTORS);
  const [bookings, setBookings] = useState<Booking[]>(getInitialBookings);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingTopic, setBookingTopic] = useState("");
  const [bookingDuration, setBookingDuration] = useState("60 min");
  const [bookingType, setBookingType] = useState<"video" | "text">("video");
  const [bookingTab, setBookingTab] = useState<"upcoming" | "completed" | "cancelled">("upcoming");

  const filteredMentors = useMemo(() => {
    let result = [...mentors];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.title.toLowerCase().includes(q) ||
          m.expertise.some((e) => e.toLowerCase().includes(q))
      );
    }
    if (selectedFilter !== "All") {
      result = result.filter((m) => m.expertise.includes(selectedFilter));
    }
    return result;
  }, [mentors, searchQuery, selectedFilter]);

  const filteredBookings = useMemo(
    () => bookings.filter((b) => b.status === bookingTab),
    [bookings, bookingTab]
  );

  const openBookingDialog = (mentor: Mentor) => {
    setSelectedMentor(mentor);
    setBookingDate("");
    setBookingTime("");
    setBookingTopic("");
    setBookingDuration("60 min");
    setBookingType("video");
    setDialogOpen(true);
  };

  const confirmBooking = () => {
    if (!selectedMentor || !bookingDate || !bookingTime || !bookingTopic) {
      toast.error("Please fill in all required fields.");
      return;
    }
    const newBooking: Booking = {
      id: `b_${Date.now()}`,
      mentorId: selectedMentor.id,
      mentorName: selectedMentor.name,
      mentorInitials: selectedMentor.initials,
      mentorGradient: selectedMentor.gradient,
      date: bookingDate,
      time: bookingTime,
      topic: bookingTopic,
      duration: bookingDuration,
      sessionType: bookingType,
      status: "upcoming",
    };
    setBookings((prev) => [newBooking, ...prev]);
    setDialogOpen(false);
    toast.success(`Session booked with ${selectedMentor.name}!`);
  };

  const cancelBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: "cancelled" as const } : b))
    );
    toast.info("Booking cancelled successfully.");
  };

  const renderStars = (rating: number) => (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3 w-3 ${
            i < Math.floor(rating)
              ? "fill-amber-400 text-amber-400"
              : i < rating
              ? "fill-amber-400/50 text-amber-400"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        <div className="text-center space-y-4 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-gradient-to-br from-primary/10 via-accent/5 to-transparent rounded-full blur-3xl pointer-events-none" />
          <Badge className="bg-gradient-to-r from-primary to-accent border-0 text-xs font-bold px-4 py-1.5">
            <Users className="h-3 w-3 mr-1" />
            MENTOR BOOKING
          </Badge>
          <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-foreground via-foreground to-muted-foreground bg-clip-text text-transparent relative z-10">
            Learn from the Best
          </h1>
          <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto leading-relaxed relative z-10">
            Book 1-on-1 sessions with industry experts who've built products used by millions.
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search mentors by name, role, or skill..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-card/60 border-border/50 backdrop-blur"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="h-4 w-4 text-muted-foreground" />
            {EXPERTISE_FILTERS.slice(0, 5).map((filter) => (
              <Badge
                key={filter}
                variant={selectedFilter === filter ? "default" : "outline"}
                className={`cursor-pointer transition-all text-[10px] font-bold ${
                  selectedFilter === filter
                    ? "bg-primary/20 text-primary border-primary/50"
                    : "border-border/50 hover:border-primary/30"
                }`}
                onClick={() => setSelectedFilter(filter)}
              >
                {filter}
              </Badge>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMentors.map((mentor, idx) => (
            <motion.div
              key={mentor.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.4 }}
            >
              <Card className="h-full border-border/50 bg-card/65 backdrop-blur-md rounded-3xl overflow-hidden hover:shadow-xl hover:border-primary/20 transition-all duration-300 group">
                <div className={`h-1.5 bg-gradient-to-r ${mentor.gradient}`} />
                <CardHeader className="p-5 pb-3">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-14 w-14 shrink-0 ring-2 ring-primary/10">
                      <AvatarFallback
                        className={`bg-gradient-to-br ${mentor.gradient} text-white text-sm font-black`}
                      >
                        {mentor.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base font-black truncate">
                        {mentor.name}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {mentor.title}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-5 pt-0 space-y-4">
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                    {mentor.bio}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {mentor.expertise.map((skill) => (
                      <Badge
                        key={skill}
                        variant="secondary"
                        className="text-[9px] font-semibold bg-primary/10 text-primary border-0"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {renderStars(mentor.rating)}
                      <span className="text-xs font-bold">{mentor.rating}</span>
                      <span className="text-[10px] text-muted-foreground">
                        ({mentor.reviewCount})
                      </span>
                    </div>
                    <span className="text-sm font-black text-primary">
                      ${mentor.hourlyRate}/hr
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Award className="h-3 w-3 text-amber-500" />
                      <span>{mentor.sessionsCompleted} sessions</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-emerald-500" />
                      <span>{mentor.availability.join(", ")}</span>
                    </div>
                  </div>

                  <Button
                    onClick={() => openBookingDialog(mentor)}
                    className="w-full rounded-2xl font-bold text-sm h-10 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-white shadow-lg shadow-primary/25 cursor-pointer"
                  >
                    <BookOpen className="h-4 w-4 mr-2" />
                    Book Session
                    <ChevronRight className="h-4 w-4 ml-auto" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {filteredMentors.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-16 gap-3"
          >
            <Users className="h-12 w-12 text-muted-foreground/40" />
            <p className="text-muted-foreground text-sm">
              No mentors found matching your criteria.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("");
                setSelectedFilter("All");
              }}
              className="rounded-2xl text-xs font-bold cursor-pointer"
            >
              Clear Filters
            </Button>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="space-y-5"
        >
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-black">My Bookings</h2>
            <Badge variant="outline" className="text-[10px] font-bold border-border/50">
              {bookings.filter((b) => b.status === "upcoming").length} upcoming
            </Badge>
          </div>

          <div className="flex gap-2">
            {(["upcoming", "completed", "cancelled"] as const).map((tab) => (
              <Button
                key={tab}
                variant={bookingTab === tab ? "default" : "outline"}
                onClick={() => setBookingTab(tab)}
                className={`rounded-2xl text-xs font-bold capitalize cursor-pointer ${
                  bookingTab === tab
                    ? "bg-primary/20 text-primary border border-primary/50"
                    : "border-border/50"
                }`}
              >
                {tab}
              </Button>
            ))}
          </div>

          {filteredBookings.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-16 gap-3"
            >
              <Calendar className="h-12 w-12 text-muted-foreground/40" />
              <p className="text-muted-foreground text-sm">
                {bookingTab === "upcoming"
                  ? "No upcoming sessions. Book a mentor above!"
                  : bookingTab === "completed"
                  ? "No completed sessions yet."
                  : "No cancelled sessions."}
              </p>
            </motion.div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {filteredBookings.map((booking, idx) => (
                  <motion.div
                    key={booking.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: idx * 0.05, duration: 0.3 }}
                    layout
                  >
                    <Card className="border-border/50 bg-card/65 backdrop-blur-md rounded-2xl hover:border-primary/20 transition-all duration-300">
                      <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <Avatar className="h-12 w-12 shrink-0">
                          <AvatarFallback
                            className={`bg-gradient-to-br ${booking.mentorGradient} text-white text-xs font-black`}
                          >
                            {booking.mentorInitials}
                          </AvatarFallback>
                        </Avatar>

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold truncate">{booking.mentorName}</h4>
                            <Badge
                              variant="outline"
                              className={`text-[9px] font-bold ${
                                booking.sessionType === "video"
                                  ? "border-blue-500/30 text-blue-400 bg-blue-500/10"
                                  : "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
                              }`}
                            >
                              {booking.sessionType === "video" ? (
                                <Video className="h-2.5 w-2.5 mr-1" />
                              ) : (
                                <MessageSquare className="h-2.5 w-2.5 mr-1" />
                              )}
                              {booking.sessionType === "video" ? "Video" : "Text"}
                            </Badge>
                            {booking.status === "upcoming" && (
                              <Badge className="text-[9px] font-bold bg-emerald-500/15 text-emerald-500 border-0">
                                Upcoming
                              </Badge>
                            )}
                            {booking.status === "completed" && (
                              <Badge className="text-[9px] font-bold bg-blue-500/15 text-blue-500 border-0">
                                <Check className="h-2.5 w-2.5 mr-1" />
                                Completed
                              </Badge>
                            )}
                            {booking.status === "cancelled" && (
                              <Badge className="text-[9px] font-bold bg-red-500/15 text-red-500 border-0">
                                Cancelled
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">{booking.topic}</p>
                          <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {booking.date}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {booking.time}
                            </span>
                            <span>{booking.duration}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {booking.status === "upcoming" && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                className="rounded-xl text-xs font-bold cursor-pointer border-border/50"
                              >
                                {booking.sessionType === "video" ? (
                                  <Video className="h-3.5 w-3.5 mr-1" />
                                ) : (
                                  <MessageSquare className="h-3.5 w-3.5 mr-1" />
                                )}
                                Join
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => cancelBooking(booking.id)}
                                className="rounded-xl text-xs font-bold cursor-pointer border-red-500/30 text-red-500 hover:bg-red-500/10"
                              >
                                Cancel
                              </Button>
                            </>
                          )}
                          {booking.status === "completed" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="rounded-xl text-xs font-bold cursor-pointer border-border/50"
                            >
                              <Star className="h-3.5 w-3.5 mr-1" />
                              Rate
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </motion.div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-black flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Book a Session
            </DialogTitle>
          </DialogHeader>

          {selectedMentor && (
            <div className="space-y-5">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-muted/30 border border-border/40">
                <Avatar className="h-11 w-11 shrink-0">
                  <AvatarFallback
                    className={`bg-gradient-to-br ${selectedMentor.gradient} text-white text-xs font-black`}
                  >
                    {selectedMentor.initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate">{selectedMentor.name}</p>
                  <p className="text-[10px] text-muted-foreground">{selectedMentor.title}</p>
                </div>
                <span className="text-sm font-black text-primary shrink-0">
                  ${selectedMentor.hourlyRate}/hr
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-1.5 block">
                    Date *
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="date"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                      className="pl-9 rounded-2xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-1.5 block">
                    Time *
                  </label>
                  <Select value={bookingTime} onValueChange={setBookingTime}>
                    <SelectTrigger className="rounded-2xl">
                      <SelectValue placeholder="Select a time slot" />
                    </SelectTrigger>
                    <SelectContent>
                      {TIME_SLOTS.map((slot) => (
                        <SelectItem key={slot} value={slot}>
                          {slot}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground mb-1.5 block">
                    Topic *
                  </label>
                  <Select value={bookingTopic} onValueChange={setBookingTopic}>
                    <SelectTrigger className="rounded-2xl">
                      <SelectValue placeholder="What do you want to discuss?" />
                    </SelectTrigger>
                    <SelectContent>
                      {TOPIC_OPTIONS.map((topic) => (
                        <SelectItem key={topic} value={topic}>
                          {topic}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-muted-foreground mb-1.5 block">
                      Duration
                    </label>
                    <Select value={bookingDuration} onValueChange={setBookingDuration}>
                      <SelectTrigger className="rounded-2xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DURATION_OPTIONS.map((d) => (
                          <SelectItem key={d} value={d}>
                            {d}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-muted-foreground mb-1.5 block">
                      Session Type
                    </label>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant={bookingType === "video" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setBookingType("video")}
                        className={`flex-1 rounded-2xl text-xs font-bold cursor-pointer ${
                          bookingType === "video"
                            ? "bg-blue-500/20 text-blue-400 border border-blue-500/50"
                            : "border-border/50"
                        }`}
                      >
                        <Video className="h-3.5 w-3.5 mr-1" />
                        Video
                      </Button>
                      <Button
                        type="button"
                        variant={bookingType === "text" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setBookingType("text")}
                        className={`flex-1 rounded-2xl text-xs font-bold cursor-pointer ${
                          bookingType === "text"
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/50"
                            : "border-border/50"
                        }`}
                      >
                        <MessageSquare className="h-3.5 w-3.5 mr-1" />
                        Text
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="rounded-2xl font-bold text-xs cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmBooking}
              className="rounded-2xl font-bold text-xs bg-gradient-to-r from-primary to-accent hover:opacity-90 text-white shadow-lg shadow-primary/25 cursor-pointer"
            >
              <Check className="h-4 w-4 mr-1" />
              Confirm Booking
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
