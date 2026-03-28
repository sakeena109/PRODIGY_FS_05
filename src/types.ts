export interface User {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  username: string;
  text: string;
  createdAt: string;
}

export interface Post {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  avatar: string;
  content: string;
  image?: string;
  likes: string[];
  comments: Comment[];
  createdAt: string;
  tags: string[];
}

export interface TrendingTag {
  tag: string;
  count: number;
}
