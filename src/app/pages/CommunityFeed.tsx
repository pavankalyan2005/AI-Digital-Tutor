import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  MoreHorizontal,
  Users,
  Award,
  BookOpen,
  Code,
  Trophy,
  Image,
  Smile,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

type PostType = "achievement" | "learning" | "question" | "project";

interface Comment {
  id: string;
  author: string;
  avatarIdx: number;
  content: string;
  timeAgo: string;
}

interface CommunityPost {
  id: string;
  author: string;
  avatarIdx: number;
  type: PostType;
  content: string;
  image?: string;
  likes: number;
  liked: boolean;
  reactions: { like: number; celebrate: number; insightful: number };
  userReaction: "like" | "celebrate" | "insightful" | null;
  comments: Comment[];
  bookmarked: boolean;
  timeAgo: string;
  tags?: string[];
}

interface ActivityItem {
  id: string;
  user: string;
  avatarIdx: number;
  action: string;
  timeAgo: string;
}

interface SuggestedConnection {
  id: string;
  name: string;
  avatarIdx: number;
  role: string;
  mutualConnections: number;
}

const POST_TYPES: { value: PostType; label: string; icon: typeof Heart }[] = [
  { value: "achievement", label: "Achievements", icon: Trophy },
  { value: "learning", label: "Learning", icon: BookOpen },
  { value: "question", label: "Questions", icon: MessageCircle },
  { value: "project", label: "Projects", icon: Code },
];

const AVATARS = ["AK", "SR", "PJ", "ML", "TC", "RB", "NW", "JD", "EP", "KM"];
const AVATAR_COLORS = [
  "from-blue-500 to-indigo-600",
  "from-purple-500 to-pink-500",
  "from-emerald-500 to-teal-500",
  "from-orange-500 to-amber-500",
  "from-rose-500 to-red-500",
  "from-cyan-500 to-blue-500",
  "from-fuchsia-500 to-violet-500",
  "from-lime-500 to-green-500",
  "from-sky-500 to-blue-600",
  "from-yellow-500 to-orange-500",
];

const TYPE_STYLES: Record<PostType, { color: string; bg: string }> = {
  achievement: { color: "text-amber-400", bg: "bg-amber-500/15 border-amber-500/30" },
  learning: { color: "text-blue-400", bg: "bg-blue-500/15 border-blue-500/30" },
  question: { color: "text-emerald-400", bg: "bg-emerald-500/15 border-emerald-500/30" },
  project: { color: "text-purple-400", bg: "bg-purple-500/15 border-purple-500/30" },
};

