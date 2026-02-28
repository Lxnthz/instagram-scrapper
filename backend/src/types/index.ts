export type ScraperStatus =
  | "idle"
  | "queued"
  | "running"
  | "paused"
  | "completed"
  | "failed";

export interface ScraperJob {
  id: string;
  username: string;
  maxPosts: number;
  includeComments?: boolean;
  includeMedia?: boolean;
  createdAt: Date;
}

export interface InstagramPost {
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
  jobId: string;
  current: number;
  total: number;
  percentage: number;
  currentPost?: string;
  status: ScraperStatus;
}

export interface ScraperResult {
  jobId: string;
  username: string;
  posts: InstagramPost[];
  totalScraped: number;
  startTime: Date;
  endTime: Date;
  status: ScraperStatus;
  error?: string;
}

export interface WebSocketEvents {
  // Server to Client
  status: (data: { jobId: string; status: ScraperStatus }) => void;
  progress: (data: ScraperProgress) => void;
  post: (post: InstagramPost) => void;
  error: (data: { jobId: string; message: string }) => void;
  complete: (data: ScraperResult) => void;

  // Client to Server
  subscribe: (jobId: string) => void;
  unsubscribe: (jobId: string) => void;
}

export interface QueueJobData {
  jobId: string;
  username: string;
  maxPosts: number;
  includeComments: boolean;
  includeMedia: boolean;
}

export interface Config {
  port: number;
  nodeEnv: string;
  redis: {
    host: string;
    port: number;
    password?: string;
  };
  instagram: {
    username?: string;
    password?: string;
  };
  scraper: {
    maxConcurrentJobs: number;
    timeout: number;
    headless: boolean;
  };
  cors: {
    origin: string;
  };
  bullBoard: {
    path: string;
  };
}
