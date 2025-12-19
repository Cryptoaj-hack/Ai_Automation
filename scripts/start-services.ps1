# PowerShell Service Startup Helper
# Starts API Gateway and Users Service with port conflict resolution

Write-Host "🚀 AI Ads Platform - Service Launcher" -ForegroundColor Cyan
Write-Host ""

# Function to kill processes on specific ports
function Stop-ProcessOnPort {
    param([int]$Port)
    
    $connections = netstat -ano | Select-String ":$Port\s" | Select-String "LISTENING"
    if ($connections) {
        Write-Host "⚠️  Port $Port is in use. Attempting to free it..." -ForegroundColor Yellow
        foreach ($conn in $connections) {
            $pid = ($conn -split '\s+')[-1]
            if ($pid -match '^\d+$') {
                try {
                    Stop-Process -Id $pid -Force -ErrorAction Stop
                    Write-Host "   ✓ Killed process $pid" -ForegroundColor Green
                } catch {
                    Write-Host "   ✗ Could not kill process $pid" -ForegroundColor Red
                }
            }
        }
        Start-Sleep -Seconds 1
    }
}

# Kill any stale Node processes on our ports
Write-Host "🔍 Checking for port conflicts..." -ForegroundColor Cyan
Stop-ProcessOnPort -Port 3000
Stop-ProcessOnPort -Port 3001

Write-Host ""
Write-Host "📦 Verifying infrastructure..." -ForegroundColor Cyan

# Check if Docker containers are running
$postgres = docker ps --filter "name=ai-ads-postgres" --format "{{.Names}}" 2>$null
$redis = docker ps --filter "name=ai-ads-redis" --format "{{.Names}}" 2>$null

if (-not $postgres) {
    Write-Host "⚠️  PostgreSQL not running. Starting infrastructure..." -ForegroundColor Yellow
    docker-compose up -d postgres redis minio pgadmin 2>$null
    Start-Sleep -Seconds 3
} else {
    Write-Host "   ✓ PostgreSQL running" -ForegroundColor Green
}

if ($redis) {
    Write-Host "   ✓ Redis running" -ForegroundColor Green
}

Write-Host ""
Write-Host "🎯 Starting microservices..." -ForegroundColor Cyan
Write-Host ""

# Start API Gateway in background
Write-Host "   Starting API Gateway on port 3000..." -ForegroundColor Yellow
$apiGatewayPath = Join-Path $PSScriptRoot "..\services\api-gateway"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$apiGatewayPath'; npm run dev" -WindowStyle Normal

Start-Sleep -Seconds 2

# Start Users Service in background
Write-Host "   Starting Users Service on port 3001..." -ForegroundColor Yellow
$usersServicePath = Join-Path $PSScriptRoot "..\services\users-service"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$usersServicePath'; npm run dev" -WindowStyle Normal

Write-Host ""
Write-Host "⏳ Waiting for services to start..." -ForegroundColor Cyan
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "✅ Services launched!" -ForegroundColor Green
Write-Host ""
Write-Host "📚 Available endpoints:" -ForegroundColor Cyan
Write-Host "   API Gateway:     http://localhost:3000" -ForegroundColor White
Write-Host "   Gateway Swagger: http://localhost:3000/api" -ForegroundColor White
Write-Host "   Users Service:   http://localhost:3001" -ForegroundColor White
Write-Host "   Users Swagger:   http://localhost:3001/api" -ForegroundColor White
Write-Host ""
Write-Host "🔧 Infrastructure:" -ForegroundColor Cyan
Write-Host "   PostgreSQL:      localhost:5432" -ForegroundColor White
Write-Host "   PgAdmin:         http://localhost:5050" -ForegroundColor White
Write-Host "   Redis:           localhost:6379" -ForegroundColor White
Write-Host "   MinIO Console:   http://localhost:9001" -ForegroundColor White
Write-Host ""
Write-Host "🧪 Quick test commands:" -ForegroundColor Cyan
Write-Host '   $headers = @{ "Content-Type" = "application/json" }' -ForegroundColor Gray
Write-Host '   $body = @{ email = "test@example.com"; password = "Test123!"; name = "Test User" } | ConvertTo-Json' -ForegroundColor Gray
Write-Host '   Invoke-RestMethod -Method POST -Uri "http://localhost:3000/api/users/auth/register" -Headers $headers -Body $body' -ForegroundColor Gray
Write-Host ""
Write-Host "Press Ctrl+C to stop this script (services will continue in their windows)" -ForegroundColor Yellow
Write-Host ""

# Keep script running
try {
    while ($true) {
        Start-Sleep -Seconds 60
    }
} catch {
    Write-Host "Exiting..." -ForegroundColor Yellow
}
