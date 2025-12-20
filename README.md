Ad Agency SaaS Platform
AI-powered ad management platform for creating, optimizing, and scaling campaigns across Meta, Google, and Bing.
Architecture
This is a microservices-based platform built with:
•	Frontend: Next.js + React + Tailwind CSS + TypeScript
•	Backend: NestJS microservices
•	AI Services: FastAPI (Python)
•	Database: PostgreSQL (via Supabase)
•	Cache/Queue: Redis
•	Storage: S3-compatible (MinIO)
•	Infrastructure: Docker + Kubernetes + Helm
Project Structure

ad-agency-saas/
├─ apps/
│  ├─ web/              # Public-facing Next.js app
│  └─ admin/            # Admin panel
├─ services/
│  ├─ api-gateway/      # NestJS API gateway
│  ├─ users-service/    # User management
│  ├─ campaigns-service/ # Campaign orchestration
│  ├─ billing-service/   # Payments & commissions
│  ├─ ads-meta-service/  # Meta Ads integration
│  ├─ ads-google-service/ # Google Ads integration
│  ├─ ads-bing-service/  # Bing Ads integration
│  ├─ ai-orchestrator/   # AI services (FastAPI)
│  └─ reporting-service/ # Analytics & reporting
├─ infra/
│  ├─ docker/           # Docker Compose configs
│  ├─ k8s/              # Kubernetes manifests
│  └─ terraform/        # IaC for cloud resources
├─ scripts/             # Setup and utility scripts
├─ tests/               # Unit & E2E tests
└─ docs/                # Documentation

Quick Start
Prerequisites
•	Node.js 20+
•	Docker & Docker Compose
•	Python 3.11+ (for AI services)
Setup
1.	Clone the repository
2.	Copy environment file:
cp .env.example .env
3.	Update .env with your configuration
4.	Run setup script:
npm run setup

Development
Start all services with Docker:
npm run docker:up
Or start individual services:
# Frontend
npm run dev:web        # Port 3000
npm run dev:admin      # Port 3001

# Backend services
cd services/api-gateway && npm run dev     # Port 3000
cd services/users-service && npm run dev   # Port 3001
cd services/ai-orchestrator && python -m uvicorn src.main:app --reload  # Port 8000
Sprint Roadmap
Sprint 0 - Scaffolding & Infrastructure ✓
•	Repository setup
•	Docker Compose
•	CI/CD basics
Sprint 1 - Auth & Core Data Model
•	User management
•	Agency management
•	RBAC
•	OAuth skeleton
Sprint 2 - Ad Account Linking & Campaigns
•	Ad account model
•	Campaign CRUD
•	Publishing pipeline
Sprint 3 - Payments & Commissions
•	Multi-gateway support
•	Wallet system
•	Commission auto-deduction
Sprint 4 - AI Basics
•	AI adapter interface
•	Simple copywriter agent
•	Local LLM support
Sprint 5 - Platform Integrations
•	Meta Ads API
•	Google Ads API
•	Bing Ads API
•	Unified reporting
Sprint 6 - AI Orchestrator
•	Variant refinement
•	Performance dashboards
•	Optimization agents
Sprint 7 - Agency Features
•	Multi-client support
•	White-labeling
•	Affiliate workflows
Sprint 8 - Testing & CI/CD
•	Full test suite
•	E2E tests
•	K8s manifests
Sprint 9 - Production Launch
•	Security audit
•	Performance tuning
•	Monitoring
•	Launch
Documentation
•	Production Deployment Guide
•	Deployment Checklist
•	API Documentation
•	OAuth Integration
Key Features
•	AI-powered ad copy generation
•	Multi-platform campaign management
•	Unified analytics dashboard
•	Automated optimization
•	Multi-gateway payments
•	White-label support
•	Agency multi-client management
Tech Stack Details
Frontend
•	Next.js 14
•	React 18
•	Tailwind CSS
•	TypeScript
Backend
•	NestJS (TypeScript)
•	FastAPI (Python)
•	PostgreSQL
•	Redis
•	BullMQ
AI/ML
•	OpenAI GPT-4
•	Anthropic Claude
•	Google Gemini
•	Local LLM support (vLLM, llama.cpp, Ollama)
Infrastructure
•	Docker & Docker Compose
•	Kubernetes & Helm
•	Terraform
•	GitHub Actions
Monitoring
•	Prometheus
•	Grafana
•	Sentry
Environment Variables
See .env.example for all required environment variables.
Testing
# Run all tests
npm test

# Run E2E tests
cd tests/e2e && npx playwright test
Building
# Build all services
npm run build

# Build specific app/service
cd apps/web && npm run build
cd services/api-gateway && npm run build
Docker
# Start services
npm run docker:up

# Stop services
npm run docker:down

# Rebuild images
npm run docker:build
Contributing
1.	Fork the repository
2.	Create feature branch
3.	Commit changes
4.	Push to branch
5.	Open pull request
License
Proprietary - All rights reserved
Support
For support, email support@ad-agency-saas.com

