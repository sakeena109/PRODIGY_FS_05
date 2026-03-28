import React, { useState, useEffect, useRef } from "react";
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  Plus, 
  Search, 
  TrendingUp, 
  User as UserIcon, 
  Home, 
  Bell, 
  MoreHorizontal,
  Image as ImageIcon,
  Hash,
  Send
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { formatDistanceToNow } from "date-fns";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Post, User, TrendingTag } from "./types";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Mock current user for demo purposes
const CURRENT_USER_ID = "1";

export default function App() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [trending, setTrending] = useState<TrendingTag[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newPostContent, setNewPostContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [postsRes, userRes, trendingRes] = await Promise.all([
        fetch("/api/posts"),
        fetch(`/api/users/${CURRENT_USER_ID}`),
        fetch("/api/trending")
      ]);
      
      const postsData = await postsRes.json();
      const userData = await userRes.json();
      const trendingData = await trendingRes.json();
      
      setPosts(postsData);
      setCurrentUser(userData);
      setTrending(trendingData);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLike = async (postId: string) => {
    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: CURRENT_USER_ID })
      });
      const updatedPost = await res.json();
      setPosts(posts.map(p => p.id === postId ? updatedPost : p));
    } catch (error) {
      console.error("Error liking post:", error);
    }
  };

  const handleCreatePost = async () => {
    if (!newPostContent.trim()) return;
    
    // Extract tags
    const tags = newPostContent.match(/#\w+/g)?.map(t => t.slice(1)) || [];
    
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: CURRENT_USER_ID,
          content: newPostContent,
          tags
        })
      });
      const newPost = await res.json();
      setPosts([newPost, ...posts]);
      setNewPostContent("");
      setIsCreating(false);
      fetchData(); // Refresh trending
    } catch (error) {
      console.error("Error creating post:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-neutral-50">
        <motion.div 
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="text-2xl font-bold text-blue-600"
        >
          SocialPulse
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 glass border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent font-display">
              SocialPulse
            </h1>
            <div className="hidden md:flex items-center bg-neutral-100 rounded-full px-4 py-2 w-64">
              <Search className="w-4 h-4 text-neutral-400" />
              <input 
                type="text" 
                placeholder="Search Pulse..." 
                className="bg-transparent border-none focus:ring-0 text-sm ml-2 w-full"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <button className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
              <Home className="w-6 h-6 text-neutral-600" />
            </button>
            <button className="p-2 hover:bg-neutral-100 rounded-full transition-colors relative">
              <Bell className="w-6 h-6 text-neutral-600" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <button 
              onClick={() => setIsCreating(true)}
              className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
            >
              <Plus className="w-6 h-6" />
            </button>
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-blue-100">
              <img src={currentUser?.avatar} alt="Profile" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Sidebar - Profile Summary */}
        <aside className="hidden lg:block lg:col-span-3 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-100">
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-blue-50 mb-4">
                <img src={currentUser?.avatar} alt="Avatar" className="w-full h-full object-cover" />
              </div>
              <h2 className="font-bold text-lg">{currentUser?.displayName}</h2>
              <p className="text-neutral-500 text-sm">@{currentUser?.username}</p>
              <p className="mt-4 text-sm text-neutral-600 leading-relaxed">
                {currentUser?.bio}
              </p>
            </div>
            <div className="mt-6 pt-6 border-t border-neutral-100 grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="font-bold">1.2k</p>
                <p className="text-xs text-neutral-500 uppercase tracking-wider">Followers</p>
              </div>
              <div>
                <p className="font-bold">842</p>
                <p className="text-xs text-neutral-500 uppercase tracking-wider">Following</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Feed */}
        <section className="lg:col-span-6 space-y-6">
          {/* Create Post Card */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-neutral-100">
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full overflow-hidden shrink-0">
                <img src={currentUser?.avatar} alt="Avatar" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <textarea 
                  placeholder="What's happening?"
                  className="w-full border-none focus:ring-0 text-lg resize-none min-h-[100px]"
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                />
                <div className="flex items-center justify-between pt-4 border-t border-neutral-50">
                  <div className="flex gap-4">
                    <button className="text-blue-600 p-2 hover:bg-blue-50 rounded-full transition-colors">
                      <ImageIcon className="w-5 h-5" />
                    </button>
                    <button className="text-blue-600 p-2 hover:bg-blue-50 rounded-full transition-colors">
                      <Hash className="w-5 h-5" />
                    </button>
                  </div>
                  <button 
                    onClick={handleCreatePost}
                    disabled={!newPostContent.trim()}
                    className="bg-blue-600 text-white px-6 py-2 rounded-full font-bold hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    Post
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Posts List */}
          <AnimatePresence mode="popLayout">
            {posts.map((post) => (
              <motion.article 
                key={post.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden"
              >
                <div className="p-4 flex items-start justify-between">
                  <div className="flex gap-3">
                    <div className="w-11 h-11 rounded-full overflow-hidden">
                      <img src={post.avatar} alt={post.username} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1">
                        <span className="font-bold hover:underline cursor-pointer">{post.displayName}</span>
                        <span className="text-neutral-500 text-sm">@{post.username}</span>
                        <span className="text-neutral-300 text-xs">•</span>
                        <span className="text-neutral-500 text-xs">{formatDistanceToNow(new Date(post.createdAt))} ago</span>
                      </div>
                      <p className="mt-2 text-neutral-800 leading-relaxed whitespace-pre-wrap">
                        {post.content}
                      </p>
                    </div>
                  </div>
                  <button className="text-neutral-400 hover:bg-neutral-100 p-1 rounded-full">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>

                {post.image && (
                  <div className="px-4 pb-2">
                    <div className="rounded-xl overflow-hidden border border-neutral-100">
                      <img 
                        src={post.image} 
                        alt="Post content" 
                        className="w-full h-auto object-cover max-h-[500px]"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>
                )}

                <div className="px-4 py-3 flex items-center gap-6 border-t border-neutral-50">
                  <button 
                    onClick={() => handleLike(post.id)}
                    className={cn(
                      "flex items-center gap-2 transition-colors group",
                      post.likes.includes(CURRENT_USER_ID) ? "text-red-500" : "text-neutral-500 hover:text-red-500"
                    )}
                  >
                    <div className="p-2 rounded-full group-hover:bg-red-50">
                      <Heart className={cn("w-5 h-5", post.likes.includes(CURRENT_USER_ID) && "fill-current")} />
                    </div>
                    <span className="text-sm font-medium">{post.likes.length}</span>
                  </button>
                  <button className="flex items-center gap-2 text-neutral-500 hover:text-blue-500 transition-colors group">
                    <div className="p-2 rounded-full group-hover:bg-blue-50">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-medium">{post.comments.length}</span>
                  </button>
                  <button className="flex items-center gap-2 text-neutral-500 hover:text-green-500 transition-colors group ml-auto">
                    <div className="p-2 rounded-full group-hover:bg-green-50">
                      <Share2 className="w-5 h-5" />
                    </div>
                  </button>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </section>

        {/* Right Sidebar - Trending & Suggestions */}
        <aside className="hidden lg:block lg:col-span-3 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-100">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-lg">Trending Now</h3>
            </div>
            <div className="space-y-4">
              {trending.map((item) => (
                <div key={item.tag} className="group cursor-pointer">
                  <p className="text-xs text-neutral-500 uppercase tracking-wider">Trending</p>
                  <p className="font-bold group-hover:text-blue-600 transition-colors">#{item.tag}</p>
                  <p className="text-xs text-neutral-400">{item.count} posts</p>
                </div>
              ))}
            </div>
            <button className="w-full mt-6 text-blue-600 text-sm font-bold hover:underline">
              Show more
            </button>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-100">
            <h3 className="font-bold text-lg mb-6">Who to follow</h3>
            <div className="space-y-4">
              {[
                { name: "Sarah Wilson", handle: "sarahw", avatar: "https://picsum.photos/seed/sarah/100" },
                { name: "Alex Chen", handle: "alexc", avatar: "https://picsum.photos/seed/alex/100" }
              ].map((user) => (
                <div key={user.handle} className="flex items-center justify-between">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden">
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="font-bold text-sm leading-none">{user.name}</p>
                      <p className="text-xs text-neutral-500">@{user.handle}</p>
                    </div>
                  </div>
                  <button className="bg-neutral-900 text-white text-xs font-bold px-4 py-2 rounded-full hover:bg-neutral-800 transition-colors">
                    Follow
                  </button>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </main>

      {/* Mobile Create Button */}
      <button 
        onClick={() => setIsCreating(true)}
        className="lg:hidden fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-2xl z-40"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Modal for Creating Post */}
      <AnimatePresence>
        {isCreating && (
          <div className="fixed inset-0 z-[60] flex items-start justify-center pt-20 px-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreating(false)}
              className="absolute inset-0 bg-neutral-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-xl rounded-2xl shadow-2xl relative overflow-hidden"
            >
              <div className="p-4 border-b border-neutral-100 flex items-center justify-between">
                <button 
                  onClick={() => setIsCreating(false)}
                  className="text-neutral-500 hover:bg-neutral-100 p-2 rounded-full"
                >
                  <Plus className="w-5 h-5 rotate-45" />
                </button>
                <button 
                  onClick={handleCreatePost}
                  disabled={!newPostContent.trim()}
                  className="bg-blue-600 text-white px-6 py-2 rounded-full font-bold hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  Post
                </button>
              </div>
              <div className="p-6 flex gap-4">
                <div className="w-12 h-12 rounded-full overflow-hidden shrink-0">
                  <img src={currentUser?.avatar} alt="Avatar" className="w-full h-full object-cover" />
                </div>
                <textarea 
                  autoFocus
                  placeholder="What's on your mind?"
                  className="w-full border-none focus:ring-0 text-xl resize-none min-h-[200px]"
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                />
              </div>
              <div className="p-4 bg-neutral-50 flex gap-4">
                <button className="text-blue-600 p-2 hover:bg-blue-100 rounded-full transition-colors">
                  <ImageIcon className="w-6 h-6" />
                </button>
                <button className="text-blue-600 p-2 hover:bg-blue-100 rounded-full transition-colors">
                  <Hash className="w-6 h-6" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
