#!/bin/bash
# Build Script for AI Ads Platform

echo "🔨 Building shared database module..."
cd shared/database
npm install
npm run build
cd ../..

echo "✅ Shared database module built successfully"

echo "📦 Installing service dependencies..."
services=(
  "api-gateway"
  "users-service"
  "campaigns-service"
  "billing-service"
  "reporting-service"
  "ads-meta-service"
  "ads-google-service"
  "ads-bing-service"
  "audience-insights-service"
  "ml-campaign-generator"
)

for service in "${services[@]}"; do
  echo "  Installing $service..."
  cd "services/$service"
  npm install
  cd ../..
done

echo "✅ All dependencies installed"
echo "🎉 Build complete! Ready to start services."
