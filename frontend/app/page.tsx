"use client";

import { useSocket } from "@/hooks/useSocket";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import ScraperStatus from "@/components/dashboard/ScraperStatus";
import ProgressBar from "@/components/dashboard/ProgressBar";
import StatisticsCard from "@/components/dashboard/StatisticsCard";
import PostsList from "@/components/dashboard/PostsList";

export default function Home() {
  // Initialize WebSocket connection
  useSocket();

  return (
    <div className="min-h-screen">
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <DashboardHeader />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <ScraperStatus />
          <ProgressBar />
          <StatisticsCard />
        </div>

        <PostsList />
      </main>
    </div>
  );
}