const MOCK_POSTS: CommunityPost[] = [
  {
    id: "p1",
    author: "Sarah Chen",
    avatarIdx: 1,
    type: "achievement",
    content:
      "Just earned the '100 Day Streak' badge! Consistency really is the key to mastering any skill. Started with 15 minutes a day and now I'm coding for hours. Keep pushing everyone!",
    likes: 47,
    liked: false,
    reactions: { like: 32, celebrate: 45, insightful: 8 },
    userReaction: null,
    comments: [
      { id: "c1", author: "Alex Kumar", avatarIdx: 0, content: "Incredible dedication Sarah! You're an inspiration.", timeAgo: "2h ago" },
      { id: "c2", author: "Maya Lin", avatarIdx: 2, content: "Congrats! This motivates me to keep going too.", timeAgo: "1h ago" },
    ],
    bookmarked: false,
    timeAgo: "3h ago",
    tags: ["streak", "badge", "consistency"],
  },
  {
    id: "p2",
    author: "Tom Rivera",
    avatarIdx: 3,
    type: "question",
    content:
      "Can someone explain the difference between TCP and UDP in layman's terms? I understand that TCP is reliable and UDP is faster, but when would you actually choose UDP in a real-world application? Any practical examples would be super helpful.",
    likes: 23,
    liked: false,
    reactions: { like: 15, celebrate: 2, insightful: 20 },
    userReaction: null,
    comments: [
      { id: "c3", author: "Priya Jha", avatarIdx: 2, content: "UDP is great for video streaming and online gaming where speed matters more than guaranteed delivery.", timeAgo: "5h ago" },
    ],
    bookmarked: false,
    timeAgo: "6h ago",
    tags: ["networking", "TCP", "UDP"],
  },
  {
    id: "p3",
    author: "Priya Jha",
    avatarIdx: 2,
    type: "learning",
    content:
      "Completed the 'Advanced React Patterns' module today. The section on compound components completely changed how I think about component design. Shared a mind map of key concepts below — hope it helps someone!",
    image: "learning_update",
    likes: 56,
    liked: false,
    reactions: { like: 40, celebrate: 30, insightful: 25 },
    userReaction: null,
    comments: [
      { id: "c4", author: "Sarah Chen", avatarIdx: 1, content: "Compound components are so powerful. Would love to see your mind map!", timeAgo: "4h ago" },
      { id: "c5", author: "Liam O'Brien", avatarIdx: 4, content: "Great progress! How long did the module take?", timeAgo: "3h ago" },
    ],
    bookmarked: true,
    timeAgo: "5h ago",
    tags: ["react", "design patterns"],
  },
  {
    id: "p4",
    author: "Alex Kumar",
    avatarIdx: 0,
    type: "project",
    content:
      "Finally shipped my portfolio site with 3D animations and dark mode! Built with Three.js + React Three Fiber. It took about 3 weeks but I learned so much about WebGL and shader programming along the way. Check it out and let me know what you think!",
    image: "project_showcase",
    likes: 89,
    liked: false,
    reactions: { like: 65, celebrate: 70, insightful: 12 },
    userReaction: null,
    comments: [
      { id: "c6", author: "Nina Walker", avatarIdx: 7, content: "This looks amazing! The 3D animations are so smooth.", timeAgo: "8h ago" },
      { id: "c7", author: "Jake DuBois", avatarIdx: 6, content: "Would you be open to sharing the source code? I'd love to learn from it.", timeAgo: "7h ago" },
      { id: "c8", author: "Tom Rivera", avatarIdx: 3, content: "The dark mode implementation is 🔥", timeAgo: "6h ago" },
    ],
    bookmarked: false,
    timeAgo: "12h ago",
    tags: ["portfolio", "three.js", "react"],
  },
  {
    id: "p5",
    author: "Maya Lin",
    avatarIdx: 2,
    type: "learning",
    content:
      "Day 45 of my Python deep dive. Just finished the asyncio module and built a simple web scraper that runs 10 concurrent requests in under 2 seconds. Parallel programming is mind-blowing once it clicks!",
    likes: 38,
    liked: false,
    reactions: { like: 25, celebrate: 28, insightful: 15 },
    userReaction: null,
    comments: [],
    bookmarked: false,
    timeAgo: "1d ago",
    tags: ["python", "asyncio"],
  },
  {
    id: "p6",
    author: "Rachel Wu",
    avatarIdx: 5,
    type: "achievement",
    content:
      "Scored 85% on the System Design mock interview! The practice sessions here made a huge difference. The key was learning to break down problems into scalability, availability, and maintainability trade-offs.",
    likes: 62,
    liked: false,
    reactions: { like: 45, celebrate: 55, insightful: 18 },
    userReaction: null,
    comments: [
      { id: "c9", author: "Tom Rivera", avatarIdx: 3, content: "That's a great score! Any tips for preparing?", timeAgo: "1d ago" },
    ],
    bookmarked: false,
    timeAgo: "1d ago",
    tags: ["system design", "interview"],
  },
  {
    id: "p7",
    author: "Jake DuBois",
    avatarIdx: 6,
    type: "question",
    content:
      "What's the best approach to handle authentication in a microservices architecture? I've been reading about JWT tokens and session-based auth but I'm confused about where to store tokens when using server-side rendering. Does anyone have experience with this?",
    likes: 31,
    liked: false,
    reactions: { like: 20, celebrate: 3, insightful: 22 },
    userReaction: null,
    comments: [
      { id: "c10", author: "Alex Kumar", avatarIdx: 0, content: "For SSR, I'd recommend httpOnly cookies. Tokens in localStorage are vulnerable to XSS.", timeAgo: "12h ago" },
      { id: "c11", author: "Priya Jha", avatarIdx: 2, content: "Look into the Backend for Frontend (BFF) pattern. It simplifies auth significantly.", timeAgo: "10h ago" },
    ],
    bookmarked: true,
    timeAgo: "14h ago",
    tags: ["auth", "microservices", "security"],
  },
  {
    id: "p8",
    author: "Nina Walker",
    avatarIdx: 7,
    type: "project",
    content:
      "Built a real-time collaboration tool using WebSockets and CRDT for conflict-free data synchronization. It supports up to 50 concurrent users editing the same document. Hardest part was implementing the operational transformation layer!",
    image: "project_showcase",
    likes: 74,
    liked: false,
    reactions: { like: 50, celebrate: 60, insightful: 30 },
    userReaction: null,
    comments: [
      { id: "c12", author: "Sarah Chen", avatarIdx: 1, content: "CRDTs are fascinating! Did you use an existing library or implement from scratch?", timeAgo: "1d ago" },
    ],
    bookmarked: false,
    timeAgo: "2d ago",
    tags: ["websockets", "crdt", "collaboration"],
  },
];

