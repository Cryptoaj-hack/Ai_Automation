export const wafConfig = {
  enabled: process.env.WAF_ENABLED === 'true',
  provider: process.env.WAF_PROVIDER || 'cloudflare',

  cloudflare: {
    zoneId: process.env.CLOUDFLARE_ZONE_ID,
    apiToken: process.env.CLOUDFLARE_API_TOKEN,
    rules: [
      {
        description: 'Block known bad bots',
        action: 'block',
        expression: '(cf.client.bot)',
      },
      {
        description: 'Rate limit API endpoints',
        action: 'challenge',
        expression:
          '(http.request.uri.path contains "/api/" and rate(5m) > 1000)',
      },
      {
        description: 'Block SQL injection attempts',
        action: 'block',
        expression:
          '(http.request.uri.query contains "union select" or http.request.uri.query contains "drop table")',
      },
      {
        description: 'Block XSS attempts',
        action: 'block',
        expression:
          '(http.request.uri.query contains "<script" or http.request.body contains "<script")',
      },
    ],
  },

  aws: {
    webAclArn: process.env.AWS_WAF_WEB_ACL_ARN,
    region: process.env.AWS_REGION || 'us-east-1',
  },

  rateLimiting: {
    enabled: true,
    rules: [
      {
        path: '/api/*',
        limit: 1000,
        window: 3600,
      },
      {
        path: '/auth/login',
        limit: 10,
        window: 900,
      },
      {
        path: '/auth/register',
        limit: 5,
        window: 3600,
      },
    ],
  },

  ipWhitelist: {
    enabled: process.env.IP_WHITELIST_ENABLED === 'true',
    adminPaths: ['/admin', '/api/admin'],
    allowedIps: (process.env.ADMIN_ALLOWED_IPS || '').split(','),
  },

  botDetection: {
    enabled: true,
    blockBadBots: true,
    challengeSuspiciousBots: true,
  },
};

export class WAFService {
  async isRequestAllowed(
    ip: string,
    path: string,
    headers: Record<string, string>,
  ): Promise<boolean> {
    if (!wafConfig.enabled) return true;

    if (this.isAdminPath(path)) {
      return this.checkIpWhitelist(ip);
    }

    if (this.isBotRequest(headers)) {
      return false;
    }

    return true;
  }

  private isAdminPath(path: string): boolean {
    return wafConfig.ipWhitelist.adminPaths.some((adminPath) =>
      path.startsWith(adminPath),
    );
  }

  private checkIpWhitelist(ip: string): boolean {
    if (!wafConfig.ipWhitelist.enabled) return true;
    return wafConfig.ipWhitelist.allowedIps.includes(ip);
  }

  private isBotRequest(headers: Record<string, string>): boolean {
    if (!wafConfig.botDetection.enabled) return false;

    const userAgent = headers['user-agent']?.toLowerCase() || '';
    const badBots = [
      'scrapy',
      'crawler',
      'spider',
      'bot',
      'curl',
      'wget',
      'python-requests',
    ];

    return badBots.some((bot) => userAgent.includes(bot));
  }
}

export const wafService = new WAFService();
