#!/bin/bash
set -e

echo "Setting up Ad Agency SaaS local environment..."

if ! command -v docker &> /dev/null; then
    echo "Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

if [ ! -f .env ]; then
    echo "Creating .env file from .env.example..."
    cp .env.example .env
    echo "Please update .env with your actual values."
fi

echo "Installing dependencies for frontend apps..."
cd apps/web && npm install && cd ../..
cd apps/admin && npm install && cd ../..

echo "Installing dependencies for backend services..."
for service in api-gateway users-service campaigns-service billing-service ads-meta-service ads-google-service ads-bing-service reporting-service; do
    echo "Installing dependencies for $service..."
    cd services/$service && npm install && cd ../..
done

echo "Installing dependencies for AI orchestrator..."
cd services/ai-orchestrator
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
deactivate
cd ../..

echo "Starting Docker services..."
cd infra/docker
docker-compose -f docker-compose.dev.yml up -d postgres redis minio
cd ../..

echo "Waiting for database to be ready..."
sleep 10

echo "Setup complete!"
echo ""
echo "To start the development environment:"
echo "  cd infra/docker"
echo "  docker-compose -f docker-compose.dev.yml up"
echo ""
echo "Or start individual services:"
echo "  Frontend (web): cd apps/web && npm run dev"
echo "  Admin: cd apps/admin && npm run dev"
echo "  API Gateway: cd services/api-gateway && npm run dev"
