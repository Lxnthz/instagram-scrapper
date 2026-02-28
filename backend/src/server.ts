import express, { Application, Request, Response, NextFunction } from "express";
import http from "http";
import cors from "cors";
import { createBullBoard } from "@bull-board/api";
import { BullMQAdapter } from "@bull-board/api/bullMQAdapter";
import { ExpressAdapter } from "@bull-board/express";
import { config } from "./config";
import { logger } from "./utils/logger";
import { socketService } from "./services/socket.service";
import { scraperQueue } from "./queues/scraper.queue";
import apiRoutes from "./api/routes";

// Create Express app
const app: Application = express();
const server = http.createServer(app);

// Middleware
app.use(
  cors({
    origin: config.cors.origin,
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Initialize Socket.io
socketService.initialize(server);

// Bull Board (Queue Dashboard)
const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath(config.bullBoard.path);

createBullBoard({
  queues: [new BullMQAdapter(scraperQueue)],
  serverAdapter,
});

app.use(config.bullBoard.path, serverAdapter.getRouter());

// API Routes
app.use("/api", apiRoutes);

// Root endpoint
app.get("/", (req: Request, res: Response) => {
  res.json({
    message: "Instagram Scraper API",
    version: "1.0.0",
    endpoints: {
      health: "/api/health",
      scrape: "POST /api/scrape",
      jobs: "/api/jobs",
      queueDashboard: config.bullBoard.path,
    },
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Endpoint not found",
  });
});

// Error handler
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error("Unhandled error:", error);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: config.nodeEnv === "development" ? error.message : undefined,
  });
});

// Start server
server.listen(config.port, () => {
  logger.info(`Server running on port ${config.port}`);
  logger.info(`Environment: ${config.nodeEnv}`);
  logger.info(
    `Queue dashboard: http://localhost:${config.port}${config.bullBoard.path}`,
  );
  logger.info(`WebSocket server initialized`);
});

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  logger.info(`${signal} received, closing server...`);

  server.close(async () => {
    logger.info("HTTP server closed");

    try {
      await scraperQueue.close();
      logger.info("Queue closed");
      process.exit(0);
    } catch (error) {
      logger.error("Error during shutdown:", error);
      process.exit(1);
    }
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    logger.error("Forced shutdown after timeout");
    process.exit(1);
  }, 10000);
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

// Unhandled errors
process.on("unhandledRejection", (reason, promise) => {
  logger.error("Unhandled Rejection at:", promise, "reason:", reason);
});

process.on("uncaughtException", (error) => {
  logger.error("Uncaught Exception:", error);
  process.exit(1);
});
