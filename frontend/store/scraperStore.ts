import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type {
  ScraperState,
  ScraperStatus,
  ScraperProgress,
  Post,
  Statistics,
} from "@/types/scraper";

interface ScraperStore extends ScraperState {
  // Actions
  setStatus: (status: ScraperStatus) => void;
  setProgress: (progress: Partial<ScraperProgress>) => void;
  addPost: (post: Post) => void;
  setPosts: (posts: Post[]) => void;
  setError: (error: string | undefined) => void;
  startScraper: () => void;
  stopScraper: () => void;
  resetScraper: () => void;

  // Computed
  getStatistics: () => Statistics;
}

const initialState: ScraperState = {
  status: "idle",
  progress: {
    current: 0,
    total: 0,
    percentage: 0,
  },
  posts: [],
  error: undefined,
  startTime: undefined,
  endTime: undefined,
};

export const useScraperStore = create<ScraperStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      setStatus: (status) => set({ status }, false, "setStatus"),

      setProgress: (progress) =>
        set(
          (state) => ({
            progress: {
              ...state.progress,
              ...progress,
              percentage: progress.total
                ? Math.round(
                    ((progress.current ?? state.progress.current) /
                      progress.total) *
                      100,
                  )
                : state.progress.percentage,
            },
          }),
          false,
          "setProgress",
        ),

      addPost: (post) =>
        set(
          (state) => ({
            posts: [post, ...state.posts],
          }),
          false,
          "addPost",
        ),

      setPosts: (posts) => set({ posts }, false, "setPosts"),

      setError: (error) =>
        set(
          { error, status: error ? "error" : get().status },
          false,
          "setError",
        ),

      startScraper: () =>
        set(
          {
            status: "running",
            startTime: new Date(),
            endTime: undefined,
            error: undefined,
            posts: [],
            progress: { current: 0, total: 0, percentage: 0 },
          },
          false,
          "startScraper",
        ),

      stopScraper: () =>
        set(
          {
            status: "paused",
            endTime: new Date(),
          },
          false,
          "stopScraper",
        ),

      resetScraper: () =>
        set(
          {
            ...initialState,
          },
          false,
          "resetScraper",
        ),

      getStatistics: () => {
        const { posts } = get();

        if (posts.length === 0) {
          return {
            totalPosts: 0,
            totalLikes: 0,
            totalComments: 0,
            averageLikes: 0,
            averageComments: 0,
            mediaTypes: { image: 0, video: 0, carousel: 0 },
          };
        }

        const totalLikes = posts.reduce((sum, post) => sum + post.likes, 0);
        const totalComments = posts.reduce(
          (sum, post) => sum + post.comments,
          0,
        );

        const mediaTypes = posts.reduce(
          (acc, post) => {
            acc[post.mediaType]++;
            return acc;
          },
          { image: 0, video: 0, carousel: 0 },
        );

        return {
          totalPosts: posts.length,
          totalLikes,
          totalComments,
          averageLikes: Math.round(totalLikes / posts.length),
          averageComments: Math.round(totalComments / posts.length),
          mediaTypes,
        };
      },
    }),
    { name: "ScraperStore" },
  ),
);
