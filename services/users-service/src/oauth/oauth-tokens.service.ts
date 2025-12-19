import { Injectable, NotFoundException } from '@nestjs/common';
import { supabase } from '../config/supabase.config';
import * as crypto from 'crypto';

@Injectable()
export class OAuthTokensService {
  private readonly algorithm = 'aes-256-gcm';
  private readonly key: Buffer;

  constructor() {
    const encryptionKey = process.env.OAUTH_ENCRYPTION_KEY || 'default-key-change-in-production-32b';
    this.key = crypto.scryptSync(encryptionKey, 'salt', 32);
  }

  private encrypt(text: string): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag();

    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  }

  private decrypt(encryptedText: string): string {
    try {
      const parts = encryptedText.split(':');
      if (parts.length !== 3) {
        throw new Error('Invalid encrypted format');
      }

      const iv = Buffer.from(parts[0], 'hex');
      const authTag = Buffer.from(parts[1], 'hex');
      const encrypted = parts[2];

      const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);
      decipher.setAuthTag(authTag);

      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      return decrypted;
    } catch (error) {
      throw new Error('Decryption failed');
    }
  }

  async storeToken(
    userId: string,
    provider: string,
    accessToken: string,
    refreshToken?: string,
    expiresIn?: number,
    scope?: string,
    metadata?: any
  ) {
    const encryptedAccessToken = this.encrypt(accessToken);
    const encryptedRefreshToken = refreshToken ? this.encrypt(refreshToken) : null;

    const expiresAt = expiresIn
      ? new Date(Date.now() + expiresIn * 1000).toISOString()
      : null;

    const { data, error } = await supabase
      .from('oauth_tokens')
      .upsert({
        user_id: userId,
        provider: provider.toLowerCase(),
        access_token: encryptedAccessToken,
        refresh_token: encryptedRefreshToken,
        expires_at: expiresAt,
        scope,
        metadata: metadata || {}
      }, {
        onConflict: 'user_id,provider'
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to store token: ${error.message}`);
    }

    return {
      id: data.id,
      provider: data.provider,
      expires_at: data.expires_at,
      scope: data.scope
    };
  }

  async getToken(userId: string, provider: string) {
    const { data, error } = await supabase
      .from('oauth_tokens')
      .select('*')
      .eq('user_id', userId)
      .eq('provider', provider.toLowerCase())
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    if (!data) {
      throw new NotFoundException(`No token found for provider: ${provider}`);
    }

    const accessToken = this.decrypt(data.access_token);
    const refreshToken = data.refresh_token ? this.decrypt(data.refresh_token) : null;

    return {
      id: data.id,
      accessToken,
      refreshToken,
      expiresAt: data.expires_at,
      scope: data.scope,
      metadata: data.metadata
    };
  }

  async refreshToken(userId: string, provider: string): Promise<any> {
    const tokenData = await this.getToken(userId, provider);

    if (!tokenData.refreshToken) {
      throw new Error('No refresh token available');
    }

    switch (provider.toLowerCase()) {
      case 'meta':
        return this.refreshMetaToken(tokenData.refreshToken);
      case 'google':
        return this.refreshGoogleToken(tokenData.refreshToken);
      case 'bing':
        return this.refreshBingToken(tokenData.refreshToken);
      case 'linkedin':
        return this.refreshLinkedInToken(tokenData.refreshToken);
      default:
        throw new Error(`Unsupported provider: ${provider}`);
    }
  }

  private async refreshMetaToken(refreshToken: string) {
    return {
      accessToken: 'mock-refreshed-meta-token',
      expiresIn: 3600
    };
  }

  private async refreshGoogleToken(refreshToken: string) {
    return {
      accessToken: 'mock-refreshed-google-token',
      expiresIn: 3600
    };
  }

  private async refreshBingToken(refreshToken: string) {
    return {
      accessToken: 'mock-refreshed-bing-token',
      expiresIn: 3600
    };
  }

  private async refreshLinkedInToken(refreshToken: string) {
    return {
      accessToken: 'mock-refreshed-linkedin-token',
      expiresIn: 3600
    };
  }

  async isTokenExpired(userId: string, provider: string): Promise<boolean> {
    const { data } = await supabase
      .from('oauth_tokens')
      .select('expires_at')
      .eq('user_id', userId)
      .eq('provider', provider.toLowerCase())
      .maybeSingle();

    if (!data || !data.expires_at) {
      return true;
    }

    return new Date(data.expires_at) <= new Date();
  }

  async deleteToken(userId: string, provider: string) {
    const { error } = await supabase
      .from('oauth_tokens')
      .delete()
      .eq('user_id', userId)
      .eq('provider', provider.toLowerCase());

    if (error) {
      throw new Error(error.message);
    }

    return { message: 'Token deleted successfully' };
  }

  async getAllTokensForUser(userId: string) {
    const { data, error } = await supabase
      .from('oauth_tokens')
      .select('provider, expires_at, scope, created_at')
      .eq('user_id', userId);

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }
}
