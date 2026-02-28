import { Worker, Job } from "bullmq";
import { createRedisConnection } from "../config/redis";
import { scraperService } from "../services/scraper.service";
import { socketService } from "../services/socket.service";
import { logger } from "../utils/logger";
import { QueueJobData, ScraperResult } from "../types";
import { config } from "../config";

const connection = createRedisConnection();

async function processScraperJob(
  job: Job<QueueJobData>,
): Promise<ScraperResult> {
  const { jobId, username } = job.data;

  logger.info(`Processing job ${jobId} for username: ${username}`);

  const startTime = new Date();

  try {
    socketService.emitStatus(jobId, "running");

    // Update job progress
    await job.updateProgress(0);

    // Perform the scraping
    const posts = await scraperService.scrapeProfile(job.data);

    const endTime = new Date();

    const result: ScraperResult = {
      jobId,
      username,
      posts,
      totalScraped: posts.length,
      startTime,
      endTime,
      status: "completed",
    };

    await job.updateProgress(100);
    socketService.emitComplete(result);

    logger.info(`Job ${jobId} completed: scraped ${posts.length} posts`);

    return result;
  } catch (error) {
    const endTime = new Date();
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    logger.error(`Job ${jobId} failed:`, error);

    socketService.emitError(jobId, errorMessage);
    socketService.emitStatus(jobId, "failed");

    throw error;
  }
}

// Create worker
export const scraperWorker = new Worker<QueueJobData, ScraperResult>(
  "instagram-scraper",
  processScraperJob,
  {
    connection,
    concurrency: config.scraper.maxConcurrentJobs,
    limiter: {
      max: 5,
      duration: 60000, // 5 jobs per minute
    },
  },
);

scraperWorker.on("completed", (job: Job) => {
  logger.info(`Job ${job.id} completed successfully`);
});

scraperWorker.on("failed", (job: Job | undefined, error: Error) => {
  logger.error(`Job ${job?.id} failed:`, error);
});

scraperWorker.on("error", (error: Error) => {
  logger.error("Worker error:", error);
});

// Initialize the scraper service when worker starts
scraperService.initialize().catch((error) => {
  logger.error("Failed to initialize scraper service:", error);
  process.exit(1);
});

// Graceful shutdown
process.on("SIGTERM", async () => {
  logger.info("SIGTERM received, closing worker...");
  await scraperWorker.close();
  await scraperService.close();
  process.exit(0);
});

process.on("SIGINT", async () => {
  logger.info("SIGINT received, closing worker...");
  await scraperWorker.close();
  await scraperService.close();
  process.exit(0);
});

logger.info("Scraper worker started");
