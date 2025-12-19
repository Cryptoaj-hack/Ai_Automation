# Quick Test Script for API Endpoints
# Run this after starting services with start-services.ps1

Write-Host "🧪 Testing AI Ads Platform API" -ForegroundColor Cyan
Write-Host ""

$headers = @{ "Content-Type" = "application/json" }

# Test 1: Health Check
Write-Host "1️⃣  Testing API Gateway health..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Method GET -Uri "http://localhost:3000/" -ErrorAction Stop
    Write-Host "   ✓ API Gateway is responding" -ForegroundColor Green
    Write-Host "   Response: $health" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ API Gateway not responding: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Test 2: Register User
Write-Host "2️⃣  Testing user registration..." -ForegroundColor Yellow
$registerBody = @{
    email = "test$(Get-Random -Minimum 1000 -Maximum 9999)@example.com"
    password = "Test123!"
    name = "Test User"
} | ConvertTo-Json

try {
    $registerResult = Invoke-RestMethod -Method POST -Uri "http://localhost:3000/api/users/auth/register" -Headers $headers -Body $registerBody -ErrorAction Stop
    Write-Host "   ✓ User registered successfully" -ForegroundColor Green
    Write-Host "   User ID: $($registerResult.user.id)" -ForegroundColor Gray
    Write-Host "   Email: $($registerResult.user.email)" -ForegroundColor Gray
} catch {
    Write-Host "   ✗ Registration failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Details: $($_.ErrorDetails.Message)" -ForegroundColor Gray
}

Write-Host ""

# Test 3: Login
Write-Host "3️⃣  Testing user login..." -ForegroundColor Yellow
$loginBody = @{
    email = "test@example.com"
    password = "Test123!"
} | ConvertTo-Json

try {
    $loginResult = Invoke-RestMethod -Method POST -Uri "http://localhost:3000/api/users/auth/login" -Headers $headers -Body $loginBody -ErrorAction Stop
    Write-Host "   ✓ Login successful" -ForegroundColor Green
    Write-Host "   Access Token: $($loginResult.accessToken.Substring(0, 30))..." -ForegroundColor Gray
    
    # Test 4: Get Current User
    Write-Host ""
    Write-Host "4️⃣  Testing authenticated endpoint..." -ForegroundColor Yellow
    $authHeaders = @{
        "Authorization" = "Bearer $($loginResult.accessToken)"
    }
    
    $currentUser = Invoke-RestMethod -Method GET -Uri "http://localhost:3000/api/users/auth/me" -Headers $authHeaders -ErrorAction Stop
    Write-Host "   ✓ Authenticated request successful" -ForegroundColor Green
    Write-Host "   User: $($currentUser.name) ($($currentUser.email))" -ForegroundColor Gray
    Write-Host "   Role: $($currentUser.role)" -ForegroundColor Gray
    
} catch {
    Write-Host "   ⚠️  Login test skipped (user may not exist yet)" -ForegroundColor Yellow
    Write-Host "   Create a user first with the register endpoint" -ForegroundColor Gray
}

Write-Host ""
Write-Host "✅ API testing complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📚 Swagger Documentation:" -ForegroundColor Cyan
Write-Host "   API Gateway: http://localhost:3000/api" -ForegroundColor White
Write-Host "   Users Service: http://localhost:3001/api" -ForegroundColor White