const MOCK_ACTIVITIES: ActivityItem[] = [
  { id: "a1", user: "Sarah Chen", avatarIdx: 1, action: "completed 'React Hooks Masterclass'", timeAgo: "2h ago" },
  { id: "a2", user: "Alex Kumar", avatarIdx: 0, action: "earned 'Code Ninja' badge", timeAgo: "3h ago" },
  { id: "a3", user: "Tom Rivera", avatarIdx: 3, action: "finished 'System Design Fundamentals'", timeAgo: "5h ago" },
  { id: "a4", user: "Maya Lin", avatarIdx: 2, action: "scored 92% on Python Assessment", timeAgo: "8h ago" },
  { id: "a5", user: "Priya Jha", avatarIdx: 2, action: "completed 30-day coding streak", timeAgo: "1d ago" },
  { id: "a6", user: "Rachel Wu", avatarIdx: 5, action: "submitted project 'Cloud Dashboard'", timeAgo: "1d ago" },
  { id: "a7", user: "Jake DuBois", avatarIdx: 6, action: "completed 'TypeScript Advanced Patterns'", timeAgo: "2d ago" },
];

const MOCK_SUGGESTIONS: SuggestedConnection[] = [
  { id: "s1", name: "Elena Petrov", avatarIdx: 8, role: "Full Stack Developer", mutualConnections: 12 },
  { id: "s2", name: "Kai Mitchell", avatarIdx: 9, role: "AI/ML Engineer", mutualConnections: 8 },
  { id: "s3", name: "Anika Sharma", avatarIdx: 0, role: "DevOps Specialist", mutualConnections: 15 },
  { id: "s4", name: "Marcus Lee", avatarIdx: 6, role: "Mobile Developer", mutualConnections: 6 },
];

const TRENDING_TOPICS = [
  { tag: "react19", posts: 234 },
  { tag: "systemdesign", posts: 189 },
  { tag: "pythonasync", posts: 156 },
  { tag: "websockets", posts: 132 },
  { tag: "portfolio", posts: 118 },
  { tag: "authpatterns", posts: 97 },
];

