import { chromium, Browser, Page } from "playwright";
import { config } from "../config";
import { logger } from "../utils/logger";
import { InstagramPost, QueueJobData } from "../types";
import { socketService } from "./socket.service";

export class InstagramScraperService {
  private browser: Browser | null = null;

  async initialize(): Promise<void> {
    try {
      this.browser = await chromium.launch({
        headless: config.scraper.headless,
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
          "--disable-accelerated-2d-canvas",
          "--disable-gpu",
          "--window-size=1920,1080",
        ],
      });
      logger.info("Playwright browser initialized");
    } catch (error) {
      logger.error("Failed to initialize browser:", error);
      throw error;
    }
  }

  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      logger.info("Browser closed");
    }
  }

  async scrapeProfile(jobData: QueueJobData): Promise<InstagramPost[]> {
    const { jobId, username, maxPosts } = jobData;
    const posts: InstagramPost[] = [];

    if (!this.browser) {
      await this.initialize();
    }

    let page: Page | null = null;

    try {
      page = await this.browser!.newPage();

      // Set user agent to avoid detection
      await page.setExtraHTTPHeaders({
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      });

      logger.info(`Starting scrape for username: ${username}`);
      socketService.emitStatus(jobId, "running");

      // Navigate to Instagram profile
      const profileUrl = `https://www.instagram.com/${username}/`;
      await page.goto(profileUrl, { waitUntil: "networkidle", timeout: 30000 });

      // Check if profile exists
      const profileExists = await page.locator("article, main").isVisible();
      if (!profileExists) {
        throw new Error(`Profile not found: ${username}`);
      }

      logger.info(`Profile loaded: ${username}`);

      // Wait for posts to load
      await page
        .waitForSelector("article img, article video", { timeout: 10000 })
        .catch(() => {
          logger.warn("No posts found or selector timeout");
        });

      // Scroll and collect post links
      const postLinks = await this.collectPostLinks(page, maxPosts);
      logger.info(`Found ${postLinks.length} posts to scrape`);

      socketService.emitProgress({
        jobId,
        current: 0,
        total: postLinks.length,
        percentage: 0,
        status: "running",
      });

      // Scrape each post
      for (let i = 0; i < postLinks.length; i++) {
        const postUrl = postLinks[i];

        try {
          const post = await this.scrapePost(page, postUrl);
          if (post) {
            posts.push(post);
            socketService.emitPost(jobId, post);
          }

          const progress = {
            jobId,
            current: i + 1,
            total: postLinks.length,
            percentage: Math.round(((i + 1) / postLinks.length) * 100),
            currentPost: postUrl,
            status: "running" as const,
          };
          socketService.emitProgress(progress);

          // Small delay to avoid rate limiting
          await this.delay(1000 + Math.random() * 1000);
        } catch (error) {
          logger.error(`Error scraping post ${postUrl}:`, error);
        }
      }

      logger.info(`Scraping completed for ${username}: ${posts.length} posts`);
      return posts;
    } catch (error) {
      logger.error(`Error scraping profile ${username}:`, error);
      throw error;
    } finally {
      if (page) {
        await page.close();
      }
    }
  }

  private async collectPostLinks(
    page: Page,
    maxPosts: number,
  ): Promise<string[]> {
    const links: Set<string> = new Set();
    let previousHeight = 0;
    let scrollAttempts = 0;
    const maxScrollAttempts = 20;

    while (links.size < maxPosts && scrollAttempts < maxScrollAttempts) {
      // Find all post links
      const postElements = await page.locator('article a[href*="/p/"]').all();

      for (const element of postElements) {
        if (links.size >= maxPosts) break;
        const href = await element.getAttribute("href");
        if (href) {
          const fullUrl = href.startsWith("http")
            ? href
            : `https://www.instagram.com${href}`;
          links.add(fullUrl);
        }
      }

      logger.debug(`Collected ${links.size} post links so far`);

      // Scroll down
      await page.evaluate(() => window.scrollBy(0, window.innerHeight));
      await this.delay(2000);

      const currentHeight = await page.evaluate(
        () => document.body.scrollHeight,
      );
      if (currentHeight === previousHeight) {
        scrollAttempts++;
      } else {
        scrollAttempts = 0;
      }
      previousHeight = currentHeight;
    }

    return Array.from(links).slice(0, maxPosts);
  }

  private async scrapePost(
    page: Page,
    postUrl: string,
  ): Promise<InstagramPost | null> {
    try {
      await page.goto(postUrl, { waitUntil: "networkidle", timeout: 30000 });
      await this.delay(1500);

      // Extract post data
      const postData = await page.evaluate(() => {
        const article = document.querySelector("article");
        if (!article) return null;

        // Get caption
        const captionElement =
          article.querySelector("h1") ||
          article.querySelector('[class*="Caption"]') ||
          article.querySelector("span");
        const caption = captionElement?.textContent?.trim() || "";

        // Get likes
        const likesElement = article.querySelector(
          'a[href*="/liked_by/"] span, section button span',
        );
        const likesText = likesElement?.textContent || "0";
        const likes = parseInt(likesText.replace(/[^0-9]/g, "")) || 0;

        // Get comments count
        const commentsElements = article.querySelectorAll("ul li");
        const comments = commentsElements.length;

        // Get media URLs
        const mediaUrls: string[] = [];
        const images = article.querySelectorAll('img[src*="instagram"]');
        images.forEach((img: Element) => {
          const src = img.getAttribute("src");
          if (src && !src.includes("profile") && !src.includes("avatar")) {
            mediaUrls.push(src);
          }
        });

        const videos = article.querySelectorAll("video[src]");
        videos.forEach((video: Element) => {
          const src = video.getAttribute("src");
          if (src) mediaUrls.push(src);
        });

        // Determine media type
        let mediaType: "image" | "video" | "carousel" = "image";
        const hasVideo = article.querySelector("video") !== null;
        const hasMultiple =
          mediaUrls.length > 1 ||
          article.querySelector('[class*="Carousel"]') !== null;

        if (hasMultiple) {
          mediaType = "carousel";
        } else if (hasVideo) {
          mediaType = "video";
        }

        return {
          caption,
          likes,
          comments,
          mediaUrls: Array.from(new Set(mediaUrls)).slice(0, 5),
          mediaType,
        };
      });

      if (!postData) {
        logger.warn(`Could not extract data from post: ${postUrl}`);
        return null;
      }

      const postId =
        postUrl.match(/\/p\/([^/]+)/)?.[1] || Date.now().toString();

      const post: InstagramPost = {
        id: postId,
        url: postUrl,
        caption: postData.caption,
        likes: postData.likes,
        comments: postData.comments,
        timestamp: new Date(),
        mediaType: postData.mediaType,
        mediaUrls: postData.mediaUrls,
      };

      logger.debug(`Scraped post: ${postId}`);
      return post;
    } catch (error) {
      logger.error(`Error scraping individual post ${postUrl}:`, error);
      return null;
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export const scraperService = new InstagramScraperService();
