import { ThrottlerModuleOptions } from '@nestjs/throttler';

export const rateLimiterConfig: ThrottlerModuleOptions = {
  throttlers: [
    {
      name: 'short',
      ttl: 1000,
      limit: 10,
    },
    {
      name: 'medium',
      ttl: 10000,
      limit: 50,
    },
    {
      name: 'long',
      ttl: 60000,
      limit: 200,
    },
  ],
};

export const customLimits = {
  PUBLIC_API: {
    ttl: 3600000,
    limit: 1000,
  },
  AI_GENERATION: {
    ttl: 60000,
    limit: 10,
  },
  CHATOPS: {
    ttl: 60000,
    limit: 30,
  },
  CAMPAIGN_PUBLISH: {
    ttl: 300000,
    limit: 20,
  },
  ANALYTICS_QUERY: {
    ttl: 60000,
    limit: 100,
  },
  WEBHOOK_TRIGGER: {
    ttl: 60000,
    limit: 50,
  },
};

export class RateLimitService {
  private limits: Map<string, { count: number; resetAt: number }> = new Map();

  async checkLimit(
    key: string,
    limit: number,
    windowMs: number,
  ): Promise<boolean> {
    const now = Date.now();
    const data = this.limits.get(key);

    if (!data || data.resetAt < now) {
      this.limits.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }

    if (data.count >= limit) {
      return false;
    }

    data.count++;
    return true;
  }

  async getRemainingRequests(
    key: string,
    limit: number,
  ): Promise<number> {
    const data = this.limits.get(key);
    if (!data || data.resetAt < Date.now()) {
      return limit;
    }
    return Math.max(0, limit - data.count);
  }

  async getResetTime(key: string): Promise<number> {
    const data = this.limits.get(key);
    return data?.resetAt || Date.now();
  }
}
