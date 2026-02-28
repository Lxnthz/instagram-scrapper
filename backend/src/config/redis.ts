import Redis from "ioredis";
import { config } from "../config";
import { logger } from "../utils/logger";

const redisConfig = {
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
  maxRetriesPerRequest: null,
  retryStrategy: (times: number) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
};

export const redisConnection = new Redis(redisConfig);

redisConnection.on("connect", () => {
  logger.info("Redis connected successfully");
});

redisConnection.on("error", (error) => {
  logger.error("Redis connection error:", error);
});

redisConnection.on("close", () => {
  logger.warn("Redis connection closed");
});

export const createRedisConnection = () => new Redis(redisConfig);
