# Backend Development Guide

## Setup

### Initial Setup

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install chromium

# Create logs directory
mkdir logs

# Copy environment file
cp .env.example .env
```

### Redis Setup

#### Windows (using Docker)

```bash
docker run -d -p 6379:6379 redis:latest
```

#### Linux/Mac

```bash
# Using Homebrew
brew install redis
brew services start redis

# Using apt (Ubuntu/Debian)
sudo apt-get install redis-server
sudo systemctl start redis
```

## Development Workflow

### Running the Application

1. **Start Redis** (if not running)
2. **Start API Server** in one terminal:

```bash
npm run dev
```

3. **Start Worker** in another terminal:

```bash
npm run dev:worker
```

The server will auto-reload on file changes using `tsx watch`.

### Testing the API

Using curl:

```bash
# Start a scraping job
curl -X POST http://localhost:3001/api/scrape \
  -H "Content-Type: application/json" \
  -d '{"username": "instagram", "maxPosts": 10}'

# Check job status
curl http://localhost:3001/api/jobs/<jobId>

# Health check
curl http://localhost:3001/api/health
```

Using a REST client like Postman or Insomnia, import this collection:

```json
{
  "name": "Instagram Scraper API",
  "requests": [
    {
      "name": "Start Scraping",
      "method": "POST",
      "url": "http://localhost:3001/api/scrape",
      "body": {
        "username": "instagram",
        "maxPosts": 10
      }
    }
  ]
}
```

## Code Structure

### Adding a New API Endpoint

1. Update `src/api/routes.ts`:

```typescript
router.get("/my-endpoint", async (req, res) => {
  // Handler logic
});
```

2. Add types in `src/types/index.ts` if needed
3. Test the endpoint

### Modifying the Scraper

Edit `src/services/scraper.service.ts`:

```typescript
// Add new scraping logic
private async scrapeNewData(page: Page) {
  // Implementation
}
```

### Adding WebSocket Events

Update `src/services/socket.service.ts`:

```typescript
emitNewEvent(data: any): void {
  this.io?.emit('new-event', data);
}
```

Update types in `src/types/index.ts`:

```typescript
export interface WebSocketEvents {
  "new-event": (data: any) => void;
}
```

## Debugging

### Debug Mode

Enable debug logging:

```env
NODE_ENV=development
```

### VS Code Debug Configuration

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug Server",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "dev"],
      "console": "integratedTerminal"
    },
    {
      "type": "node",
      "request": "launch",
      "name": "Debug Worker",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "dev:worker"],
      "console": "integratedTerminal"
    }
  ]
}
```

### Playwright Debug

Run with headless mode disabled:

```env
PLAYWRIGHT_HEADLESS=false
```

This will show the browser window during scraping.

## Performance Optimization

### Concurrency

Adjust worker concurrency in `.env`:

```env
MAX_CONCURRENT_JOBS=5
```

### Memory Management

Monitor memory usage:

```bash
node --inspect src/server.ts
# Open chrome://inspect in Chrome
```

### Rate Limiting

The scraper includes built-in delays to avoid rate limiting. Adjust in `scraper.service.ts`:

```typescript
await this.delay(1000 + Math.random() * 1000); // Random delay
```

## Common Issues

### TypeScript Errors

```bash
npm run type-check
```

### Redis Connection Failed

Check Redis is running:

```bash
redis-cli ping
```

### Playwright Errors

Reinstall browsers:

```bash
npx playwright install --force
```

### Port Conflicts

Change port in `.env`:

```env
PORT=3002
```

## Production Deployment

### Build

```bash
npm run build
```

Output will be in `dist/` directory.

### Environment Variables

Set production environment variables:

```env
NODE_ENV=production
PLAYWRIGHT_HEADLESS=true
REDIS_HOST=your-redis-host
```

### Process Management

Use PM2 for process management:

```bash
npm install -g pm2

# Start API server
pm2 start dist/server.js --name scraper-api

# Start worker
pm2 start dist/workers/scraper.worker.js --name scraper-worker

# Monitor
pm2 monit

# Save configuration
pm2 save
pm2 startup
```

### Docker Deployment

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

# Install Playwright browsers
RUN npx playwright install --with-deps chromium

EXPOSE 3001

CMD ["node", "dist/server.js"]
```

Build and run:

```bash
docker build -t instagram-scraper-backend .
docker run -p 3001:3001 --env-file .env instagram-scraper-backend
```

## Monitoring

### Queue Metrics

Access Bull Board:

```
http://localhost:3001/admin/queues
```

### Logs

View logs:

```bash
tail -f logs/combined.log
tail -f logs/error.log
```

### Health Checks

Add to monitoring system:

```bash
curl http://localhost:3001/api/health
```

## Best Practices

- Always validate input with Zod
- Use structured logging
- Handle errors gracefully
- Add retry logic for external services
- Use TypeScript strictly
- Document API changes
- Test edge cases
- Monitor queue metrics
- Implement rate limiting
- Use environment variables for configuration
