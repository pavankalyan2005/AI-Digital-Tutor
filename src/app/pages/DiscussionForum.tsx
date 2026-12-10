import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  MessageSquare, Plus, Search, ThumbsUp, MessageCircle, Clock,
  Filter, Tag, TrendingUp, Pin, ChevronDown,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

const CATEGORIES = ["JavaScript", "React", "Python", "Career", "General"] as const;
type Category = (typeof CATEGORIES)[number];

const CATEGORY_COLORS: Record<Category, string> = {
  JavaScript: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  React: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
  Python: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  Career: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  General: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
};

const AVATARS = ["AK", "SR", "PJ", "ML", "TC", "RB", "NW", "JD"];
const AVATAR_COLORS = [
  "from-blue-500 to-indigo-600",
  "from-purple-500 to-pink-500",
  "from-emerald-500 to-teal-500",
  "from-orange-500 to-amber-500",
  "from-rose-500 to-red-500",
  "from-cyan-500 to-blue-500",
  "from-fuchsia-500 to-violet-500",
  "from-lime-500 to-green-500",
];

interface Reply {
  id: string;
  author: string;
  avatarIdx: number;
  content: string;
  likes: number;
  liked: boolean;
  timeAgo: string;
}

interface Post {
  id: string;
  title: string;
  content: string;
  author: string;
  avatarIdx: number;
  category: Category;
  tags: string[];
  replies: Reply[];
  likes: number;
  liked: boolean;
  pinned: boolean;
  timeAgo: string;
  expanded: boolean;
}

