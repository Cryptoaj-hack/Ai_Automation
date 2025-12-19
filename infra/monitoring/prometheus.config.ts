import { Registry, Counter, Histogram, Gauge } from 'prom-client';

export const register = new Registry();

export const metrics = {
  httpRequestDuration: new Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [0.1, 0.5, 1, 2, 5, 10],
    registers: [register],
  }),

  httpRequestTotal: new Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status_code'],
    registers: [register],
  }),

  campaignPublishDuration: new Histogram({
    name: 'campaign_publish_duration_seconds',
    help: 'Duration of campaign publishing operations',
    labelNames: ['platform', 'status'],
    buckets: [1, 5, 10, 30, 60, 120],
    registers: [register],
  }),

  aiGenerationDuration: new Histogram({
    name: 'ai_generation_duration_seconds',
    help: 'Duration of AI generation operations',
    labelNames: ['model', 'type'],
    buckets: [1, 3, 5, 10, 20, 30],
    registers: [register],
  }),

  chatopsCommandDuration: new Histogram({
    name: 'chatops_command_duration_seconds',
    help: 'Duration of ChatOps command execution',
    labelNames: ['intent', 'status'],
    buckets: [0.5, 1, 2, 5, 10],
    registers: [register],
  }),

  activeConnections: new Gauge({
    name: 'active_connections',
    help: 'Number of active connections',
    labelNames: ['service'],
    registers: [register],
  }),

  queueSize: new Gauge({
    name: 'queue_size',
    help: 'Number of jobs in queue',
    labelNames: ['queue_name', 'status'],
    registers: [register],
  }),

  dbQueryDuration: new Histogram({
    name: 'db_query_duration_seconds',
    help: 'Duration of database queries',
    labelNames: ['query_type'],
    buckets: [0.01, 0.05, 0.1, 0.5, 1, 2],
    registers: [register],
  }),

  externalApiCallDuration: new Histogram({
    name: 'external_api_call_duration_seconds',
    help: 'Duration of external API calls',
    labelNames: ['provider', 'endpoint', 'status'],
    buckets: [0.5, 1, 2, 5, 10, 30],
    registers: [register],
  }),

  autoscaleExecutions: new Counter({
    name: 'autoscale_executions_total',
    help: 'Total number of autoscale executions',
    labelNames: ['rule_type', 'success'],
    registers: [register],
  }),

  anomalyDetections: new Counter({
    name: 'anomaly_detections_total',
    help: 'Total number of anomaly detections',
    labelNames: ['severity', 'category'],
    registers: [register],
  }),

  webhookDeliveries: new Counter({
    name: 'webhook_deliveries_total',
    help: 'Total number of webhook deliveries',
    labelNames: ['event_type', 'status'],
    registers: [register],
  }),

  cacheHitRate: new Counter({
    name: 'cache_hits_total',
    help: 'Total number of cache hits',
    labelNames: ['cache_key'],
    registers: [register],
  }),

  cacheMissRate: new Counter({
    name: 'cache_misses_total',
    help: 'Total number of cache misses',
    labelNames: ['cache_key'],
    registers: [register],
  }),

  memoryUsage: new Gauge({
    name: 'memory_usage_bytes',
    help: 'Memory usage in bytes',
    labelNames: ['service'],
    registers: [register],
  }),

  cpuUsage: new Gauge({
    name: 'cpu_usage_percent',
    help: 'CPU usage percentage',
    labelNames: ['service'],
    registers: [register],
  }),
};

export function collectSystemMetrics(serviceName: string) {
  setInterval(() => {
    const memUsage = process.memoryUsage();
    metrics.memoryUsage.set({ service: serviceName }, memUsage.heapUsed);

    const cpuUsage = process.cpuUsage();
    const totalUsage = cpuUsage.user + cpuUsage.system;
    metrics.cpuUsage.set(
      { service: serviceName },
      (totalUsage / 1000000) * 100,
    );
  }, 10000);
}
