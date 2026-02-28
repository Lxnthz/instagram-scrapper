# Instagram Scraper Backend - Quick Start

## Installation & Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Install Playwright Browsers

```bash
npx playwright install chromium
```

### 3. Setup Redis

#### Option A: Using Docker (Recommended)

```bash
docker-compose up -d
```

#### Option B: Local Redis

- **Windows**: Install Redis via Docker or WSL
- **Mac**: `brew install redis && brew services start redis`
- **Linux**: `sudo apt-get install redis-server && sudo systemctl start redis`

### 4. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` if needed (defaults should work for local development).

### 5. Create Logs Directory

```bash
mkdir logs
```

## Running the Application

### Development Mode

**Terminal 1 - API Server:**

```bash
npm run dev
```

**Terminal 2 - Worker:**

```bash
npm run dev:worker
```

The API server will be available at `http://localhost:3001`.

### Production Mode

```bash
npm run build
npm start              # API Server
npm run start:worker   # Worker (separate terminal/process)
```

## Testing

### 1. Check Health

```bash
curl http://localhost:3001/api/health
```

### 2. Start a Scraping Job

```bash
curl -X POST http://localhost:3001/api/scrape \
  -H "Content-Type: application/json" \
  -d '{"username": "instagram", "maxPosts": 10}'
```

### 3. Access Queue Dashboard

Open in browser:

```
http://localhost:3001/admin/queues
```

## Connecting Frontend

1. Make sure backend is running on port 3001
2. Start frontend (see frontend README)
3. Frontend will connect via:
   - API: `http://localhost:3001/api`
   - WebSocket: `ws://localhost:3001`

## Project Structure

```
backend/
├── src/
│   ├── server.ts              # Main API server
│   ├── workers/
│   │   └── scraper.worker.ts  # Background job processor
│   ├── api/
│   │   └── routes.ts          # REST API endpoints
│   ├── services/
│   │   ├── scraper.service.ts # Instagram scraping logic
│   │   └── socket.service.ts  # WebSocket real-time updates
│   ├── queues/
│   │   └── scraper.queue.ts   # BullMQ queue configuration
│   ├── config/
│   │   ├── index.ts           # App configuration
│   │   └── redis.ts           # Redis connection
│   └── types/
│       └── index.ts           # TypeScript type definitions
├── logs/                       # Application logs
├── .env.example                # Environment template
├── docker-compose.yml          # Redis via Docker
└── package.json
```

## Key Features

- **Queue-based Architecture**: Jobs are queued and processed by background workers
- **Real-time Updates**: WebSocket pushes live scraping progress
- **Scalable**: Run multiple workers to process jobs in parallel
- **Resilient**: Automatic retries and error handling
- **Monitored**: Bull Board dashboard for queue visibility
- **Type-safe**: Full TypeScript implementation

## Common Commands

```bash
# Development
npm run dev              # Start API server (with hot reload)
npm run dev:worker       # Start worker (with hot reload)

# Production
npm run build            # Compile TypeScript
npm start                # Run API server
npm run start:worker     # Run worker

# Utilities
npm run type-check       # Check TypeScript types
npm run lint             # Run ESLint
```

## API Endpoints

- `POST /api/scrape` - Start scraping job
- `GET /api/jobs` - List all jobs
- `GET /api/jobs/:jobId` - Get job status
- `DELETE /api/jobs/:jobId` - Cancel/remove job
- `GET /api/health` - Health check
- `GET /admin/queues` - Queue dashboard (web UI)

## Environment Variables

Key variables in `.env`:

```env
PORT=3001                     # API server port
REDIS_HOST=localhost          # Redis host
REDIS_PORT=6379               # Redis port
MAX_CONCURRENT_JOBS=2         # Number of concurrent scraping jobs
PLAYWRIGHT_HEADLESS=true      # Run browser in headless mode
FRONTEND_URL=http://localhost:3000  # Frontend URL for CORS
```

## Troubleshooting

**Redis connection failed:**

```bash
# Check if Redis is running
redis-cli ping
# Should return PONG
```

**Port 3001 already in use:**

```bash
# Change PORT in .env
PORT=3002
```

**Playwright errors:**

```bash
# Reinstall browsers
npx playwright install chromium --force
```

**TypeScript errors:**

```bash
# Clean and reinstall
rm -rf node_modules dist
npm install
npm run build
```

## Next Steps

1. Install dependencies and setup Redis
2. Run the development servers
3. Test with a scraping job
4. Connect the frontend
5. Monitor jobs in Bull Board dashboard

For more details, see:

- [README.md](README.md) - Complete documentation
- [DEVELOPMENT.md](DEVELOPMENT.md) - Development guide
- [API_EXAMPLES.md](API_EXAMPLES.md) - API usage examples
