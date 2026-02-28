import dotenv from "dotenv";
import { Config } from "../types";

dotenv.config();

export const config: Config = {
  port: parseInt(process.env.PORT || "3001", 10),
  nodeEnv: process.env.NODE_ENV || "development",

  redis: {
    host: process.env.REDIS_HOST || "localhost",
    port: parseInt(process.env.REDIS_PORT || "6379", 10),
    password: process.env.REDIS_PASSWORD,
  },

  instagram: {
    username: process.env.INSTAGRAM_USERNAME,
    password: process.env.INSTAGRAM_PASSWORD,
  },

  scraper: {
    maxConcurrentJobs: parseInt(process.env.MAX_CONCURRENT_JOBS || "2", 10),
    timeout: parseInt(process.env.SCRAPER_TIMEOUT || "300000", 10),
    headless: process.env.PLAYWRIGHT_HEADLESS !== "false",
  },

  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
  },

  bullBoard: {
    path: process.env.BULL_BOARD_PATH || "/admin/queues",
  },
};
