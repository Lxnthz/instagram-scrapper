/**
 * API Client for backend communication
 */

interface StartScraperRequest {
  username: string;
  maxPosts?: number;
}

interface StartScraperResponse {
  success: boolean;
  jobId: string;
  message: string;
}

interface JobDetails {
  id: string;
  status: string;
  data: {
    username: string;
    maxPosts: number;
  };
  progress: number;
  processedOn?: number;
  finishedOn?: number;
  failedReason?: string;
}

interface JobListResponse {
  jobs: JobDetails[];
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = "http://localhost:3001") {
    this.baseUrl = baseUrl;
  }

  /**
   * Start a new scraping job
   */
  async startScraper(
    request: StartScraperRequest,
  ): Promise<StartScraperResponse> {
    const response = await fetch(`${this.baseUrl}/api/scrape`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ message: "Failed to start scraper" }));
      throw new Error(error.message || "Failed to start scraper");
    }

    return response.json();
  }

  /**
   * Get all jobs
   */
  async getJobs(): Promise<JobListResponse> {
    const response = await fetch(`${this.baseUrl}/api/jobs`);

    if (!response.ok) {
      throw new Error("Failed to fetch jobs");
    }

    return response.json();
  }

  /**
   * Get a specific job by ID
   */
  async getJob(jobId: string): Promise<JobDetails> {
    const response = await fetch(`${this.baseUrl}/api/jobs/${jobId}`);

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ message: "Job not found" }));
      throw new Error(error.message || "Failed to fetch job");
    }

    return response.json();
  }

  /**
   * Delete a job
   */
  async deleteJob(
    jobId: string,
  ): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${this.baseUrl}/api/jobs/${jobId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ message: "Failed to delete job" }));
      throw new Error(error.message || "Failed to delete job");
    }

    return response.json();
  }

  /**
   * Check backend health
   */
  async checkHealth(): Promise<{ status: string; timestamp: string }> {
    const response = await fetch(`${this.baseUrl}/api/health`);

    if (!response.ok) {
      throw new Error("Backend is not healthy");
    }

    return response.json();
  }
}

// Export singleton instance
export const apiClient = new ApiClient(process.env.NEXT_PUBLIC_API_URL);

export type {
  StartScraperRequest,
  StartScraperResponse,
  JobDetails,
  JobListResponse,
};