export function CommunityFeed() {
  useSessionTracker("community_feed");

  const [posts, setPosts] = useState<CommunityPost[]>(MOCK_POSTS);
  const [activeFilter, setActiveFilter] = useState<PostType | "all">("all");
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostType, setNewPostType] = useState<PostType>("learning");
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [visibleCount, setVisibleCount] = useState(5);

  const filteredPosts = useMemo(() => {
    if (activeFilter === "all") return posts;
    return posts.filter((p) => p.type === activeFilter);
  }, [posts, activeFilter]);

  const visiblePosts = useMemo(() => filteredPosts.slice(0, visibleCount), [filteredPosts, visibleCount]);

  const toggleReaction = (postId: string, reaction: "like" | "celebrate" | "insightful") => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const wasReacted = p.userReaction === reaction;
        const newReactions = { ...p.reactions };
        if (p.userReaction) {
          newReactions[p.userReaction] = Math.max(0, newReactions[p.userReaction] - 1);
        }
        if (!wasReacted) {
          newReactions[reaction] = newReactions[reaction] + 1;
        }
        return {
          ...p,
          reactions: newReactions,
          userReaction: wasReacted ? null : reaction,
          likes: Object.values(newReactions).reduce((a, b) => a + b, 0),
          liked: wasReacted ? false : reaction === "like" ? true : p.liked,
        };
      })
    );
  };

  const toggleBookmark = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, bookmarked: !p.bookmarked } : p))
    );
    toast.success("Post bookmarked!");
  };

  const toggleCommentSection = (postId: string) => {
    setExpandedComments((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const addComment = (postId: string) => {
    const text = commentInputs[postId]?.trim();
    if (!text) {
      toast.error("Please write a comment first.");
      return;
    }
    const newComment: Comment = {
      id: `c_${Date.now()}`,
      author: "You",
      avatarIdx: 0,
      content: text,
      timeAgo: "just now",
    };
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p))
    );
    setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
    toast.success("Comment posted!");
  };

  const sharePost = (post: CommunityPost) => {
    toast.success("Link copied to clipboard!");
  };

  const createPost = () => {
    if (!newPostContent.trim()) {
      toast.error("Write something to share with the community.");
      return;
    }
    const newPost: CommunityPost = {
      id: `p_${Date.now()}`,
      author: "You",
      avatarIdx: 0,
      type: newPostType,
      content: newPostContent,
      likes: 0,
      liked: false,
      reactions: { like: 0, celebrate: 0, insightful: 0 },
      userReaction: null,
      comments: [],
      bookmarked: false,
      timeAgo: "just now",
    };
    setPosts((prev) => [newPost, ...prev]);
    setNewPostContent("");
    setShowCreatePost(false);
    toast.success("Post shared with the community!");
  };

  const filterCounts = useMemo(() => {
    const counts: Record<string, number> = { all: posts.length };
    counts.achievement = posts.filter((p) => p.type === "achievement").length;
    counts.learning = posts.filter((p) => p.type === "learning").length;
    counts.question = posts.filter((p) => p.type === "question").length;
    counts.project = posts.filter((p) => p.type === "project").length;
    return counts;
  }, [posts]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-emerald-950/10 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6"
        >
          <div className="flex items-center gap-3 mb-1">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                Community Feed
              </h1>
              <p className="text-sm text-muted-foreground">
                {posts.length} posts &middot; See what other learners are up to
              </p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="border-border/50 bg-card/60 backdrop-blur">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="w-10 h-10 shrink-0">
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-xs font-bold">
                        AK
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-3">
                      <Textarea
                        placeholder="Share something with the community..."
                        value={newPostContent}
                        onChange={(e) => setNewPostContent(e.target.value)}
                        className="bg-background/40 border-border/50 min-h-[60px] resize-none text-sm"
                        onFocus={() => setShowCreatePost(true)}
                      />
                      <AnimatePresence>
                        {showCreatePost && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="space-y-3 overflow-hidden"
                          >
                            <div className="flex flex-wrap gap-2">
                              {POST_TYPES.map((t) => {
                                const Icon = t.icon;
                                return (
                                  <Badge
                                    key={t.value}
                                    variant={newPostType === t.value ? "default" : "outline"}
                                    className={`cursor-pointer transition-all gap-1 ${
                                      newPostType === t.value
                                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50"
                                        : "border-border/50 hover:border-emerald-500/30"
                                    }`}
                                    onClick={() => setNewPostType(t.value)}
                                  >
                                    <Icon className="w-3 h-3" />
                                    {t.label}
                                  </Badge>
                                );
                              })}
                            </div>
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setShowCreatePost(false);
                                  setNewPostContent("");
                                }}
                                className="border-border/50"
                              >
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                onClick={createPost}
                                className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white"
                              >
                                Share
                              </Button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      {showCreatePost && null}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="flex flex-wrap gap-2"
            >
              <Badge
                variant={activeFilter === "all" ? "default" : "outline"}
                className={`cursor-pointer transition-all ${
                  activeFilter === "all"
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50"
                    : "border-border/50 hover:border-emerald-500/30"
                }`}
                onClick={() => setActiveFilter("all")}
              >
                All ({filterCounts.all})
              </Badge>
              {POST_TYPES.map((t) => {
                const Icon = t.icon;
                return (
                  <Badge
                    key={t.value}
                    variant={activeFilter === t.value ? "default" : "outline"}
                    className={`cursor-pointer transition-all gap-1 ${
                      activeFilter === t.value
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50"
                        : "border-border/50 hover:border-emerald-500/30"
                    }`}
                    onClick={() => setActiveFilter(activeFilter === t.value ? "all" : t.value)}
                  >
                    <Icon className="w-3 h-3" />
                    {t.label} ({filterCounts[t.value]})
                  </Badge>
                );
              })}
            </motion.div>

            <AnimatePresence mode="popLayout">
              {visiblePosts.map((post, idx) => {
                const typeStyle = TYPE_STYLES[post.type];
                const TypeIcon = POST_TYPES.find((t) => t.value === post.type)?.icon || BookOpen;
                return (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: idx * 0.05, duration: 0.3 }}
                    layout
                  >
                    <Card className="border-border/50 bg-card/60 backdrop-blur hover:border-emerald-500/20 hover:bg-card/80 transition-all duration-200">
                      <CardContent className="p-4 md:p-5 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <Avatar className="w-10 h-10 shrink-0">
                              <AvatarFallback
                                className={`bg-gradient-to-br ${AVATAR_COLORS[post.avatarIdx]} text-white text-xs font-bold`}
                              >
                                {AVATARS[post.avatarIdx]}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-foreground text-sm">
                                  {post.author}
                                </span>
                                <Badge
                                  variant="outline"
                                  className={`text-[10px] border ${typeStyle.bg} ${typeStyle.color} gap-1`}
                                >
                                  <TypeIcon className="w-3 h-3" />
                                  {post.type.charAt(0).toUpperCase() + post.type.slice(1)}
                                </Badge>
                                <span className="text-xs text-muted-foreground">&middot; {post.timeAgo}</span>
                              </div>
                            </div>
                          </div>
                          <Button variant="ghost" size="icon" className="w-8 h-8 shrink-0">
                            <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                          </Button>
                        </div>

                        <p className="text-sm text-foreground/85 leading-relaxed whitespace-pre-wrap">
                          {post.content}
                        </p>

                        {post.tags && post.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {post.tags.map((tag) => (
                              <Badge
                                key={tag}
                                variant="secondary"
                                className="text-[10px] bg-background/40 text-muted-foreground"
                              >
                                #{tag}
                              </Badge>
                            ))}
                          </div>
                        )}

                        {post.image && (
                          <div className="rounded-xl overflow-hidden border border-border/30 bg-gradient-to-br from-emerald-500/10 via-teal-500/10 to-cyan-500/10 flex items-center justify-center h-48">
                            <div className="text-center space-y-2">
                              <Image className="w-10 h-10 text-emerald-400/40 mx-auto" />
                              <p className="text-xs text-muted-foreground">
                                {post.image === "learning_update"
                                  ? "Learning progress visual"
                                  : "Project preview"}
                              </p>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center gap-1 pt-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`h-8 px-3 gap-1.5 text-xs rounded-full transition-all ${
                              post.userReaction === "like"
                                ? "bg-blue-500/15 text-blue-400 hover:bg-blue-500/25"
                                : "text-muted-foreground hover:bg-blue-500/10 hover:text-blue-400"
                            }`}
                            onClick={() => toggleReaction(post.id, "like")}
                          >
                            <Smile className="w-3.5 h-3.5" />
                            <span>{post.reactions.like}</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`h-8 px-3 gap-1.5 text-xs rounded-full transition-all ${
                              post.userReaction === "celebrate"
                                ? "bg-amber-500/15 text-amber-400 hover:bg-amber-500/25"
                                : "text-muted-foreground hover:bg-amber-500/10 hover:text-amber-400"
                            }`}
                            onClick={() => toggleReaction(post.id, "celebrate")}
                          >
                            <Award className="w-3.5 h-3.5" />
                            <span>{post.reactions.celebrate}</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`h-8 px-3 gap-1.5 text-xs rounded-full transition-all ${
                              post.userReaction === "insightful"
                                ? "bg-purple-500/15 text-purple-400 hover:bg-purple-500/25"
                                : "text-muted-foreground hover:bg-purple-500/10 hover:text-purple-400"
                            }`}
                            onClick={() => toggleReaction(post.id, "insightful")}
                          >
                            <Heart className="w-3.5 h-3.5" />
                            <span>{post.reactions.insightful}</span>
                          </Button>
                          <div className="flex-1" />
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 px-3 gap-1.5 text-xs text-muted-foreground hover:text-emerald-400"
                            onClick={() => toggleCommentSection(post.id)}
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>{post.comments.length}</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 px-3 text-muted-foreground hover:text-blue-400"
                            onClick={() => sharePost(post)}
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`h-8 px-3 transition-all ${
                              post.bookmarked
                                ? "text-yellow-400 hover:text-yellow-300"
                                : "text-muted-foreground hover:text-yellow-400"
                            }`}
                            onClick={() => toggleBookmark(post.id)}
                          >
                            <Bookmark className={`w-3.5 h-3.5 ${post.bookmarked ? "fill-yellow-400" : ""}`} />
                          </Button>
                        </div>

                        <AnimatePresence>
                          {expandedComments[post.id] && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="pt-3 border-t border-border/30 space-y-3">
                                {post.comments.map((comment) => (
                                  <motion.div
                                    key={comment.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="flex items-start gap-2.5 pl-2 border-l-2 border-emerald-500/20"
                                  >
                                    <Avatar className="w-7 h-7 shrink-0">
                                      <AvatarFallback
                                        className={`bg-gradient-to-br ${AVATAR_COLORS[comment.avatarIdx]} text-white text-[9px] font-bold`}
                                      >
                                        {AVATARS[comment.avatarIdx]}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2 text-xs">
                                        <span className="font-medium text-foreground/80">{comment.author}</span>
                                        <span className="text-muted-foreground">{comment.timeAgo}</span>
                                      </div>
                                      <p className="text-sm text-foreground/75 mt-0.5 leading-relaxed">
                                        {comment.content}
                                      </p>
                                    </div>
                                  </motion.div>
                                ))}

                                <div className="flex items-start gap-2.5 pt-2">
                                  <Avatar className="w-8 h-8 shrink-0">
                                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-[10px] font-bold">
                                      AK
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1 flex items-center gap-2">
                                    <Input
                                      placeholder="Write a comment..."
                                      value={commentInputs[post.id] || ""}
                                      onChange={(e) =>
                                        setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))
                                      }
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") addComment(post.id);
                                      }}
                                      className="bg-background/40 border-border/50 text-sm"
                                    />
                                    <Button
                                      size="sm"
                                      onClick={() => addComment(post.id)}
                                      className="bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/30 shrink-0"
                                    >
                                      Post
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {visibleCount < filteredPosts.length && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-center pt-2"
              >
                <Button
                  variant="outline"
                  onClick={() => setVisibleCount((prev) => prev + 3)}
                  className="border-border/50 hover:border-emerald-500/30 gap-2"
                >
                  <BookOpen className="w-4 h-4" />
                  Load more posts
                </Button>
              </motion.div>
            )}
          </div>

          <div className="hidden lg:block space-y-5">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-border/50 bg-card/60 backdrop-blur">
                <CardHeader className="pb-3">
                  <h3 className="text-sm font-semibold flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                    Trending Topics
                  </h3>
                </CardHeader>
                <CardContent className="space-y-3">
                  {TRENDING_TOPICS.map((topic, idx) => (
                    <div
                      key={topic.tag}
                      className="flex items-center justify-between group cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground w-4">{idx + 1}</span>
                        <span className="text-sm font-medium text-foreground/80 group-hover:text-emerald-400 transition-colors">
                          #{topic.tag}
                        </span>
                      </div>
                      <span className="text-[10px] text-muted-foreground">{topic.posts} posts</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="border-border/50 bg-card/60 backdrop-blur">
                <CardHeader className="pb-3">
                  <h3 className="text-sm font-semibold flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-400" />
                    Suggested Connections
                  </h3>
                </CardHeader>
                <CardContent className="space-y-3">
                  {MOCK_SUGGESTIONS.map((person) => (
                    <div key={person.id} className="flex items-center gap-3">
                      <Avatar className="w-9 h-9 shrink-0">
                        <AvatarFallback
                          className={`bg-gradient-to-br ${AVATAR_COLORS[person.avatarIdx]} text-white text-[10px] font-bold`}
                        >
                          {AVATARS[person.avatarIdx]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground/80 truncate">{person.name}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{person.role}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {person.mutualConnections} mutual connections
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-[11px] border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 shrink-0"
                        onClick={() => toast.success(`Connection request sent to ${person.name}!`)}
                      >
                        Connect
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="border-border/50 bg-card/60 backdrop-blur">
                <CardHeader className="pb-3">
                  <h3 className="text-sm font-semibold flex items-center gap-2">
                    <Award className="w-4 h-4 text-emerald-400" />
                    Recent Activity
                  </h3>
                </CardHeader>
                <CardContent className="space-y-3">
                  {MOCK_ACTIVITIES.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-2.5">
                      <Avatar className="w-7 h-7 shrink-0 mt-0.5">
                        <AvatarFallback
                          className={`bg-gradient-to-br ${AVATAR_COLORS[activity.avatarIdx]} text-white text-[8px] font-bold`}
                        >
                          {AVATARS[activity.avatarIdx]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-foreground/80 leading-snug">
                          <span className="font-medium">{activity.user}</span>{" "}
                          {activity.action}
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{activity.timeAgo}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
