"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { useScraperStore } from "@/store/scraperStore";
import { apiClient } from "@/lib/api";

export default function DashboardHeader() {
  const [username, setUsername] = useState("");
  const [maxPosts, setMaxPosts] = useState(50);
  const [currentJobId, setCurrentJobId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { status, startScraper, stopScraper, resetScraper, setError } =
    useScraperStore();

  const handleStart = async () => {
    if (!username.trim()) {
      alert("Please enter an Instagram username");
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiClient.startScraper({
        username: username.trim(),
        maxPosts,
      });

      if (response.success) {
        setCurrentJobId(response.jobId);
        startScraper();
        console.log("Scraper started with job ID:", response.jobId);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to start scraper";
      setError(errorMessage);
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStop = async () => {
    stopScraper();

    // Optionally delete the job from backend
    if (currentJobId) {
      try {
        await apiClient.deleteJob(currentJobId);
        console.log("Job deleted:", currentJobId);
      } catch (error) {
        console.error("Failed to delete job:", error);
      }
    }
  };

  const handleReset = () => {
    resetScraper();
    setUsername("");
    setMaxPosts(50);
    setCurrentJobId(null);
  };

  const isRunning = status === "running";
  const isIdle = status === "idle";
  const isDisabled = isLoading || !isIdle;

  return (
    <div className="mb-8">
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Instagram Scraper Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Monitor and control your Instagram scraping tasks in real-time
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label
              htmlFor="username"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Instagram Username
            </label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g., instagram"
              disabled={!isIdle}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
          <div>
            <label
              htmlFor="maxPosts"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Max Posts to Scrape
            </label>
            <input
              type="number"
              id="maxPosts"
              value={maxPosts}
              onChange={(e) => setMaxPosts(parseInt(e.target.value) || 0)}
              min="1"
              max="1000"
              disabled={!isIdle}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        <div className="flex gap-3">
          {isIdle && (
            <Button
              onClick={handleStart}
              variant="primary"
              disabled={isLoading}>
              {isLoading ? "Starting..." : "Start Scraping"}
            </Button>
          )}
          {isRunning && (
            <Button onClick={handleStop} variant="danger">
              Stop Scraping
            </Button>
          )}
          {!isIdle && !isRunning && (
            <Button onClick={handleReset} variant="secondary">
              Reset
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
