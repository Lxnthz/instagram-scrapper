"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { useScraperStore } from "@/store/scraperStore";
import { formatDuration } from "@/lib/utils";

const statusVariants: Record<
  string,
  "default" | "success" | "warning" | "error" | "info"
> = {
  idle: "default",
  running: "info",
  paused: "warning",
  completed: "success",
  error: "error",
};

export default function ScraperStatus() {
  const { status, progress, error, startTime, endTime } = useScraperStore();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Scraper Status</CardTitle>
        <Badge variant={statusVariants[status]}>{status.toUpperCase()}</Badge>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {progress.currentPost && (
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Current Post
              </p>
              <p className="text-sm font-mono text-gray-900 dark:text-gray-100 truncate">
                {progress.currentPost}
              </p>
            </div>
          )}

          {startTime && (
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Duration
              </p>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {formatDuration(startTime, endTime)}
              </p>
            </div>
          )}

          {error && (
            <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm font-medium text-red-800 dark:text-red-200">
                Error:
              </p>
              <p className="text-sm text-red-600 dark:text-red-300 mt-1">
                {error}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
