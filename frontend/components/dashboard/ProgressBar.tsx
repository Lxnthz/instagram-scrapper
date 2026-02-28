"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { useScraperStore } from "@/store/scraperStore";

export default function ProgressBar() {
  const { progress } = useScraperStore();
  const { current, total, percentage } = progress;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Progress</CardTitle>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {current} / {total} posts
        </span>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {percentage}%
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden">
            <div
              className="bg-blue-600 h-full rounded-full transition-all duration-300 ease-out"
              style={{ width: `${percentage}%` }}
            />
          </div>
          {total > 0 && (
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
              {total - current} posts remaining
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
