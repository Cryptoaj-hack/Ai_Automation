import { createClient } from 'redis';

export const redisClient = createClient({
  socket: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
  },
  password: process.env.REDIS_PASSWORD,
});

redisClient.on('error', (err) => console.error('Redis Client Error', err));

export async function connectRedis() {
  if (!redisClient.isOpen) {
    await redisClient.connect();
    console.log('✅ Redis connected for audience insights caching');
  }
}

export const CACHE_TTL = {
  AUDIENCE_DATA: 300,
  TRENDS: 600,
  RECOMMENDATIONS: 900,
  HEATMAP: 1800,
};
