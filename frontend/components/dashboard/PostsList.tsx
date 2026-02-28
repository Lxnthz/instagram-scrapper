"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { useScraperStore } from "@/store/scraperStore";
import { formatNumber, formatTimestamp, downloadJSON } from "@/lib/utils";
import type { Post } from "@/types/scraper";

interface PostItemProps {
  post: Post;
}

function PostItem({ post }: PostItemProps) {
  const mediaTypeIcons: Record<string, string> = {
    image: "🖼️",
    video: "🎥",
    carousel: "📸",
  };

  return (
    <div className="border-b border-gray-200 dark:border-gray-700 last:border-0 py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">{mediaTypeIcons[post.mediaType]}</span>
            <Badge variant="default">{post.mediaType}</Badge>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {formatTimestamp(post.timestamp)}
            </span>
          </div>
          <p className="text-sm text-gray-900 dark:text-gray-100 line-clamp-2 mb-2">
            {post.caption || "No caption"}
          </p>
          <a
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline truncate block">
            {post.url}
          </a>
        </div>
        <div className="flex flex-col gap-1 text-right">
          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            ❤️ {formatNumber(post.likes)}
          </span>
          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            💬 {formatNumber(post.comments)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function PostsList() {
  const posts = useScraperStore((state) => state.posts);

  const handleExport = () => {
    downloadJSON(posts, `instagram-posts-${Date.now()}.json`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Scraped Posts ({posts.length})</CardTitle>
        {posts.length > 0 && (
          <Button onClick={handleExport} variant="secondary" size="sm">
            Export JSON
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {posts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">
              No posts scraped yet. Start scraping to see results here.
            </p>
          </div>
        ) : (
          <div className="max-h-96 overflow-y-auto">
            {posts.map((post) => (
              <PostItem key={post.id} post={post} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
