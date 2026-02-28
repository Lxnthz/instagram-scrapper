# API Examples and Testing Guide

## Using curl

### 1. Start a Scraping Job

```bash
curl -X POST http://localhost:3001/api/scrape \
  -H "Content-Type: application/json" \
  -d '{
    "username": "instagram",
    "maxPosts": 20,
    "includeComments": false,
    "includeMedia": true
  }'
```

Response:

```json
{
  "success": true,
  "message": "Scraping job queued",
  "data": {
    "jobId": "550e8400-e29b-41d4-a716-446655440000",
    "username": "instagram",
    "status": "queued"
  }
}
```

### 2. Check Job Status

```bash
curl http://localhost:3001/api/jobs/550e8400-e29b-41d4-a716-446655440000
```

### 3. List All Jobs

```bash
# All jobs
curl http://localhost:3001/api/jobs

# Only active jobs
curl "http://localhost:3001/api/jobs?status=active&limit=10"

# Only completed jobs
curl "http://localhost:3001/api/jobs?status=completed&limit=50"
```

### 4. Delete a Job

```bash
curl -X DELETE http://localhost:3001/api/jobs/550e8400-e29b-41d4-a716-446655440000
```

### 5. Health Check

```bash
curl http://localhost:3001/api/health
```

## Using JavaScript/TypeScript

### Node.js Example

```javascript
const axios = require("axios");

async function startScraping() {
  try {
    const response = await axios.post("http://localhost:3001/api/scrape", {
      username: "instagram",
      maxPosts: 20,
      includeComments: false,
      includeMedia: true,
    });

    console.log("Job created:", response.data);
    return response.data.data.jobId;
  } catch (error) {
    console.error("Error:", error.response?.data || error.message);
  }
}

startScraping();
```

### WebSocket Client Example

```javascript
const io = require("socket.io-client");

const socket = io("http://localhost:3001");

const jobId = "your-job-id";

socket.on("connect", () => {
  console.log("Connected to WebSocket");
  socket.emit("subscribe", jobId);
});

socket.on("status", (data) => {
  console.log("Status:", data);
});

socket.on("progress", (data) => {
  console.log(`Progress: ${data.current}/${data.total} (${data.percentage}%)`);
});

socket.on("post", (post) => {
  console.log("New post scraped:", post.id);
});

socket.on("error", (data) => {
  console.error("Error:", data.message);
});

socket.on("complete", (result) => {
  console.log("Scraping completed!");
  console.log("Total posts:", result.totalScraped);
  socket.emit("unsubscribe", jobId);
  socket.disconnect();
});
```

## Using Python

### Requests Example

```python
import requests
import json

def start_scraping(username, max_posts=20):
    url = 'http://localhost:3001/api/scrape'
    payload = {
        'username': username,
        'maxPosts': max_posts,
        'includeComments': False,
        'includeMedia': True
    }

    response = requests.post(url, json=payload)
    data = response.json()

    if data['success']:
        print(f"Job created: {data['data']['jobId']}")
        return data['data']['jobId']
    else:
        print(f"Error: {data['message']}")
        return None

def check_job_status(job_id):
    url = f'http://localhost:3001/api/jobs/{job_id}'
    response = requests.get(url)
    return response.json()

# Usage
job_id = start_scraping('instagram', 10)
if job_id:
    import time
    time.sleep(5)
    status = check_job_status(job_id)
    print(json.dumps(status, indent=2))
```

### WebSocket Example

```python
import socketio

sio = socketio.Client()

@sio.on('connect')
def on_connect():
    print('Connected to WebSocket')
    sio.emit('subscribe', 'your-job-id')

@sio.on('status')
def on_status(data):
    print(f"Status: {data}")

@sio.on('progress')
def on_progress(data):
    percentage = data['percentage']
    print(f"Progress: {percentage}%")

@sio.on('post')
def on_post(post):
    print(f"New post: {post['id']}")

@sio.on('complete')
def on_complete(result):
    print(f"Completed! Total posts: {result['totalScraped']}")
    sio.disconnect()

sio.connect('http://localhost:3001')
sio.wait()
```

## Postman Collection

Import this JSON into Postman:

```json
{
  "info": {
    "name": "Instagram Scraper API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Start Scraping",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"username\": \"instagram\",\n  \"maxPosts\": 20,\n  \"includeComments\": false,\n  \"includeMedia\": true\n}"
        },
        "url": {
          "raw": "http://localhost:3001/api/scrape",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3001",
          "path": ["api", "scrape"]
        }
      }
    },
    {
      "name": "Get Job Status",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:3001/api/jobs/:jobId",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3001",
          "path": ["api", "jobs", ":jobId"],
          "variable": [
            {
              "key": "jobId",
              "value": ""
            }
          ]
        }
      }
    },
    {
      "name": "List Jobs",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:3001/api/jobs?status=all&limit=50",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3001",
          "path": ["api", "jobs"],
          "query": [
            {
              "key": "status",
              "value": "all"
            },
            {
              "key": "limit",
              "value": "50"
            }
          ]
        }
      }
    },
    {
      "name": "Delete Job",
      "request": {
        "method": "DELETE",
        "url": {
          "raw": "http://localhost:3001/api/jobs/:jobId",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3001",
          "path": ["api", "jobs", ":jobId"],
          "variable": [
            {
              "key": "jobId",
              "value": ""
            }
          ]
        }
      }
    },
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:3001/api/health",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3001",
          "path": ["api", "health"]
        }
      }
    }
  ]
}
```

## Common Testing Scenarios

### Test with Different User Profiles

```bash
# Public profile with many posts
curl -X POST http://localhost:3001/api/scrape \
  -H "Content-Type: application/json" \
  -d '{"username": "instagram", "maxPosts": 50}'

# Smaller profile
curl -X POST http://localhost:3001/api/scrape \
  -H "Content-Type: application/json" \
  -d '{"username": "natgeo", "maxPosts": 10}'
```

### Monitor Queue Status

```bash
# Watch queue status in real-time
watch -n 2 'curl -s http://localhost:3001/api/health | jq'
```

### Stress Testing

```bash
# Create multiple jobs
for i in {1..5}; do
  curl -X POST http://localhost:3001/api/scrape \
    -H "Content-Type: application/json" \
    -d "{\"username\": \"instagram\", \"maxPosts\": 10}" &
done
```

## Response Examples

### Successful Job Creation

```json
{
  "success": true,
  "message": "Scraping job queued",
  "data": {
    "jobId": "550e8400-e29b-41d4-a716-446655440000",
    "username": "instagram",
    "status": "queued"
  }
}
```

### Job Status Response

```json
{
  "success": true,
  "data": {
    "jobId": "550e8400-e29b-41d4-a716-446655440000",
    "username": "instagram",
    "status": "active",
    "progress": 45,
    "createdAt": 1709287200000,
    "processedAt": 1709287210000
  }
}
```

### Health Check Response

```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2026-03-01T10:30:00.000Z",
  "queue": {
    "waiting": 2,
    "active": 1,
    "completed": 15,
    "failed": 0
  }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "path": ["username"],
      "message": "String must contain at least 1 character(s)"
    }
  ]
}
```