const MOCK_POSTS: Post[] = [
  {
    id: "1",
    title: "Best practices for React useEffect cleanup?",
    content:
      "I've been running into memory leaks in my React app when using useEffect with async operations. I know I need to return a cleanup function, but I'm confused about the right pattern for cancelling fetch requests and clearing timers. Can someone share the recommended approach with AbortController or is there a better way in 2026?",
    author: "Sarah Chen",
    avatarIdx: 1,
    category: "React",
    tags: ["React", "Hooks", "Performance"],
    replies: [
      {
        id: "r1",
        author: "Alex Kumar",
        avatarIdx: 0,
        content:
          "AbortController is the standard approach. Create the controller outside the effect, pass its signal to fetch, then call controller.abort() in the cleanup function.",
        likes: 12,
        liked: false,
        timeAgo: "2h ago",
      },
      {
        id: "r2",
        author: "Maya Lin",
        avatarIdx: 2,
        content:
          "Also consider using React Query or SWR — they handle cancellation and caching automatically so you don't need to manage cleanup manually.",
        likes: 8,
        liked: false,
        timeAgo: "1h ago",
      },
    ],
    likes: 34,
    liked: false,
    pinned: true,
    timeAgo: "5h ago",
    expanded: false,
  },
  {
    id: "2",
    title: "How I landed my first SWE role at a FAANG company",
    content:
      "After 8 months of consistent preparation — DSA grind, system design, and behavioral mock interviews — I finally received an offer from Google. Here's my exact roadmap: LeetCode (300+ problems), built 3 portfolio projects, practiced behavioral stories using STAR format, and got referrals through networking at meetups. Happy to answer questions!",
    author: "Tom Rivera",
    avatarIdx: 3,
    category: "Career",
    tags: ["Career", "Interview", "FAANG"],
    replies: [
      {
        id: "r3",
        author: "Rachel Wu",
        avatarIdx: 5,
        content: "Congratulations! How many months did you spend on DSA specifically?",
        likes: 5,
        liked: false,
        timeAgo: "3h ago",
      },
    ],
    likes: 89,
    liked: false,
    pinned: true,
    timeAgo: "12h ago",
    expanded: false,
  },
  {
    id: "3",
    title: "Understanding Python decorators — a visual guide",
    content:
      "I made a visual diagram explaining how Python decorators work under the hood. Think of a decorator as a function that wraps another function, intercepting calls before and after execution. The @decorator syntax is just syntactic sugar for my_func = decorator(my_func). Once you see it as function wrapping, closures, and higher-order functions clicking together, it becomes second nature.",
    author: "Priya Jha",
    avatarIdx: 2,
    category: "Python",
    tags: ["Python", "Decorators", "Tutorial"],
    replies: [
      {
        id: "r4",
        author: "Jake DuBois",
        avatarIdx: 6,
        content:
          "This clicked for me when I realized functools.wraps exists to preserve the original function's metadata. Without it, debugging becomes painful.",
        likes: 7,
        liked: false,
        timeAgo: "6h ago",
      },
      {
        id: "r5",
        author: "Nina Walker",
        avatarIdx: 7,
        content:
          "Would love to see a follow-up on class decorators and metaclasses! Those always felt like a level deeper.",
        likes: 3,
        liked: false,
        timeAgo: "4h ago",
      },
    ],
    likes: 56,
    liked: false,
    pinned: false,
    timeAgo: "1d ago",
    expanded: false,
  },
  {
    id: "4",
    title: "What's the deal with JavaScript Promises vs async/await?",
    content:
      "I keep seeing tutorials use .then() chains and others use async/await. Are they the same thing? Is one better? I understand async/await makes code look synchronous, but does it have any performance difference or is it purely syntactic sugar?",
    author: "Liam O'Brien",
    avatarIdx: 4,
    category: "JavaScript",
    tags: ["JavaScript", "Async", "Promises"],
    replies: [
      {
        id: "r6",
        author: "Sarah Chen",
        avatarIdx: 1,
        content:
          "Async/await is syntactic sugar over Promises. Under the hood, the runtime compiles it to the same thing. Use async/await for readability, especially with sequential async operations.",
        likes: 15,
        liked: false,
        timeAgo: "8h ago",
      },
    ],
    likes: 42,
    liked: false,
    pinned: false,
    timeAgo: "2d ago",
    expanded: false,
  },
  {
    id: "5",
    title: "Study group for system design interviews — who's in?",
    content:
      "Looking to form a weekly study group focused on system design interview prep. We'd cover one topic per session: load balancers, caching, message queues, database sharding, etc. I'm thinking 1 hour per week on Zoom. Drop a comment if interested!",
    author: "Maya Lin",
    avatarIdx: 2,
    category: "General",
    tags: ["System Design", "Study Group", "Collaboration"],
    replies: [
      {
        id: "r7",
        author: "Alex Kumar",
        avatarIdx: 0,
        content: "Count me in! I've been meaning to prep for system design more seriously.",
        likes: 4,
        liked: false,
        timeAgo: "10h ago",
      },
      {
        id: "r8",
        author: "Tom Rivera",
        avatarIdx: 3,
        content: "I'm in! I just went through this process and can share some notes too.",
        likes: 6,
        liked: false,
        timeAgo: "9h ago",
      },
      {
        id: "r9",
        author: "Priya Jha",
        avatarIdx: 2,
        content: "Interested! Could we also cover API design patterns and rate limiting?",
        likes: 2,
        liked: false,
        timeAgo: "7h ago",
      },
    ],
    likes: 67,
    liked: false,
    pinned: false,
    timeAgo: "2d ago",
    expanded: false,
  },
  {
    id: "6",
    title: "React 19 new features — worth migrating?",
    content:
      "Has anyone migrated a production app to React 19? I'm curious about the new use() hook, server components improvements, and the new form actions API. Is it stable enough for production or should we wait for more ecosystem support?",
    author: "Alex Kumar",
    avatarIdx: 0,
    category: "React",
    tags: ["React", "React 19", "Migration"],
    replies: [
      {
        id: "r10",
        author: "Jake DuBois",
        avatarIdx: 6,
        content:
          "We migrated last month. Server components are solid, but some third-party libraries still don't support it fully. Check your dependency tree first.",
        likes: 9,
        liked: false,
        timeAgo: "1d ago",
      },
    ],
    likes: 38,
    liked: false,
    pinned: false,
    timeAgo: "3d ago",
    expanded: false,
  },
  {
    id: "7",
    title: "Python dataclasses vs Pydantic — when to use which?",
    content:
      "I keep going back and forth between dataclasses and Pydantic models. Dataclasses are lighter and built-in, but Pydantic gives you validation and serialization out of the box. For API response models, Pydantic seems better. For internal data structures, dataclasses feel cleaner. What's your rule of thumb?",
    author: "Rachel Wu",
    avatarIdx: 5,
    category: "Python",
    tags: ["Python", "Data Modeling", "Best Practices"],
    replies: [],
    likes: 21,
    liked: false,
    pinned: false,
    timeAgo: "4d ago",
    expanded: false,
  },
  {
    id: "8",
    title: "Should I learn TypeScript or Go next?",
    content:
      "I'm comfortable with JavaScript and Python. Trying to decide my next language to learn. I'm interested in both backend services and full-stack web development. Which would give me more career opportunities in 2026?",
    author: "Nina Walker",
    avatarIdx: 7,
    category: "Career",
    tags: ["Career", "TypeScript", "Go", "Learning Path"],
    replies: [
      {
        id: "r11",
        author: "Liam O'Brien",
        avatarIdx: 4,
        content:
          "TypeScript is almost mandatory for modern web dev. Go is great for backend services and infra. Depends on your target role — frontend/full-stack? TypeScript. Backend/platform? Go.",
        likes: 11,
        liked: false,
        timeAgo: "3d ago",
      },
      {
        id: "r12",
        author: "Sarah Chen",
        avatarIdx: 1,
        content:
          "TypeScript first. It'll make you a better JavaScript developer, and you'll use it everywhere. Add Go later when you want to explore systems programming.",
        likes: 7,
        liked: false,
        timeAgo: "3d ago",
      },
    ],
    likes: 45,
    liked: false,
    pinned: false,
    timeAgo: "5d ago",
    expanded: false,
  },
];

