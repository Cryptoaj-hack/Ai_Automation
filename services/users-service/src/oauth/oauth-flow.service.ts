import { Injectable, BadRequestException } from '@nestjs/common';
import { supabase } from '../config/supabase.config';
import { OAuthTokensService } from './oauth-tokens.service';
import * as crypto from 'crypto';

interface OAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  authUrl: string;
  tokenUrl: string;
  scope: string;
}

@Injectable()
export class OAuthFlowService {
  private configs: Map<string, OAuthConfig>;
  private stateStore: Map<string, { userId: string; timestamp: number }> = new Map();

  constructor(private readonly tokenService: OAuthTokensService) {
    this.configs = new Map([
      ['meta', {
        clientId: process.env.META_CLIENT_ID || '',
        clientSecret: process.env.META_CLIENT_SECRET || '',
        redirectUri: process.env.META_REDIRECT_URI || 'http://localhost:3001/oauth/meta/callback',
        authUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
        tokenUrl: 'https://graph.facebook.com/v18.0/oauth/access_token',
        scope: 'ads_management,ads_read,business_management'
      }],
      ['google', {
        clientId: process.env.GOOGLE_CLIENT_ID || '',
        clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
        redirectUri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3001/oauth/google/callback',
        authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        scope: 'https://www.googleapis.com/auth/adwords'
      }],
      ['bing', {
        clientId: process.env.BING_CLIENT_ID || '',
        clientSecret: process.env.BING_CLIENT_SECRET || '',
        redirectUri: process.env.BING_REDIRECT_URI || 'http://localhost:3001/oauth/bing/callback',
        authUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
        tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
        scope: 'https://ads.microsoft.com/msads.manage offline_access'
      }],
      ['linkedin', {
        clientId: process.env.LINKEDIN_CLIENT_ID || '',
        clientSecret: process.env.LINKEDIN_CLIENT_SECRET || '',
        redirectUri: process.env.LINKEDIN_REDIRECT_URI || 'http://localhost:3001/oauth/linkedin/callback',
        authUrl: 'https://www.linkedin.com/oauth/v2/authorization',
        tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
        scope: 'r_ads r_ads_reporting w_organization_social rw_ads'
      }]
    ]);

    setInterval(() => this.cleanupExpiredStates(), 300000);
  }

  generateAuthUrl(provider: string, userId: string): string {
    const config = this.configs.get(provider.toLowerCase());
    if (!config) {
      throw new BadRequestException(`Unsupported provider: ${provider}`);
    }

    const state = crypto.randomBytes(32).toString('hex');
    this.stateStore.set(state, { userId, timestamp: Date.now() });

    const params = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      scope: config.scope,
      state,
      response_type: 'code',
      access_type: 'offline',
      prompt: 'consent'
    });

    return `${config.authUrl}?${params.toString()}`;
  }

  async handleCallback(provider: string, code: string, state: string): Promise<any> {
    const stateData = this.stateStore.get(state);
    if (!stateData) {
      throw new BadRequestException('Invalid or expired state');
    }

    if (Date.now() - stateData.timestamp > 600000) {
      this.stateStore.delete(state);
      throw new BadRequestException('State expired');
    }

    this.stateStore.delete(state);

    const config = this.configs.get(provider.toLowerCase());
    if (!config) {
      throw new BadRequestException(`Unsupported provider: ${provider}`);
    }

    const tokenData = await this.exchangeCodeForToken(provider, code, config);

    await this.tokenService.storeToken(
      stateData.userId,
      provider,
      tokenData.access_token,
      tokenData.refresh_token,
      tokenData.expires_in,
      config.scope,
      { provider, timestamp: Date.now() }
    );

    return {
      success: true,
      provider,
      expiresIn: tokenData.expires_in
    };
  }

  private async exchangeCodeForToken(provider: string, code: string, config: OAuthConfig): Promise<any> {
    const params: any = {
      client_id: config.clientId,
      client_secret: config.clientSecret,
      code,
      redirect_uri: config.redirectUri,
      grant_type: 'authorization_code'
    };

    let body: string;
    let headers: any = {
      'Content-Type': 'application/x-www-form-urlencoded'
    };

    if (provider === 'linkedin') {
      body = new URLSearchParams(params).toString();
    } else {
      body = new URLSearchParams(params).toString();
    }

    try {
      const response = await fetch(config.tokenUrl, {
        method: 'POST',
        headers,
        body
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Token exchange failed: ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      throw new BadRequestException(`Failed to exchange token: ${error.message}`);
    }
  }

  async refreshToken(userId: string, provider: string): Promise<any> {
    const tokenData = await this.tokenService.getToken(userId, provider);

    if (!tokenData.refreshToken) {
      throw new BadRequestException('No refresh token available');
    }

    const config = this.configs.get(provider.toLowerCase());
    if (!config) {
      throw new BadRequestException(`Unsupported provider: ${provider}`);
    }

    const params = new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      refresh_token: tokenData.refreshToken,
      grant_type: 'refresh_token'
    });

    try {
      const response = await fetch(config.tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params.toString()
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Token refresh failed: ${errorText}`);
      }

      const data = await response.json();

      await this.tokenService.storeToken(
        userId,
        provider,
        data.access_token,
        data.refresh_token || tokenData.refreshToken,
        data.expires_in,
        config.scope
      );

      return {
        success: true,
        expiresIn: data.expires_in
      };
    } catch (error) {
      throw new BadRequestException(`Failed to refresh token: ${error.message}`);
    }
  }

  async refreshAllExpiredTokens(): Promise<any> {
    const { data: tokens, error } = await supabase
      .from('oauth_tokens')
      .select('user_id, provider, expires_at')
      .lt('expires_at', new Date(Date.now() + 3600000).toISOString());

    if (error || !tokens) {
      return { refreshed: 0, failed: 0 };
    }

    let refreshed = 0;
    let failed = 0;

    for (const token of tokens) {
      try {
        await this.refreshToken(token.user_id, token.provider);
        refreshed++;
      } catch (error) {
        failed++;
        console.error(`Failed to refresh token for ${token.user_id}/${token.provider}:`, error);
      }
    }

    return { refreshed, failed };
  }

  private cleanupExpiredStates() {
    const now = Date.now();
    for (const [state, data] of this.stateStore.entries()) {
      if (now - data.timestamp > 600000) {
        this.stateStore.delete(state);
      }
    }
  }
}
