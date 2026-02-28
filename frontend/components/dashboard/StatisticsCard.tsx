"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { useScraperStore } from "@/store/scraperStore";
import { formatNumber } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: string;
}

function StatCard({ title, value, subtitle }: StatCardProps) {
  return (
    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{title}</p>
      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
        {value}
      </p>
      {subtitle && (
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export default function StatisticsCard() {
  const getStatistics = useScraperStore((state) => state.getStatistics);
  const stats = getStatistics();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Statistics</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            title="Total Posts"
            value={formatNumber(stats.totalPosts)}
          />
          <StatCard
            title="Total Likes"
            value={formatNumber(stats.totalLikes)}
          />
          <StatCard
            title="Total Comments"
            value={formatNumber(stats.totalComments)}
          />
          <StatCard
            title="Avg. Likes"
            value={formatNumber(stats.averageLikes)}
            subtitle="per post"
          />
          <StatCard
            title="Avg. Comments"
            value={formatNumber(stats.averageComments)}
            subtitle="per post"
          />
          <StatCard
            title="Media Types"
            value={`${stats.mediaTypes.image}/${stats.mediaTypes.video}/${stats.mediaTypes.carousel}`}
            subtitle="image/video/carousel"
          />
        </div>
      </CardContent>
    </Card>
  );
}
