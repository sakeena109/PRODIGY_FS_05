import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import cors from "cors";
import bodyParser from "body-parser";

// Types
interface User {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
}

interface Comment {
  id: string;
  postId: string;
  userId: string;
  username: string;
  text: string;
  createdAt: string;
}

interface Post {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  avatar: string;
  content: string;
  image?: string;
  likes: string[]; // Array of userIds
  comments: Comment[];
  createdAt: string;
  tags: string[];
}

// In-memory data (Initial state)
let users: User[] = [
  {
    id: "1",
    username: "johndoe",
    displayName: "John Doe",
    avatar: "https://picsum.photos/seed/john/200",
    bio: "Exploring the digital world one pixel at a time."
  },
  {
    id: "2",
    username: "janedoe",
    displayName: "Jane Doe",
    avatar: "https://picsum.photos/seed/jane/200",
    bio: "Creative soul. Nature lover. Tech enthusiast."
  }
];

let posts: Post[] = [
  {
    id: "p1",
    userId: "1",
    username: "johndoe",
    displayName: "John Doe",
    avatar: "https://picsum.photos/seed/john/200",
    content: "Just launched my new project! Check out this view from the office today. #worklife #coding",
    image: "https://picsum.photos/seed/office/800/600",
    likes: ["2"],
    comments: [
      {
        id: "c1",
        postId: "p1",
        userId: "2",
        username: "janedoe",
        text: "Looks amazing! Congrats on the launch.",
        createdAt: new Date().toISOString()
      }
    ],
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    tags: ["worklife", "coding"]
  },
  {
    id: "p2",
    userId: "2",
    username: "janedoe",
    displayName: "Jane Doe",
    avatar: "https://picsum.photos/seed/jane/200",
    content: "Golden hour in the city is something else. ✨",
    image: "https://picsum.photos/seed/city/800/600",
    likes: ["1"],
    comments: [],
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    tags: ["city", "vibes"]
  }
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(bodyParser.json());

  // API Routes
  app.get("/api/posts", (req, res) => {
    res.json(posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  });

  app.post("/api/posts", (req, res) => {
    const { userId, content, image, tags } = req.body;
    const user = users.find(u => u.id === userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const newPost: Post = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      avatar: user.avatar,
      content,
      image,
      likes: [],
      comments: [],
      createdAt: new Date().toISOString(),
      tags: tags || []
    };

    posts.push(newPost);
    res.status(201).json(newPost);
  });

  app.post("/api/posts/:id/like", (req, res) => {
    const { id } = req.params;
    const { userId } = req.body;
    const post = posts.find(p => p.id === id);
    if (!post) return res.status(404).json({ error: "Post not found" });

    const likeIndex = post.likes.indexOf(userId);
    if (likeIndex === -1) {
      post.likes.push(userId);
    } else {
      post.likes.splice(likeIndex, 1);
    }
    res.json(post);
  });

  app.post("/api/posts/:id/comment", (req, res) => {
    const { id } = req.params;
    const { userId, text } = req.body;
    const post = posts.find(p => p.id === id);
    const user = users.find(u => u.id === userId);
    if (!post || !user) return res.status(404).json({ error: "Not found" });

    const newComment: Comment = {
      id: Math.random().toString(36).substr(2, 9),
      postId: id,
      userId,
      username: user.username,
      text,
      createdAt: new Date().toISOString()
    };

    post.comments.push(newComment);
    res.status(201).json(newComment);
  });

  app.get("/api/users/:id", (req, res) => {
    const user = users.find(u => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  });

  app.get("/api/trending", (req, res) => {
    const allTags = posts.flatMap(p => p.tags);
    const tagCounts = allTags.reduce((acc, tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const trending = Object.entries(tagCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([tag, count]) => ({ tag, count }));
      
    res.json(trending);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
