# Setup Checklist

Use this checklist to verify your Instagram Scraper installation is complete and ready to run.

## Prerequisites

- [ ] Node.js (v18+) installed - verify with `node --version`
- [ ] npm installed - verify with `npm --version`
- [ ] Redis installed or Docker installed for Redis container
- [ ] Git installed (optional)

## Installation Steps

### Backend Setup

- [ ] Navigated to `backend/` directory
- [ ] Ran `npm install` to install dependencies
- [ ] Ran `npx playwright install chromium` to install browser
- [ ] Created `.env` file from `.env.example` (or use provided `.env`)
- [ ] Verified Redis is running:
  - [ ] Docker: `cd backend && docker-compose up -d`
  - [ ] Or local Redis: `redis-cli ping` returns "PONG"

### Frontend Setup

- [ ] Navigated to `frontend/` directory
- [ ] Ran `npm install` to install dependencies
- [ ] Created `.env.local` file from `.env.local.example` (or use provided `.env.local`)

## Configuration Verification

### Backend `.env` file contains:

- [ ] `PORT=3001`
- [ ] `REDIS_HOST=localhost`
- [ ] `REDIS_PORT=6379`
- [ ] `MAX_CONCURRENT_JOBS=2`
- [ ] `PLAYWRIGHT_HEADLESS=true`
- [ ] `FRONTEND_URL=http://localhost:3000`

### Frontend `.env.local` file contains:

- [ ] `NEXT_PUBLIC_API_URL=http://localhost:3001`
- [ ] `NEXT_PUBLIC_SOCKET_URL=http://localhost:3001`

## Running the Application

### Terminal 1 - Backend Server

- [ ] Opened terminal in `backend/` directory
- [ ] Ran `npm run dev`
- [ ] Server started successfully on `http://localhost:3001`
- [ ] No error messages in console

### Terminal 2 - Backend Worker

- [ ] Opened new terminal in `backend/` directory
- [ ] Ran `npm run worker`
- [ ] Worker connected to Redis successfully
- [ ] No error messages in console

### Terminal 3 - Frontend

- [ ] Opened new terminal in `frontend/` directory
- [ ] Ran `npm run dev`
- [ ] Frontend started successfully on `http://localhost:3000`
- [ ] No compilation errors

## Testing the Application

### Access URLs

- [ ] Dashboard opens at `http://localhost:3000`
- [ ] API responds at `http://localhost:3001`
- [ ] Bull Board opens at `http://localhost:3001/admin/queues`
- [ ] Health check returns OK: `http://localhost:3001/api/health`

### Dashboard Functionality

- [ ] Dashboard page loads without errors
- [ ] Input field for Instagram username is visible
- [ ] Max posts slider is functional
- [ ] "Start Scraping" button is visible and enabled
- [ ] Status section shows "idle"
- [ ] Statistics cards display "0" values

### Test Scraping

- [ ] Entered a test username (e.g., `natgeo` or `instagram`)
- [ ] Set max posts (e.g., `10`)
- [ ] Clicked "Start Scraping" button
- [ ] Status changed from "idle" to "running"
- [ ] Progress bar appears and updates
- [ ] Posts appear in the list as they're scraped
- [ ] Statistics update in real-time
- [ ] Job completes successfully (status: "completed")

### WebSocket Connection

- [ ] Browser console shows WebSocket connection established
- [ ] Real-time updates appear without page refresh
- [ ] No WebSocket errors in console

### Bull Board (Queue Dashboard)

- [ ] Accessed `http://localhost:3001/admin/queues`
- [ ] "Scraper Queue" is visible
- [ ] Can see active/completed jobs
- [ ] Job details show correctly

## Troubleshooting Checklist

If you encounter issues, verify:

### Redis Issues

- [ ] Redis is running: `redis-cli ping`
- [ ] Docker container is up: `docker-compose ps`
- [ ] Redis port 6379 is not blocked by firewall
- [ ] No other service is using port 6379

### Port Conflicts

- [ ] Port 3000 is available (frontend)
- [ ] Port 3001 is available (backend)
- [ ] No other applications using these ports

### Dependencies

- [ ] All `node_modules` installed correctly
- [ ] Playwright browser installed
- [ ] No package installation errors

### Environment Variables

- [ ] `.env` file exists in `backend/`
- [ ] `.env.local` file exists in `frontend/`
- [ ] All required variables are set
- [ ] No typos in URLs or values

### Network & CORS

- [ ] Backend accepts connections from frontend
- [ ] CORS configured for `http://localhost:3000`
- [ ] WebSocket connections allowed

## Quick Test Commands

Run these commands to verify setup:

```powershell
# Check Node.js
node --version

# Check npm
npm --version

# Check Redis
redis-cli ping

# Check backend API
Invoke-WebRequest -Uri http://localhost:3001/api/health

# Check if ports are free (before starting)
netstat -ano | findstr :3000
netstat -ano | findstr :3001
netstat -ano | findstr :6379
```

## Alternative: Quick Start Script

Instead of manual setup, you can use the automated script:

```powershell
# Run from project root
.\start.ps1
```

This script will:

- Check prerequisites
- Start Redis (if needed)
- Install all dependencies
- Install Playwright browsers
- Start all services
- Open dashboard in browser

## Success Indicators

You have successfully set up the application when:

- All three processes (server, worker, frontend) are running without errors
- Dashboard loads at `http://localhost:3000`
- You can start a scraping job and see real-time updates
- Posts appear in the list as they are scraped
- Statistics update automatically
- Job completes without errors
- You can export scraped data as JSON
- Bull Board shows job history

## Getting Help

If you are still experiencing issues after completing this checklist:

1. Check the logs:
   - Backend: `backend/logs/combined.log`
   - Browser console for frontend errors
   - Worker terminal output

2. Review documentation:
   - [SETUP.md](./SETUP.md) - Complete setup guide
   - [README.md](./README.md) - Project overview
   - Backend: `backend/README.md`
   - Frontend: `frontend/README.md`

3. Common fixes:
   - Restart Redis: `docker-compose restart redis`
   - Clear node_modules: `rm -rf node_modules && npm install`
   - Check firewall/antivirus blocking ports
   - Verify .env files are not corrupted

## Clean Reset

If you need to start fresh:

```powershell
# Stop all processes (Ctrl+C in each terminal)

# Backend cleanup
cd backend
rm -rf node_modules
rm -rf dist
npm install

# Frontend cleanup
cd ../frontend
rm -rf node_modules
rm -rf .next
npm install

# Restart Redis
cd ../backend
docker-compose down
docker-compose up -d

# Start everything again
```

---

**Once all items are checked, you are ready to begin.**

Start at [SETUP.md](./SETUP.md) for detailed instructions or run `.\start.ps1` for automated setup.
