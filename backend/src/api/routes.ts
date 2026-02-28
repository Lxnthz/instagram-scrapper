import { Router, Request, Response } from "express";
import { z } from "zod";
import { Job } from "bullmq";
import { scraperQueue } from "../queues/scraper.queue";
import { logger } from "../utils/logger";
import { v4 as uuidv4 } from "uuid";

const router = Router();

// Validation schema
const startScraperSchema = z.object({
  username: z.string().min(1).max(30),
  maxPosts: z.number().min(1).max(1000).default(50),
  includeComments: z.boolean().default(false),
  includeMedia: z.boolean().default(true),
});

// Start scraping job
router.post("/scrape", async (req: Request, res: Response) => {
  try {
    const validatedData = startScraperSchema.parse(req.body);
    const jobId = uuidv4();

    await scraperQueue.add(
      "scrape-profile",
      {
        jobId,
        ...validatedData,
      },
      {
        jobId,
        priority: 1,
      },
    );

    logger.info(
      `Created scraping job ${jobId} for username: ${validatedData.username}`,
    );

    res.status(202).json({
      success: true,
      message: "Scraping job queued",
      data: {
        jobId,
        username: validatedData.username,
        status: "queued",
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: (error as z.ZodError).errors,
      });
    }

    logger.error("Error creating scrape job:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create scraping job",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Get job status
router.get("/jobs/:jobId", async (req: Request, res: Response) => {
  try {
    const { jobId } = req.params;
    const job = await scraperQueue.getJob(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const state = await job.getState();
    const progress = job.progress;
    const data = job.data;

    res.json({
      success: true,
      data: {
        jobId: job.id,
        username: data.username,
        status: state,
        progress,
        createdAt: job.timestamp,
        processedAt: job.processedOn,
        finishedAt: job.finishedOn,
      },
    });
  } catch (error) {
    logger.error("Error fetching job status:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch job status",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Get all jobs
router.get("/jobs", async (req: Request, res: Response) => {
  try {
    const { status = "all", limit = "50" } = req.query;
    const limitNum = parseInt(limit as string, 10);

    let jobs;
    if (status === "all") {
      const [waiting, active, completed, failed] = await Promise.all([
        scraperQueue.getWaiting(0, limitNum),
        scraperQueue.getActive(0, limitNum),
        scraperQueue.getCompleted(0, limitNum),
        scraperQueue.getFailed(0, limitNum),
      ]);
      jobs = [...waiting, ...active, ...completed, ...failed];
    } else {
      switch (status) {
        case "waiting":
          jobs = await scraperQueue.getWaiting(0, limitNum);
          break;
        case "active":
          jobs = await scraperQueue.getActive(0, limitNum);
          break;
        case "completed":
          jobs = await scraperQueue.getCompleted(0, limitNum);
          break;
        case "failed":
          jobs = await scraperQueue.getFailed(0, limitNum);
          break;
        default:
          jobs = [];
      }
    }

    const jobsData = await Promise.all(
      jobs.map(async (job: Job) => ({
        jobId: job.id,
        username: job.data.username,
        status: await job.getState(),
        progress: job.progress,
        createdAt: job.timestamp,
      })),
    );

    res.json({
      success: true,
      data: jobsData,
      count: jobsData.length,
    });
  } catch (error) {
    logger.error("Error fetching jobs:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch jobs",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Cancel/remove a job
router.delete("/jobs/:jobId", async (req: Request, res: Response) => {
  try {
    const { jobId } = req.params;
    const job = await scraperQueue.getJob(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    await job.remove();
    logger.info(`Job ${jobId} removed`);

    res.json({
      success: true,
      message: "Job removed successfully",
    });
  } catch (error) {
    logger.error("Error removing job:", error);
    res.status(500).json({
      success: false,
      message: "Failed to remove job",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Health check
router.get("/health", async (_req: Request, res: Response) => {
  try {
    const [waiting, active, completed, failed] = await Promise.all([
      scraperQueue.getWaitingCount(),
      scraperQueue.getActiveCount(),
      scraperQueue.getCompletedCount(),
      scraperQueue.getFailedCount(),
    ]);

    res.json({
      success: true,
      status: "healthy",
      timestamp: new Date().toISOString(),
      queue: {
        waiting,
        active,
        completed,
        failed,
      },
    });
  } catch (error) {
    logger.error("Health check failed:", error);
    res.status(503).json({
      success: false,
      status: "unhealthy",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

export default router;
