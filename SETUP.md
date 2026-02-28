# Instagram Scraper - Local Setup Guide

Complete guide to set up and run the Instagram scraper application locally.

## Architecture Overview

This application consists of two main parts:

- **Frontend**: Next.js 15 dashboard with real-time updates
- **Backend**: Node.js API with BullMQ job queue and Playwright scraper

## Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v18 or higher)
   - Download from [nodejs.org](https://nodejs.org/)
   - Verify: `node --version` and `npm --version`

2. **Redis** (v6 or higher)
   - **Option A: Docker (Recommended)**
     ```bash
     cd backend
     docker-compose up -d
     ```
   - **Option B: Local Installation**
     - Windows: Download from [Redis for Windows](https://github.com/microsoftarchive/redis/releases)
     - Mac: `brew install redis && brew services start redis`
     - Linux: `sudo apt-get install redis-server && sudo systemctl start redis`
   - Verify: `redis-cli ping` (should return "PONG")

3. **Git** (optional, for cloning)

## Quick Start

### Step 1: Install Dependencies

#### Backend Setup

```bash
cd backend
npm install
```

This will install all backend dependencies including:

- Express, Socket.io, BullMQ, Redis client
- Playwright (with browsers)
- TypeScript and development tools

#### Frontend Setup

```bash
cd frontend
npm install
```

This will install all frontend dependencies including:

- Next.js 15, React 19
- Zustand, Socket.io-client
- Tailwind CSS 4

### Step 2: Install Playwright Browsers

Playwright requires browser binaries to be installed:

```bash
cd backend
npx playwright install chromium
```

This downloads the Chromium browser needed for scraping.

### Step 3: Start Redis

If using Docker Compose (recommended):

```bash
cd backend
docker-compose up -d
```

To check Redis is running:

```bash
docker-compose ps
```

Or if using local Redis:

```bash
# Mac
brew services start redis

# Linux
sudo systemctl start redis

# Windows - Redis should be running as a service
```

### Step 4: Start the Backend

Open a terminal and run:

```bash
cd backend

# Start the main server
npm run dev

# In a separate terminal, start the worker
npm run worker
```

The backend should now be running:

- API Server: http://localhost:3001
- Bull Board (Queue Dashboard): http://localhost:3001/admin/queues
- WebSocket Server: ws://localhost:3001

### Step 5: Start the Frontend

Open another terminal and run:

```bash
cd frontend
npm run dev
```

The frontend should now be accessible at:

- Dashboard: http://localhost:3000

## Using the Application

1. **Open the Dashboard**: Navigate to http://localhost:3000

2. **Start Scraping**:
   - Enter an Instagram username (e.g., `instagram`, `natgeo`)
   - Set the maximum number of posts to scrape (1-1000)
   - Click "Start Scraping"

3. **Monitor Progress**:
   - Watch real-time status updates in the dashboard
   - View scraped posts as they appear
   - Check statistics (total posts, likes, comments, averages)

4. **View Queue Status**:
   - Open http://localhost:3001/admin/queues
   - Monitor job progress, retries, and failures

5. **Export Data**:
   - Click "Export JSON" to download scraped data
   - Data includes all posts with engagement metrics

## Directory Structure

```
learn-scraping-ig/
├── backend/
│   ├── src/
│   │   ├── api/          # REST API routes
│   │   ├── config/       # Configuration files
│   │   ├── queues/       # BullMQ queue setup
│   │   ├── services/     # Scraper and Socket.io services
│   │   ├── types/        # TypeScript type definitions
│   │   ├── utils/        # Logger and utilities
│   │   ├── workers/      # BullMQ worker process
│   │   └── server.ts     # Main Express server
│   ├── .env              # Environment variables
│   ├── docker-compose.yml # Redis container config
│   └── package.json
│
└── frontend/
    ├── app/
    │   ├── layout.tsx    # Root layout
    │   └── page.tsx      # Dashboard page
    ├── components/
    │   ├── dashboard/    # Dashboard components
    │   └── ui/           # Reusable UI components
    ├── hooks/            # Custom React hooks
    ├── lib/              # Utilities and clients
    ├── store/            # Zustand state management
    ├── types/            # TypeScript types
    ├── .env.local        # Environment variables
    └── package.json
```

## Configuration

### Backend Environment Variables

Located in `backend/.env`:

```env
PORT=3001                      # Backend server port
NODE_ENV=development           # Environment
REDIS_HOST=localhost           # Redis host
REDIS_PORT=6379                # Redis port
MAX_CONCURRENT_JOBS=2          # Max parallel scraping jobs
SCRAPER_TIMEOUT=300000         # Job timeout (5 minutes)
PLAYWRIGHT_HEADLESS=true       # Run browser in headless mode
FRONTEND_URL=http://localhost:3000  # CORS origin
```

### Frontend Environment Variables

Located in `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001      # Backend API URL
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001   # WebSocket URL
```

## Development Commands

### Backend

```bash
# Development mode with auto-reload
npm run dev

# Start worker process
npm run worker

# Build for production
npm run build

# Run production build
npm start

# Type checking
npm run type-check

# Lint code
npm run lint
```

### Frontend

```bash
# Development mode
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Type checking
npm run type-check

# Lint code
npm run lint
```

## Troubleshooting

### Redis Connection Issues

**Problem**: Backend can't connect to Redis

**Solutions**:

```bash
# Check if Redis is running
redis-cli ping

# If using Docker
docker-compose ps
docker-compose logs redis

# Restart Redis container
docker-compose restart redis
```

### Port Already in Use

**Problem**: Port 3000 or 3001 already in use

**Solutions**:

```bash
# Windows - Find and kill process
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3001 | xargs kill -9

# Or change ports in .env files
```

### Playwright Browser Not Installed

**Problem**: Error about missing browser

**Solution**:

```bash
cd backend
npx playwright install chromium
```

### TypeScript Errors

**Problem**: Type errors in development

**Solutions**:

```bash
# Backend
cd backend
npm run type-check

# Frontend
cd frontend
npm run type-check

# Install missing type definitions
npm install --save-dev @types/node
```

### WebSocket Connection Failed

**Problem**: Frontend can't connect to backend WebSocket

**Solutions**:

1. Verify backend is running on port 3001
2. Check CORS settings in `backend/src/server.ts`
3. Verify `NEXT_PUBLIC_SOCKET_URL` in `frontend/.env.local`
4. Check browser console for errors

### Instagram Blocking

**Problem**: Scraper fails due to Instagram rate limiting

**Solutions**:

1. Reduce `MAX_CONCURRENT_JOBS` in backend/.env
2. Add delays between requests
3. Use Instagram credentials (add to backend/.env):
   ```env
   INSTAGRAM_USERNAME=your_username
   INSTAGRAM_PASSWORD=your_password
   ```
4. Run with `PLAYWRIGHT_HEADLESS=false` to debug

## Monitoring

### Bull Board Dashboard

Access the queue management dashboard at:

- URL: http://localhost:3001/admin/queues
- Features:
  - View all jobs (active, completed, failed)
  - Retry failed jobs
  - Clean old jobs
  - Monitor job statistics

### Application Logs

Backend logs are written to:

- Console (in development)
- `logs/error.log` (errors only)
- `logs/combined.log` (all logs)

Watch logs in real-time:

```bash
# Windows PowerShell
Get-Content backend/logs/combined.log -Wait -Tail 50

# Mac/Linux
tail -f backend/logs/combined.log
```

## Production Deployment

For production deployment, see:

- `backend/DEVELOPMENT.md` - Backend production guide
- `frontend/README.md` - Frontend deployment guide

Key considerations:

- Use production Redis instance
- Set `NODE_ENV=production`
- Configure proper CORS origins
- Use process managers (PM2, systemd)
- Set up SSL/TLS for WebSocket
- Implement rate limiting
- Add authentication

## API Documentation

For detailed API documentation, see:

- `backend/API_EXAMPLES.md` - API endpoint examples
- `backend/QUICKSTART.md` - Quick reference guide

## Security Notes

**Important**: This application is for educational purposes.

- Never commit `.env` files to version control
- Use Instagram credentials responsibly
- Respect Instagram's Terms of Service and rate limits
- Add authentication for production deployments
- Implement rate limiting on API endpoints

## Contributing

To contribute:

1. Follow existing code structure and patterns
2. Maintain TypeScript types throughout
3. Test all changes locally before committing
4. Update documentation for new features

## License

This project is for educational purposes only.

## Tips

1. **Performance**: Adjust `MAX_CONCURRENT_JOBS` based on your system
2. **Development**: Use `PLAYWRIGHT_HEADLESS=false` to see browser automation
3. **Debugging**: Check Bull Board for job failures and retry them
4. **Data**: Export JSON regularly to save scraped data
5. **Resources**: Monitor Redis memory usage for large scraping jobs

## Support

- Check the troubleshooting section above
- Review logs in `backend/logs/`
- Check Bull Board for job status
- Verify all services are running (Redis, Backend, Frontend)
- Ensure environment variables are set correctly

---

**Follow the Quick Start section above to begin.**
