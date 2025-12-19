import { Injectable, BadRequestException } from '@nestjs/common';

interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
}

@Injectable()
export class MetaService {
  private readonly apiVersion = 'v18.0';
  private readonly baseUrl = `https://graph.facebook.com/${this.apiVersion}`;
  private readonly retryConfig: RetryConfig = {
    maxRetries: 3,
    baseDelay: 1000,
    maxDelay: 10000
  };

  private async makeRequest(url: string, options: RequestInit, retries = 0): Promise<any> {
    try {
      const response = await fetch(url, options);

      if (response.status === 429) {
        if (retries < this.retryConfig.maxRetries) {
          const delay = Math.min(
            this.retryConfig.baseDelay * Math.pow(2, retries),
            this.retryConfig.maxDelay
          );
          await new Promise(resolve => setTimeout(resolve, delay));
          return this.makeRequest(url, options, retries + 1);
        }
        throw new Error('Rate limit exceeded');
      }

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: response.statusText }));
        throw new Error(error.error?.message || error.error || 'Request failed');
      }

      return await response.json();
    } catch (error) {
      if (retries < this.retryConfig.maxRetries && this.isRetryableError(error)) {
        const delay = Math.min(
          this.retryConfig.baseDelay * Math.pow(2, retries),
          this.retryConfig.maxDelay
        );
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.makeRequest(url, options, retries + 1);
      }
      throw error;
    }
  }

  private isRetryableError(error: any): boolean {
    const retryableCodes = ['ETIMEDOUT', 'ECONNRESET', 'ENOTFOUND', 'EAI_AGAIN'];
    return retryableCodes.includes(error.code) || error.message?.includes('timeout');
  }

  async createCampaign(campaignData: any): Promise<any> {
    const { accessToken, adAccountId, name, objective, status, special_ad_categories, daily_budget, lifetime_budget } = campaignData;

    if (!accessToken || !adAccountId) {
      throw new BadRequestException('Missing required parameters');
    }

    const url = `${this.baseUrl}/act_${adAccountId}/campaigns`;

    const params: any = {
      name,
      objective: objective || 'OUTCOME_TRAFFIC',
      status: status || 'PAUSED',
      access_token: accessToken
    };

    if (special_ad_categories) {
      params.special_ad_categories = JSON.stringify(special_ad_categories);
    }

    if (daily_budget) {
      params.daily_budget = daily_budget * 100;
    }

    if (lifetime_budget) {
      params.lifetime_budget = lifetime_budget * 100;
    }

    const body = new URLSearchParams(params).toString();

    const result = await this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body
    });

    return {
      success: true,
      platform: 'META',
      platformCampaignId: result.id,
      status: status || 'PAUSED',
      response: result
    };
  }

  async createAdSet(adSetData: any): Promise<any> {
    const { accessToken, adAccountId, campaignId, name, optimization_goal, billing_event, bid_amount, daily_budget, targeting } = adSetData;

    const url = `${this.baseUrl}/act_${adAccountId}/adsets`;

    const params: any = {
      name,
      campaign_id: campaignId,
      optimization_goal: optimization_goal || 'LINK_CLICKS',
      billing_event: billing_event || 'IMPRESSIONS',
      status: 'PAUSED',
      access_token: accessToken
    };

    if (bid_amount) {
      params.bid_amount = bid_amount * 100;
    }

    if (daily_budget) {
      params.daily_budget = daily_budget * 100;
    }

    if (targeting) {
      params.targeting = JSON.stringify(targeting);
    }

    const body = new URLSearchParams(params).toString();

    const result = await this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body
    });

    return {
      success: true,
      platform: 'META',
      platformAdSetId: result.id,
      response: result
    };
  }

  async createAdCreative(creativeData: any): Promise<any> {
    const { accessToken, adAccountId, name, object_story_spec, degrees_of_freedom_spec } = creativeData;

    const url = `${this.baseUrl}/act_${adAccountId}/adcreatives`;

    const params: any = {
      name,
      access_token: accessToken
    };

    if (object_story_spec) {
      params.object_story_spec = JSON.stringify(object_story_spec);
    }

    if (degrees_of_freedom_spec) {
      params.degrees_of_freedom_spec = JSON.stringify(degrees_of_freedom_spec);
    }

    const body = new URLSearchParams(params).toString();

    const result = await this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body
    });

    return {
      success: true,
      platform: 'META',
      platformCreativeId: result.id,
      response: result
    };
  }

  async publishCampaign(publishData: any): Promise<any> {
    const { accessToken, campaignId } = publishData;

    const url = `${this.baseUrl}/${campaignId}`;

    const params = {
      status: 'ACTIVE',
      access_token: accessToken
    };

    const body = new URLSearchParams(params).toString();

    const result = await this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body
    });

    return {
      success: true,
      platform: 'META',
      platformCampaignId: campaignId,
      status: 'ACTIVE',
      response: result
    };
  }

  async pauseCampaign(pauseData: any): Promise<any> {
    const { accessToken, campaignId } = pauseData;

    const url = `${this.baseUrl}/${campaignId}`;

    const params = {
      status: 'PAUSED',
      access_token: accessToken
    };

    const body = new URLSearchParams(params).toString();

    const result = await this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body
    });

    return {
      success: true,
      platform: 'META',
      platformCampaignId: campaignId,
      status: 'PAUSED',
      response: result
    };
  }

  async resumeCampaign(resumeData: any): Promise<any> {
    return this.publishCampaign(resumeData);
  }

  async getCampaigns(accountId: string, accessToken: string): Promise<any> {
    const url = `${this.baseUrl}/act_${accountId}/campaigns`;

    const params = new URLSearchParams({
      fields: 'id,name,status,objective,daily_budget,lifetime_budget,created_time,updated_time',
      access_token: accessToken
    });

    const result = await this.makeRequest(`${url}?${params.toString()}`, {
      method: 'GET'
    });

    return {
      success: true,
      platform: 'META',
      campaigns: result.data || []
    };
  }

  async getCampaignInsights(campaignId: string, accessToken: string): Promise<any> {
    const url = `${this.baseUrl}/${campaignId}/insights`;

    const params = new URLSearchParams({
      fields: 'impressions,clicks,spend,cpc,cpm,reach,actions,conversions',
      access_token: accessToken
    });

    const result = await this.makeRequest(`${url}?${params.toString()}`, {
      method: 'GET'
    });

    return {
      success: true,
      platform: 'META',
      insights: result.data?.[0] || {}
    };
  }

  async validateToken(accessToken: string): Promise<any> {
    const url = `${this.baseUrl}/me`;

    const params = new URLSearchParams({
      access_token: accessToken,
      fields: 'id,name'
    });

    try {
      const result = await this.makeRequest(`${url}?${params.toString()}`, {
        method: 'GET'
      });

      return {
        valid: true,
        platform: 'META',
        user: result
      };
    } catch (error) {
      return {
        valid: false,
        platform: 'META',
        error: error.message
      };
    }
  }

  async getAdAccounts(accessToken: string): Promise<any> {
    const url = `${this.baseUrl}/me/adaccounts`;

    const params = new URLSearchParams({
      fields: 'id,name,account_status,currency,timezone_name',
      access_token: accessToken
    });

    const result = await this.makeRequest(`${url}?${params.toString()}`, {
      method: 'GET'
    });

    return {
      success: true,
      platform: 'META',
      accounts: result.data || []
    };
  }
}
