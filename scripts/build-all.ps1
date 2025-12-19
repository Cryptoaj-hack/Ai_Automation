# PowerShell Build Script for AI Ads Platform

Write-Host "🔨 Building shared database module..." -ForegroundColor Cyan
Set-Location shared/database
npm install
npm run build
Set-Location ../..

Write-Host "✅ Shared database module built successfully" -ForegroundColor Green

Write-Host "📦 Installing service dependencies..." -ForegroundColor Cyan
$services = @(
  "api-gateway",
  "users-service",
  "campaigns-service",
  "billing-service",
  "reporting-service",
  "ads-meta-service",
  "ads-google-service",
  "ads-bing-service",
  "audience-insights-service",
  "ml-campaign-generator"
)

foreach ($service in $services) {
  Write-Host "  Installing $service..." -ForegroundColor Yellow
  Set-Location "services/$service"
  npm install
  Set-Location ../..
}

Write-Host "✅ All dependencies installed" -ForegroundColor Green
Write-Host "🎉 Build complete! Ready to start services." -ForegroundColor Green