function timeAgoToMinutes(t: string): number {
  if (t.includes("min")) return parseInt(t);
  if (t.includes("h")) return parseInt(t) * 60;
  if (t.includes("d")) return parseInt(t) * 1440;
  return 9999;
}

export function DiscussionForum() {
  useSessionTracker("discussion_forum");

  const [posts, setPosts] = useState<Post[]>(MOCK_POSTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("trending");
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [showNewPost, setShowNewPost] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostCategory, setNewPostCategory] = useState<Category>("General");
  const [newPostTags, setNewPostTags] = useState("");
  const [loading, setLoading] = useState(false);
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});

  const filteredPosts = useMemo(() => {
    let result = [...posts];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (selectedCategory) {
      result = result.filter((p) => p.category === selectedCategory);
    }

    const pinned = result.filter((p) => p.pinned);
    const unpinned = result.filter((p) => !p.pinned);

    switch (activeTab) {
      case "trending":
        unpinned.sort((a, b) => b.likes - a.likes);
        break;
      case "recent":
        unpinned.sort(
          (a, b) => timeAgoToMinutes(a.timeAgo) - timeAgoToMinutes(b.timeAgo)
        );
        break;
      case "unanswered":
        result = unpinned.filter((p) => p.replies.length === 0);
        break;
      case "my_posts":
        result = unpinned.filter((p) => p.author === "You");
        break;
      default:
        break;
    }

    return [...pinned, ...result];
  }, [posts, searchQuery, activeTab, selectedCategory]);

  const togglePost = (id: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, expanded: !p.expanded } : p))
    );
  };

  const toggleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
          : p
      )
    );
  };

  const toggleReplyLike = (postId: string, replyId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              replies: p.replies.map((r) =>
                r.id === replyId
                  ? {
                      ...r,
                      liked: !r.liked,
                      likes: r.liked ? r.likes - 1 : r.likes + 1,
                    }
                  : r
              ),
            }
          : p
      )
    );
  };

  const submitReply = (postId: string) => {
    const text = replyInputs[postId]?.trim();
    if (!text) {
      toast.error("Please write a reply before submitting.");
      return;
    }

    const newReply: Reply = {
      id: `r_${Date.now()}`,
      author: "You",
      avatarIdx: 0,
      content: text,
      likes: 0,
      liked: false,
      timeAgo: "just now",
    };

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, replies: [...p.replies, newReply] } : p
      )
    );
    setReplyInputs((prev) => ({ ...prev, [postId]: "" }));
    toast.success("Reply posted!");
  };

  const createPost = () => {
    if (!newPostTitle.trim() || !newPostContent.trim()) {
      toast.error("Title and content are required.");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const tags = newPostTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      if (tags.length === 0) tags.push(newPostCategory);

      const newPost: Post = {
        id: `p_${Date.now()}`,
        title: newPostTitle,
        content: newPostContent,
        author: "You",
        avatarIdx: 0,
        category: newPostCategory,
        tags,
        replies: [],
        likes: 0,
        liked: false,
        pinned: false,
        timeAgo: "just now",
        expanded: false,
      };

      setPosts((prev) => [newPost, ...prev]);
      setNewPostTitle("");
      setNewPostContent("");
      setNewPostCategory("General");
      setNewPostTags("");
      setShowNewPost(false);
      setLoading(false);
      toast.success("Post created successfully!");
    }, 600);
  };

  const postCountByCategory = useMemo(() => {
    const counts: Record<string, number> = { All: posts.length };
    CATEGORIES.forEach((c) => {
      counts[c] = posts.filter((p) => p.category === c).length;
    });
    return counts;
  }, [posts]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-indigo-950/20 p-4 md:p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <MessageSquare className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              Discussion Forum
            </h1>
            <p className="text-sm text-muted-foreground">
              {posts.length} discussions &middot; {posts.reduce((a, p) => a + p.replies.length, 0)} replies
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search discussions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-card/60 border-border/50 backdrop-blur"
            />
          </div>
          <Button
            onClick={() => setShowNewPost(!showNewPost)}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-lg shadow-indigo-500/20"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Post
          </Button>
        </div>
      </motion.div>

      <AnimatePresence>
        {showNewPost && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-indigo-500/30 bg-card/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Plus className="w-5 h-5 text-indigo-400" />
                  Create New Discussion
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Discussion title..."
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  className="bg-background/60 border-border/50"
                />
                <Textarea
                  placeholder="Describe your question or topic in detail..."
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  className="bg-background/60 border-border/50 min-h-[120px] resize-none"
                />
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="flex-1">
                    <label className="text-xs text-muted-foreground mb-1 block">Category</label>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.map((cat) => (
                        <Badge
                          key={cat}
                          variant={newPostCategory === cat ? "default" : "outline"}
                          className={`cursor-pointer transition-all ${
                            newPostCategory === cat
                              ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/50"
                              : "border-border/50 hover:border-indigo-500/30"
                          }`}
                          onClick={() => setNewPostCategory(cat)}
                        >
                          {cat}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex-1">
                    <label className="text-xs text-muted-foreground mb-1 block">
                      Tags (comma separated)
                    </label>
                    <Input
                      placeholder="e.g. Hooks, Performance"
                      value={newPostTags}
                      onChange={(e) => setNewPostTags(e.target.value)}
                      className="bg-background/60 border-border/50"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowNewPost(false)}
                    className="border-border/50"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={createPost}
                    disabled={loading}
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Posting...
                      </span>
                    ) : (
                      "Post Discussion"
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Filter by category:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge
            variant={selectedCategory === null ? "default" : "outline"}
            className={`cursor-pointer transition-all ${
              selectedCategory === null
                ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/50"
                : "border-border/50 hover:border-indigo-500/30"
            }`}
            onClick={() => setSelectedCategory(null)}
          >
            All ({postCountByCategory["All"]})
          </Badge>
          {CATEGORIES.map((cat) => (
            <Badge
              key={cat}
              variant={selectedCategory === cat ? "default" : "outline"}
              className={`cursor-pointer transition-all ${
                selectedCategory === cat
                  ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/50"
                  : "border-border/50 hover:border-indigo-500/30"
              }`}
              onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
            >
              {cat} ({postCountByCategory[cat]})
            </Badge>
          ))}
        </div>
      </motion.div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-card/60 border border-border/50 backdrop-blur w-full md:w-auto">
          <TabsTrigger value="trending" className="gap-1.5 data-[state=active]:bg-indigo-500/20 data-[state=active]:text-indigo-300">
            <TrendingUp className="w-3.5 h-3.5" />
            Trending
          </TabsTrigger>
          <TabsTrigger value="recent" className="gap-1.5 data-[state=active]:bg-indigo-500/20 data-[state=active]:text-indigo-300">
            <Clock className="w-3.5 h-3.5" />
            Recent
          </TabsTrigger>
          <TabsTrigger value="unanswered" className="gap-1.5 data-[state=active]:bg-indigo-500/20 data-[state=active]:text-indigo-300">
            <MessageCircle className="w-3.5 h-3.5" />
            Unanswered
          </TabsTrigger>
          <TabsTrigger value="my_posts" className="gap-1.5 data-[state=active]:bg-indigo-500/20 data-[state=active]:text-indigo-300">
            <Tag className="w-3.5 h-3.5" />
            My Posts
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4 space-y-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-10 h-10 border-3 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
              <p className="text-muted-foreground text-sm">Loading discussions...</p>
            </div>
          ) : filteredPosts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-16 gap-3"
            >
              <MessageSquare className="w-12 h-12 text-muted-foreground/40" />
              <p className="text-muted-foreground text-sm">
                {searchQuery
                  ? "No discussions match your search."
                  : activeTab === "my_posts"
                  ? "You haven't posted any discussions yet."
                  : activeTab === "unanswered"
                  ? "All discussions have at least one reply!"
                  : "No discussions found."}
              </p>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              {filteredPosts.map((post, idx) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: idx * 0.04, duration: 0.3 }}
                  layout
                >
                  <Card
                    className={`transition-all duration-200 ${
                      post.expanded
                        ? "border-indigo-500/40 bg-card/90 shadow-lg shadow-indigo-500/10"
                        : "border-border/50 bg-card/60 hover:border-indigo-500/20 hover:bg-card/80"
                    } ${post.pinned ? "ring-1 ring-amber-500/20" : ""}`}
                  >
                    <CardContent className="p-4 md:p-5">
                      <div
                        className="cursor-pointer space-y-3"
                        onClick={() => togglePost(post.id)}
                      >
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
                                {post.pinned && (
                                  <Pin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                )}
                                <h3 className="font-semibold text-foreground truncate text-sm md:text-base">
                                  {post.title}
                                </h3>
                              </div>
                              <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                <span className="font-medium text-foreground/80">
                                  {post.author}
                                </span>
                                <span>&middot;</span>
                                <Clock className="w-3 h-3" />
                                <span>{post.timeAgo}</span>
                              </div>
                            </div>
                          </div>
                          <ChevronDown
                            className={`w-5 h-5 text-muted-foreground shrink-0 transition-transform duration-200 ${
                              post.expanded ? "rotate-180" : ""
                            }`}
                          />
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge
                            variant="outline"
                            className={`text-[10px] border ${CATEGORY_COLORS[post.category]}`}
                          >
                            {post.category}
                          </Badge>
                          {post.tags.map((tag) => (
                            <Badge
                              key={tag}
                              variant="secondary"
                              className="text-[10px] bg-background/40 text-muted-foreground"
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>

                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <button
                            className={`flex items-center gap-1 transition-colors ${
                              post.liked ? "text-indigo-400" : "hover:text-indigo-400"
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleLike(post.id);
                            }}
                          >
                            <ThumbsUp
                              className={`w-3.5 h-3.5 ${post.liked ? "fill-indigo-400" : ""}`}
                            />
                            {post.likes}
                          </button>
                          <span className="flex items-center gap-1">
                            <MessageCircle className="w-3.5 h-3.5" />
                            {post.replies.length} {post.replies.length === 1 ? "reply" : "replies"}
                          </span>
                          {post.pinned && (
                            <Badge
                              variant="outline"
                              className="text-[10px] border-amber-500/30 text-amber-400 bg-amber-500/10"
                            >
                              <Pin className="w-2.5 h-2.5 mr-1" />
                              Pinned
                            </Badge>
                          )}
                        </div>
                      </div>

                      <AnimatePresence>
                        {post.expanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-4 pt-4 border-t border-border/30 space-y-4">
                              <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">
                                {post.content}
                              </p>

                              {post.replies.length > 0 && (
                                <div className="space-y-3">
                                  <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                    <MessageCircle className="w-4 h-4" />
                                    {post.replies.length}{" "}
                                    {post.replies.length === 1 ? "Reply" : "Replies"}
                                  </h4>
                                  {post.replies.map((reply) => (
                                    <motion.div
                                      key={reply.id}
                                      initial={{ opacity: 0, x: -10 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      className="flex items-start gap-2.5 pl-2 border-l-2 border-indigo-500/20"
                                    >
                                      <Avatar className="w-7 h-7 shrink-0">
                                        <AvatarFallback
                                          className={`bg-gradient-to-br ${AVATAR_COLORS[reply.avatarIdx]} text-white text-[9px] font-bold`}
                                        >
                                          {AVATARS[reply.avatarIdx]}
                                        </AvatarFallback>
                                      </Avatar>
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 text-xs">
                                          <span className="font-medium text-foreground/80">
                                            {reply.author}
                                          </span>
                                          <span className="text-muted-foreground">
                                            {reply.timeAgo}
                                          </span>
                                        </div>
                                        <p className="text-sm text-foreground/75 mt-0.5 leading-relaxed">
                                          {reply.content}
                                        </p>
                                        <button
                                          className={`flex items-center gap-1 text-[11px] mt-1 transition-colors ${
                                            reply.liked
                                              ? "text-indigo-400"
                                              : "text-muted-foreground hover:text-indigo-400"
                                          }`}
                                          onClick={() => toggleReplyLike(post.id, reply.id)}
                                        >
                                          <ThumbsUp
                                            className={`w-3 h-3 ${reply.liked ? "fill-indigo-400" : ""}`}
                                          />
                                          {reply.likes}
                                        </button>
                                      </div>
                                    </motion.div>
                                  ))}
                                </div>
                              )}

                              <div className="flex items-start gap-2.5 pt-2">
                                <Avatar className="w-8 h-8 shrink-0">
                                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-[10px] font-bold">
                                    AK
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 space-y-2">
                                  <Textarea
                                    placeholder="Write a reply..."
                                    value={replyInputs[post.id] || ""}
                                    onChange={(e) =>
                                      setReplyInputs((prev) => ({
                                        ...prev,
                                        [post.id]: e.target.value,
                                      }))
                                    }
                                    className="bg-background/40 border-border/50 min-h-[60px] resize-none text-sm"
                                    onClick={(e) => e.stopPropagation()}
                                  />
                                  <div className="flex justify-end">
                                    <Button
                                      size="sm"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        submitReply(post.id);
                                      }}
                                      className="bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 border border-indigo-500/30"
                                    >
                                      Reply
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
