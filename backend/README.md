# Instagram Scraper - Backend

A robust backend service for Instagram scraping with real-time updates, built with Node.js, BullMQ, Redis, Playwright, and Socket.io.

## Architecture

- **API Server**: Express.js with REST endpoints
- **Task Queue**: BullMQ + Redis for background job processing
- **Scraping Engine**: Playwright for reliable Instagram scraping
- **Real-time Communication**: Socket.io for live progress updates
- **Queue Dashboard**: Bull Board for monitoring jobs

## Features

- Queue-based scraping system
- Real-time progress updates via WebSocket
- Scalable worker architecture
- Rate limiting and retry logic
- Comprehensive error handling
- Web-based queue dashboard
- Health check endpoints
- Structured logging with Winston
- TypeScript for type safety

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Redis server running locally or remotely
- Internet connection for Instagram access

### Installation

1. Install dependencies:

```bash
npm install
```

2. Set up environment variables:

```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Install Playwright browsers:

```bash
npx playwright install chromium
```

### Development

Run both API server and worker:

```bash
# Terminal 1 - API Server
npm run dev

# Terminal 2 - Worker
npm run dev:worker
```

Or run both concurrently:

```bash
npm run start:all
```

### Production

```bash
npm run build
npm start              # API Server
npm run start:worker   # Worker (in separate process)
```

## Project Structure

```
backend/
├── src/
│   ├── api/
│   │   └── routes.ts           # API endpoints
│   ├── config/
│   │   ├── index.ts            # Main configuration
│   │   └── redis.ts            # Redis connection
│   ├── queues/
│   │   └── scraper.queue.ts    # Queue definitions
│   ├── services/
│   │   ├── scraper.service.ts  # Playwright scraping logic
│   │   └── socket.service.ts   # WebSocket service
│   ├── workers/
│   │   └── scraper.worker.ts   # BullMQ worker
│   ├── types/
│   │   └── index.ts            # TypeScript types
│   ├── utils/
│   │   └── logger.ts           # Winston logger
│   └── server.ts               # Main entry point
├── logs/                        # Application logs
├── .env.example                 # Environment template
├── package.json
└── tsconfig.json
```

## API Endpoints

### Start Scraping Job

```http
POST /api/scrape
Content-Type: application/json

{
  "username": "instagram",
  "maxPosts": 50,
  "includeComments": false,
  "includeMedia": true
}
```

Response:

```json
{
  "success": true,
  "message": "Scraping job queued",
  "data": {
    "jobId": "uuid",
    "username": "instagram",
    "status": "queued"
  }
}
```

### Get Job Status

```http
GET /api/jobs/:jobId
```

### Get All Jobs

```http
GET /api/jobs?status=all&limit=50
```

Query params:

- `status`: all, waiting, active, completed, failed
- `limit`: number of jobs to return

### Delete Job

```http
DELETE /api/jobs/:jobId
```

### Health Check

```http
GET /api/health
```

## WebSocket Events

### Client → Server

- `subscribe(jobId)` - Subscribe to job updates
- `unsubscribe(jobId)` - Unsubscribe from job

### Server → Client

- `status` - Job status change
- `progress` - Progress update with percentage
- `post` - New post scraped
- `error` - Error occurred
- `complete` - Scraping completed

Example:

```javascript
const socket = io("http://localhost:3001");

socket.emit("subscribe", jobId);

socket.on("progress", (data) => {
  console.log(`Progress: ${data.percentage}%`);
});

socket.on("post", (post) => {
  console.log("New post:", post);
});
```

## Configuration

### Environment Variables

```env
# Server
PORT=3001
NODE_ENV=development

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Instagram (optional)
INSTAGRAM_USERNAME=
INSTAGRAM_PASSWORD=

# Scraper
MAX_CONCURRENT_JOBS=2
SCRAPER_TIMEOUT=300000
PLAYWRIGHT_HEADLESS=true

# CORS
FRONTEND_URL=http://localhost:3000

# Bull Board
BULL_BOARD_PATH=/admin/queues
```

## Queue Dashboard

Access the Bull Board dashboard at:

```
http://localhost:3001/admin/queues
```

Features:

- View all jobs (waiting, active, completed, failed)
- Retry failed jobs
- Remove jobs
- Monitor queue metrics

## 🔍 Logging

Logs are stored in the `logs/` directory:

- `error.log` - Error level logs
- `combined.log` - All logs

Console output with colorized formatting in development.

## Troubleshooting

### Redis Connection Issues

```bash
# Check if Redis is running
redis-cli ping
# Should return: PONG
```

### Playwright Browser Issues

```bash
# Reinstall browsers
npx playwright install chromium --force
```

### Port Already in Use

Change `PORT` in `.env` file or kill the process:

```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :3001
kill -9 <PID>
```

## Security Notes

- Never commit `.env` file
- Use environment variables for sensitive data
- Implement rate limiting in production
- Add authentication for API endpoints
- Use HTTPS in production

## Scaling

### Horizontal Scaling

Run multiple worker instances:

```bash
# Worker 1
npm run start:worker

# Worker 2
npm run start:worker

# Worker 3
npm run start:worker
```

All workers will process jobs from the same Redis queue.

### Vertical Scaling

Adjust `MAX_CONCURRENT_JOBS` in `.env` to process more jobs simultaneously per worker.

## Testing

```bash
npm run type-check    # TypeScript type checking
npm run lint          # ESLint
```

## License

MIT

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request
