import { Injectable, BadRequestException } from '@nestjs/common';

interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
}

@Injectable()
export class GoogleService {
  private readonly apiVersion = 'v14';
  private readonly baseUrl = 'https://googleads.googleapis.com/v14';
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
        throw new Error(error.error?.message || 'Request failed');
      }

      return await response.json();
    } catch (error) {
      if (retries < this.retryConfig.maxRetries) {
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

  async createCampaign(campaignData: any): Promise<any> {
    const { accessToken, customerId, name, budget, biddingStrategy } = campaignData;

    if (!accessToken || !customerId) {
      throw new BadRequestException('Missing required parameters');
    }

    const url = `${this.baseUrl}/customers/${customerId}/campaigns:mutate`;

    const operation = {
      create: {
        name,
        status: 'PAUSED',
        advertisingChannelType: 'SEARCH',
        campaignBudget: {
          amountMicros: (budget || 100) * 1000000
        },
        biddingStrategyType: biddingStrategy || 'MAXIMIZE_CONVERSIONS'
      }
    };

    const result = await this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'developer-token': process.env.GOOGLE_DEVELOPER_TOKEN || ''
      },
      body: JSON.stringify({ operations: [operation] })
    });

    return {
      success: true,
      platform: 'GOOGLE',
      platformCampaignId: result.results?.[0]?.resourceName,
      status: 'PAUSED',
      response: result
    };
  }

  async createAdGroup(adGroupData: any): Promise<any> {
    const { accessToken, customerId, campaignId, name, cpcBidMicros } = adGroupData;

    const url = `${this.baseUrl}/customers/${customerId}/adGroups:mutate`;

    const operation = {
      create: {
        name,
        campaign: campaignId,
        status: 'ENABLED',
        type: 'SEARCH_STANDARD',
        cpcBidMicros: cpcBidMicros || 1000000
      }
    };

    const result = await this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'developer-token': process.env.GOOGLE_DEVELOPER_TOKEN || ''
      },
      body: JSON.stringify({ operations: [operation] })
    });

    return {
      success: true,
      platform: 'GOOGLE',
      platformAdGroupId: result.results?.[0]?.resourceName,
      response: result
    };
  }

  async createAd(adData: any): Promise<any> {
    const { accessToken, customerId, adGroupId, headlines, descriptions, finalUrls } = adData;

    const url = `${this.baseUrl}/customers/${customerId}/adGroupAds:mutate`;

    const operation = {
      create: {
        adGroup: adGroupId,
        status: 'ENABLED',
        ad: {
          responsiveSearchAd: {
            headlines: headlines || [{ text: 'Default Headline' }],
            descriptions: descriptions || [{ text: 'Default Description' }],
            path1: '',
            path2: ''
          },
          finalUrls: finalUrls || ['https://example.com']
        }
      }
    };

    const result = await this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'developer-token': process.env.GOOGLE_DEVELOPER_TOKEN || ''
      },
      body: JSON.stringify({ operations: [operation] })
    });

    return {
      success: true,
      platform: 'GOOGLE',
      platformAdId: result.results?.[0]?.resourceName,
      response: result
    };
  }

  async publishCampaign(publishData: any): Promise<any> {
    const { accessToken, customerId, campaignId } = publishData;

    const url = `${this.baseUrl}/customers/${customerId}/campaigns:mutate`;

    const operation = {
      update: {
        resourceName: campaignId,
        status: 'ENABLED'
      },
      updateMask: 'status'
    };

    const result = await this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'developer-token': process.env.GOOGLE_DEVELOPER_TOKEN || ''
      },
      body: JSON.stringify({ operations: [operation] })
    });

    return {
      success: true,
      platform: 'GOOGLE',
      platformCampaignId: campaignId,
      status: 'ENABLED',
      response: result
    };
  }

  async pauseCampaign(pauseData: any): Promise<any> {
    const { accessToken, customerId, campaignId } = pauseData;

    const url = `${this.baseUrl}/customers/${customerId}/campaigns:mutate`;

    const operation = {
      update: {
        resourceName: campaignId,
        status: 'PAUSED'
      },
      updateMask: 'status'
    };

    const result = await this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'developer-token': process.env.GOOGLE_DEVELOPER_TOKEN || ''
      },
      body: JSON.stringify({ operations: [operation] })
    });

    return {
      success: true,
      platform: 'GOOGLE',
      platformCampaignId: campaignId,
      status: 'PAUSED',
      response: result
    };
  }

  async resumeCampaign(resumeData: any): Promise<any> {
    return this.publishCampaign(resumeData);
  }

  async getCampaigns(customerId: string, accessToken: string): Promise<any> {
    const url = `${this.baseUrl}/customers/${customerId}/googleAds:searchStream`;

    const query = `
      SELECT campaign.id, campaign.name, campaign.status,
             campaign.advertising_channel_type,
             campaign_budget.amount_micros
      FROM campaign
      WHERE campaign.status != 'REMOVED'
    `;

    const result = await this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'developer-token': process.env.GOOGLE_DEVELOPER_TOKEN || ''
      },
      body: JSON.stringify({ query })
    });

    return {
      success: true,
      platform: 'GOOGLE',
      campaigns: result.results || []
    };
  }

  async getCampaignMetrics(customerId: string, campaignId: string, accessToken: string): Promise<any> {
    const url = `${this.baseUrl}/customers/${customerId}/googleAds:searchStream`;

    const query = `
      SELECT campaign.id, metrics.impressions, metrics.clicks,
             metrics.cost_micros, metrics.conversions,
             metrics.cost_per_conversion, metrics.average_cpc
      FROM campaign
      WHERE campaign.resource_name = '${campaignId}'
    `;

    const result = await this.makeRequest(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'developer-token': process.env.GOOGLE_DEVELOPER_TOKEN || ''
      },
      body: JSON.stringify({ query })
    });

    return {
      success: true,
      platform: 'GOOGLE',
      metrics: result.results?.[0]?.metrics || {}
    };
  }

  async validateToken(accessToken: string): Promise<any> {
    const url = 'https://www.googleapis.com/oauth2/v3/userinfo';

    try {
      const result = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (!result.ok) {
        throw new Error('Invalid token');
      }

      const data = await result.json();

      return {
        valid: true,
        platform: 'GOOGLE',
        user: data
      };
    } catch (error) {
      return {
        valid: false,
        platform: 'GOOGLE',
        error: error.message
      };
    }
  }

  async getAdAccounts(accessToken: string): Promise<any> {
    const url = 'https://googleads.googleapis.com/v14/customers:listAccessibleCustomers';

    const result = await this.makeRequest(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'developer-token': process.env.GOOGLE_DEVELOPER_TOKEN || ''
      }
    });

    return {
      success: true,
      platform: 'GOOGLE',
      accounts: result.resourceNames || []
    };
  }
}
