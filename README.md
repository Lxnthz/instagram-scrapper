# Instagram Scraper - Full Stack Application

A modern, scalable Instagram scraper with real-time updates, built with Next.js, Node.js, BullMQ, Redis, Playwright, and Socket.io.

![Architecture](https://img.shields.io/badge/Architecture-Microservices-blue)
![Frontend](https://img.shields.io/badge/Frontend-Next.js%2015-black)
![Backend](https://img.shields.io/badge/Backend-Node.js-green)
![Queue](https://img.shields.io/badge/Queue-BullMQ-red)
![Scraper](https://img.shields.io/badge/Scraper-Playwright-orange)

## Overview

This full-stack application provides Instagram profile scraping capabilities with real-time progress tracking through a web dashboard.

### Key Features

- **Real-time Updates**: Live scraping progress via WebSocket connections
- **Modern Dashboard**: Professional UI built with Next.js 15 and Tailwind CSS
- **Queue-based Architecture**: Scalable job processing using BullMQ
- **Reliable Scraping**: Playwright-based automation for robust Instagram scraping
- **Analytics**: Comprehensive statistics and post engagement metrics
- **Data Export**: JSON export functionality for scraped data
- **Job Management**: Monitor, pause, and cancel scraping jobs
- **Dark Mode**: Full dark mode support in the dashboard interface

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                │
│  - Real-time Dashboard                               │
│  - WebSocket Client                                  │
│  - Zustand State Management                          │
└──────────────────┬──────────────────────────────────┘
                   │ HTTP + WebSocket
                   ▼
┌──────────────────────────────────────────────────────┐
│              Backend API Server (Express)            │
│  - REST API Endpoints                                │
│  - Socket.io Server                                  │
│  - Job Queue Management                              │
└──────────────────┬───────────────────────────────────┘
                   │ Redis
                   ▼
┌──────────────────────────────────────────────────────┐
│                   BullMQ Queue                       │
│  - Job Scheduling                                    │
│  - Retry Logic                                       │
│  - Rate Limiting                                     │
└──────────────────┬───────────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────────────────────┐
│               Worker Process(es)                     │
│  - Playwright Scraper                                │
│  - Instagram Data Extraction                         │
│  - Real-time Progress Updates                        │
└──────────────────────────────────────────────────────┘
```

## Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **Redis** server (local or Docker)
- **Git**

### Installation

1. **Clone the repository:**

```bash
git clone <repository-url>
cd learn-scraping-ig
```

2. **Setup Backend:**

```bash
cd backend
npm install
npx playwright install chromium
cp .env.example .env
# Start Redis: docker-compose up -d
```

3. **Setup Frontend:**

```bash
cd ../frontend
npm install
cp .env.local.example .env.local
```

### Running the Application

#### Terminal 1 - Backend API Server:

```bash
cd backend
npm run dev
```

#### Terminal 2 - Backend Worker:

```bash
cd backend
npm run dev:worker
```

#### Terminal 3 - Frontend:

```bash
cd frontend
npm run dev
```

Access the application:

- **Frontend Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Queue Dashboard**: http://localhost:3001/admin/queues

## Project Structure

```
learn-scraping-ig/
├── frontend/                  # Next.js 15 Frontend
│   ├── app/                   # App Router pages
│   ├── components/            # React components
│   │   ├── dashboard/         # Dashboard components
│   │   └── ui/                # Reusable UI components
│   ├── hooks/                 # Custom React hooks
│   ├── store/                 # Zustand state management
│   ├── lib/                   # Utilities and Socket.io client
│   ├── types/                 # TypeScript types
│   └── README.md
│
├── backend/                   # Node.js Backend
│   ├── src/
│   │   ├── server.ts          # Main API server
│   │   ├── api/               # REST endpoints
│   │   ├── workers/           # BullMQ workers
│   │   ├── services/          # Business logic
│   │   │   ├── scraper.service.ts  # Playwright scraper
│   │   │   └── socket.service.ts   # WebSocket service
│   │   ├── queues/            # Queue definitions
│   │   ├── config/            # Configuration
│   │   └── types/             # TypeScript types
│   ├── logs/                  # Application logs
│   ├── docker-compose.yml     # Redis setup
│   └── README.md
│
└── README.md                  # This file
```

## API Endpoints

### Backend API

| Method | Endpoint           | Description          |
| ------ | ------------------ | -------------------- |
| POST   | `/api/scrape`      | Start a scraping job |
| GET    | `/api/jobs`        | List all jobs        |
| GET    | `/api/jobs/:jobId` | Get job status       |
| DELETE | `/api/jobs/:jobId` | Cancel/remove job    |
| GET    | `/api/health`      | Health check         |
| GET    | `/admin/queues`    | Queue dashboard (UI) |

### Example Request

```bash
curl -X POST http://localhost:3001/api/scrape \
  -H "Content-Type: application/json" \
  -d '{
    "username": "instagram",
    "maxPosts": 50,
    "includeComments": false,
    "includeMedia": true
  }'
```

## WebSocket Events

### Server → Client

- `status` - Job status changes
- `progress` - Scraping progress updates
- `post` - New post scraped
- `error` - Error occurred
- `complete` - Scraping completed

### Client → Server

- `subscribe(jobId)` - Subscribe to job updates
- `unsubscribe(jobId)` - Unsubscribe from job

## Technology Stack

### Frontend

- **Framework**: Next.js 15 (App Router)
- **State Management**: Zustand
- **Styling**: Tailwind CSS 4
- **Real-time**: Socket.io Client
- **Language**: TypeScript

### Backend

- **Runtime**: Node.js
- **Framework**: Express.js
- **Queue**: BullMQ + Redis
- **Scraper**: Playwright
- **Real-time**: Socket.io
- **Language**: TypeScript

## Monitoring and Debugging

### Queue Dashboard

Access Bull Board at http://localhost:3001/admin/queues to:

- View all jobs (waiting, active, completed, failed)
- Retry failed jobs
- Remove jobs manually
- Monitor queue metrics

### Logs

Backend logs are stored in `backend/logs/`:

- `error.log` - Error level logs
- `combined.log` - All logs

### Health Check

```bash
curl http://localhost:3001/api/health
```

## Configuration

### Backend Environment Variables

```env
# Server
PORT=3001
NODE_ENV=development

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Scraper
MAX_CONCURRENT_JOBS=2
SCRAPER_TIMEOUT=300000
PLAYWRIGHT_HEADLESS=true

# CORS
FRONTEND_URL=http://localhost:3000
```

### Frontend Environment Variables

```env
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

## Scaling

### Horizontal Scaling

Run multiple worker instances to process more jobs concurrently:

```bash
# Terminal 1
npm run start:worker

# Terminal 2
npm run start:worker

# Terminal 3
npm run start:worker
```

All workers connect to the same Redis queue and process jobs in parallel.

### Vertical Scaling

Adjust `MAX_CONCURRENT_JOBS` in backend `.env` to process more jobs per worker.

## Testing

### Test the Backend

```bash
cd backend
npm run type-check
npm run lint
```

### Test the Frontend

```bash
cd frontend
npm run build
npm run lint
```

### Integration Test

1. Start all services (API, Worker, Frontend)
2. Open http://localhost:3000
3. Enter an Instagram username (e.g., "instagram")
4. Set max posts to 10
5. Click "Start Scraping"
6. Watch real-time updates in the dashboard

## Troubleshooting

### Redis Connection Issues

```bash
# Check if Redis is running
redis-cli ping
# Should return: PONG

# Start Redis with Docker
cd backend
docker-compose up -d
```

### Port Conflicts

If ports 3000 or 3001 are in use, update the port in respective `.env` files.

### Playwright Issues

```bash
cd backend
npx playwright install chromium --force
```

### WebSocket Not Connecting

- Ensure backend is running on port 3001
- Check CORS settings in backend `.env`
- Verify `NEXT_PUBLIC_SOCKET_URL` in frontend `.env.local`

## Documentation

Detailed documentation available in each module:

- **Frontend**: [`frontend/README.md`](frontend/README.md)
- **Backend**: [`backend/README.md`](backend/README.md)
- **Development Guide**: [`backend/DEVELOPMENT.md`](backend/DEVELOPMENT.md)
- **API Examples**: [`backend/API_EXAMPLES.md`](backend/API_EXAMPLES.md)

## Limitations and Legal Notice

**Important**: This tool is for educational purposes only.

- Instagram's Terms of Service prohibit automated scraping
- Use responsibly and respect rate limits
- Consider using Instagram's official Graph API for production use
- This tool may break if Instagram changes their website structure

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - See LICENSE file for details

## Acknowledgments

- Next.js team for the framework
- Playwright team for reliable browser automation
- BullMQ for robust job queue system
- Socket.io for real-time communication

---

For issues or questions, please open an issue on GitHub.
