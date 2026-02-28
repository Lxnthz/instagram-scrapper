export type ScraperStatus =
  | "idle"
  | "running"
  | "paused"
  | "completed"
  | "error";

export interface Post {
  id: string;
  url: string;
  caption: string;
  likes: number;
  comments: number;
  timestamp: Date;
  mediaType: "image" | "video" | "carousel";
  mediaUrls: string[];
}

export interface ScraperProgress {
  current: number;
  total: number;
  percentage: number;
  currentPost?: string;
}

export interface ScraperState {
  status: ScraperStatus;
  progress: ScraperProgress;
  posts: Post[];
  error?: string;
  startTime?: Date;
  endTime?: Date;
}

export interface ScraperConfig {
  username: string;
  maxPosts: number;
  includeComments: boolean;
  includeMedia: boolean;
}

export interface WebSocketMessage {
  type: "status" | "progress" | "post" | "error" | "complete";
  payload: unknown;
}

export interface Statistics {
  totalPosts: number;
  totalLikes: number;
  totalComments: number;
  averageLikes: number;
  averageComments: number;
  mediaTypes: {
    image: number;
    video: number;
    carousel: number;
  };
}
