import { Server as SocketIOServer, Socket } from "socket.io";
import { Server as HTTPServer } from "http";
import { config } from "../config";
import { logger } from "../utils/logger";
import {
  InstagramPost,
  ScraperProgress,
  ScraperResult,
  ScraperStatus,
} from "../types";

class SocketService {
  private io: SocketIOServer | null = null;
  private connectedClients: Map<string, Socket> = new Map();

  initialize(server: HTTPServer): void {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: config.cors.origin,
        methods: ["GET", "POST"],
        credentials: true,
      },
    });

    this.io.on("connection", (socket: Socket) => {
      logger.info(`Client connected: ${socket.id}`);
      this.connectedClients.set(socket.id, socket);

      socket.on("subscribe", (jobId: string) => {
        socket.join(`job:${jobId}`);
        logger.info(`Client ${socket.id} subscribed to job ${jobId}`);
      });

      socket.on("unsubscribe", (jobId: string) => {
        socket.leave(`job:${jobId}`);
        logger.info(`Client ${socket.id} unsubscribed from job ${jobId}`);
      });

      socket.on("disconnect", () => {
        logger.info(`Client disconnected: ${socket.id}`);
        this.connectedClients.delete(socket.id);
      });
    });

    logger.info("Socket.io initialized");
  }

  emitStatus(jobId: string, status: ScraperStatus): void {
    if (!this.io) return;
    this.io.to(`job:${jobId}`).emit("status", { jobId, status });
    logger.debug(`Emitted status for job ${jobId}: ${status}`);
  }

  emitProgress(progress: ScraperProgress): void {
    if (!this.io) return;
    this.io.to(`job:${progress.jobId}`).emit("progress", progress);
    logger.debug(
      `Emitted progress for job ${progress.jobId}: ${progress.percentage}%`,
    );
  }

  emitPost(jobId: string, post: InstagramPost): void {
    if (!this.io) return;
    this.io.to(`job:${jobId}`).emit("post", post);
    logger.debug(`Emitted post for job ${jobId}: ${post.id}`);
  }

  emitError(jobId: string, message: string): void {
    if (!this.io) return;
    this.io.to(`job:${jobId}`).emit("error", { jobId, message });
    logger.error(`Emitted error for job ${jobId}: ${message}`);
  }

  emitComplete(result: ScraperResult): void {
    if (!this.io) return;
    this.io.to(`job:${result.jobId}`).emit("complete", result);
    logger.info(`Emitted completion for job ${result.jobId}`);
  }

  getConnectedClientsCount(): number {
    return this.connectedClients.size;
  }
}

export const socketService = new SocketService();
