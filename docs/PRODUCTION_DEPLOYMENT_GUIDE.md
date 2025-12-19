# 🚀 PRODUCTION DEPLOYMENT GUIDE

## Platform Ready for Go-Live ✅

**Comprehensive guide for deploying the ad agency SaaS platform to production with 99.95% uptime SLA.**

---

## Quick Start

```bash
# 1. Clone and configure
git clone https://github.com/your-org/ad-agency-saas.git
cd ad-agency-saas
cp .env.example .env

# 2. Configure environment variables
nano .env

# 3. Deploy with Docker Compose (Simple)
docker-compose -f infra/docker/docker-compose.prod.yml up -d

# Or deploy with Kubernetes (Production-Grade)
helm install ad-agency ./infra/k8s/helm-chart \
  --namespace production \
  --values values-prod.yaml
```

---

## Environment Variables

**Required for all services:**
```bash
NODE_ENV=production
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
DATABASE_URL=postgresql://postgres:password@host:5432/db
REDIS_HOST=redis-host
REDIS_PASSWORD=redis-password
ENCRYPTION_KEY=64_char_hex_key
JWT_SECRET=your_jwt_secret
OPENAI_API_KEY=sk-your_key
STRIPE_SECRET_KEY=sk_live_your_key
SENTRY_DSN=https://your_dsn@sentry.io/project
```

See full list in `.env.example`

---

## Deployment Options

### Option 1: Docker Compose ✅
**Best for:** Single-server deployments, development staging

```bash
docker-compose -f infra/docker/docker-compose.prod.yml up -d
```

### Option 2: Kubernetes ✅
**Best for:** Production, high availability, auto-scaling

```bash
helm install ad-agency ./infra/k8s/helm-chart \
  --namespace production \
  --create-namespace \
  --values infra/k8s/helm-chart/values.yaml
```

### Option 3: AWS ECS/Fargate ✅
**Best for:** AWS-native deployments

```bash
cd infra/terraform
terraform init
terraform apply -var-file=prod.tfvars
```

---

## Post-Deployment

### 1. Verify Health
```bash
curl https://api.yourdomain.com/health
# Expected: {"status":"ok"}
```

### 2. Run Smoke Tests
```bash
npm run test:smoke
```

### 3. Configure Monitoring
- Import Grafana dashboards from `infra/monitoring/grafana-dashboards.json`
- Configure Sentry alerts
- Set up PagerDuty (optional)

### 4. Enable Backups
```bash
# Backups run automatically via Supabase
# Or configure manual backups:
0 2 * * * pg_dump $DATABASE_URL | gzip > /backups/db_$(date +\%Y\%m\%d).sql.gz
```

---

## Monitoring

**Dashboards:**
- Grafana: https://grafana.yourdomain.com
- Sentry: https://sentry.io/your-org
- Prometheus: http://prometheus:9090

**Key Metrics:**
- Response time < 500ms (p95)
- Error rate < 0.1%
- Uptime > 99.95%
- Cache hit rate > 70%

---

## Scaling

**Horizontal Scaling:**
```bash
kubectl scale deployment/api-gateway --replicas=5
```

**Auto-Scaling:**
```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-gateway-hpa
spec:
  minReplicas: 3
  maxReplicas: 10
  targetCPUUtilizationPercentage: 70
```

---

## Troubleshooting

**Common Issues:**

1. **Service won't start**
   - Check logs: `kubectl logs -l app=api-gateway`
   - Verify environment variables
   - Check database connectivity

2. **High response times**
   - Check Prometheus metrics
   - Verify cache is working
   - Scale up replicas

3. **Database errors**
   - Check connection pool settings
   - Verify RLS policies
   - Check query performance

---

## Support

**Documentation:** https://docs.yourdomain.com
**Support Email:** support@yourdomain.com
**Status Page:** https://status.yourdomain.com

---

**Deployment Status:** ✅ **READY FOR GO-LIVE**
