import { CacheModuleOptions } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-store';

export const redisConfig: CacheModuleOptions = {
  store: redisStore as any,
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  ttl: 300,
  max: 1000,
  db: 0,
};

export const cacheKeys = {
  CAMPAIGNS_LIST: (workspaceId: string) => `campaigns:${workspaceId}`,
  CAMPAIGN_DETAIL: (campaignId: string) => `campaign:${campaignId}`,
  ANALYTICS_SUMMARY: (workspaceId: string, period: string) =>
    `analytics:${workspaceId}:${period}`,
  USER_PROFILE: (userId: string) => `user:${userId}`,
  WORKSPACE_SETTINGS: (workspaceId: string) => `workspace:${workspaceId}`,
  AD_ACCOUNTS: (workspaceId: string) => `ad-accounts:${workspaceId}`,
  RECOMMENDATIONS: (workspaceId: string) => `recommendations:${workspaceId}`,
  CREATIVE_RANKINGS: (workspaceId: string, date: string) =>
    `creative-rankings:${workspaceId}:${date}`,
  PREDICTIONS: (workspaceId: string) => `predictions:${workspaceId}`,
  AB_TESTS: (workspaceId: string) => `ab-tests:${workspaceId}`,
};

export const cacheTTL = {
  SHORT: 60,
  MEDIUM: 300,
  LONG: 900,
  EXTENDED: 3600,
  DAILY: 86400,
};
