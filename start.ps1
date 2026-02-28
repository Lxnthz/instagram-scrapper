# Instagram Scraper - Quick Start Script
# Run this script to quickly set up and start the entire application

Write-Host "Instagram Scraper - Quick Start" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "Checking prerequisites..." -ForegroundColor Yellow
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Node.js is not installed. Please install Node.js from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

$nodeVersion = node --version
Write-Host "[OK] Node.js $nodeVersion installed" -ForegroundColor Green

# Check if Redis is running
Write-Host "Checking Redis connection..." -ForegroundColor Yellow
$redisRunning = $false
try {
    $redisTest = redis-cli ping 2>$null
    if ($redisTest -eq "PONG") {
        $redisRunning = $true
        Write-Host "[OK] Redis is running" -ForegroundColor Green
    }
} catch {
    Write-Host "[WARN] Redis is not running" -ForegroundColor Yellow
}

if (-not $redisRunning) {
    Write-Host ""
    Write-Host "Starting Redis with Docker..." -ForegroundColor Yellow
    Set-Location backend
    docker-compose up -d
    Start-Sleep -Seconds 3
    Set-Location ..
    Write-Host "[OK] Redis started via Docker" -ForegroundColor Green
}

# Install backend dependencies
Write-Host ""
Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
Set-Location backend

if (-not (Test-Path "node_modules")) {
    npm install
    Write-Host "[OK] Backend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "[OK] Backend dependencies already installed" -ForegroundColor Green
}

# Install Playwright browsers
Write-Host ""
Write-Host "Installing Playwright browsers..." -ForegroundColor Yellow
npx playwright install chromium
Write-Host "[OK] Playwright browsers installed" -ForegroundColor Green

Set-Location ..

# Install frontend dependencies
Write-Host ""
Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
Set-Location frontend

if (-not (Test-Path "node_modules")) {
    npm install
    Write-Host "[OK] Frontend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "[OK] Frontend dependencies already installed" -ForegroundColor Green
}

Set-Location ..

# Start the application
Write-Host ""
Write-Host "=================================" -ForegroundColor Cyan
Write-Host "Starting Application..." -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Starting backend server, worker, and frontend..." -ForegroundColor Yellow
Write-Host "Please wait for all services to start..." -ForegroundColor Yellow
Write-Host ""

# Start backend server
Write-Host "[1/3] Starting backend server..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; npm run dev" -WindowStyle Normal

Start-Sleep -Seconds 5

# Start backend worker
Write-Host "[2/3] Starting backend worker..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; npm run worker" -WindowStyle Normal

Start-Sleep -Seconds 3

# Start frontend
Write-Host "[3/3] Starting frontend..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev" -WindowStyle Normal

Start-Sleep -Seconds 5

Write-Host ""
Write-Host "=================================" -ForegroundColor Green
Write-Host "Application Started Successfully" -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Green
Write-Host ""
Write-Host "Access the application at:" -ForegroundColor Cyan
Write-Host "  Dashboard:      http://localhost:3000" -ForegroundColor White
Write-Host "  API:            http://localhost:3001" -ForegroundColor White
Write-Host "  Queue Monitor:  http://localhost:3001/admin/queues" -ForegroundColor White
Write-Host ""
Write-Host "To stop the application, close all PowerShell windows." -ForegroundColor Yellow
Write-Host ""
Write-Host "Press any key to open the dashboard in your browser..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

Start-Process "http://localhost:3000"
