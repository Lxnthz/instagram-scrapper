import { Queue, QueueOptions } from "bullmq";
import { createRedisConnection } from "../config/redis";
import { QueueJobData } from "../types";
import { logger } from "../utils/logger";

const connection = createRedisConnection();

const queueOptions: QueueOptions = {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
    removeOnComplete: {
      count: 100,
      age: 24 * 3600, // 24 hours
    },
    removeOnFail: {
      count: 50,
      age: 7 * 24 * 3600, // 7 days
    },
  },
};

export const scraperQueue = new Queue<QueueJobData>(
  "instagram-scraper",
  queueOptions,
);

scraperQueue.on("error", (error) => {
  logger.error("Queue error:", error);
});

logger.info("Scraper queue initialized");
