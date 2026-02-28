"use client";

import { useEffect, useCallback } from "react";
import { connectSocket, disconnectSocket } from "@/lib/socket";
import { useScraperStore } from "@/store/scraperStore";
import type { Post, ScraperStatus } from "@/types/scraper";

export function useSocket() {
  const { setStatus, setProgress, addPost, setError } = useScraperStore();

  const handleConnect = useCallback(() => {
    console.log("Socket connected");
  }, []);

  const handleDisconnect = useCallback(() => {
    console.log("Socket disconnected");
  }, []);

  const handleStatus = useCallback(
    (data: { status: string }) => {
      setStatus(data.status as ScraperStatus);
    },
    [setStatus],
  );

  const handleProgress = useCallback(
    (data: { current: number; total: number; currentPost?: string }) => {
      setProgress({
        current: data.current,
        total: data.total,
        currentPost: data.currentPost,
      });
    },
    [setProgress],
  );

  const handlePost = useCallback(
    (post: Post) => {
      addPost(post);
    },
    [addPost],
  );

  const handleError = useCallback(
    (data: { message: string }) => {
      setError(data.message);
    },
    [setError],
  );

  const handleComplete = useCallback(
    (data: { posts: Post[] }) => {
      setStatus("completed");
      console.log("Scraping completed:", data);
    },
    [setStatus],
  );

  useEffect(() => {
    const socket = connectSocket();

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("status", handleStatus);
    socket.on("progress", handleProgress);
    socket.on("post", handlePost);
    socket.on("error", handleError);
    socket.on("complete", handleComplete);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("status", handleStatus);
      socket.off("progress", handleProgress);
      socket.off("post", handlePost);
      socket.off("error", handleError);
      socket.off("complete", handleComplete);
      disconnectSocket();
    };
  }, [
    handleConnect,
    handleDisconnect,
    handleStatus,
    handleProgress,
    handlePost,
    handleError,
    handleComplete,
  ]);
}
