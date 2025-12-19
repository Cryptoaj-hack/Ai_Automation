import { Injectable } from '@nestjs/common';

@Injectable()
export class BingService {
  async createCampaign(campaignData: any) {
    return {
      success: true,
      platform: 'BING',
      platformCampaignId: `bing_campaign_${Date.now()}`,
      status: 'ACTIVE',
      message: 'Mock campaign created on Bing',
      data: {
        ...campaignData,
        id: `bing_campaign_${Date.now()}`,
        status: 'ACTIVE',
        effective_status: 'ACTIVE'
      }
    };
  }

  async getCampaigns(accountId: string) {
    return {
      success: true,
      platform: 'BING',
      campaigns: [
        {
          id: 'mock_bing_campaign_1',
          name: 'Sample Bing Campaign',
          status: 'ACTIVE',
          objective: 'CONVERSIONS',
          daily_budget: '10000'
        }
      ]
    };
  }

  async validateToken(accessToken: string) {
    return {
      valid: true,
      platform: 'BING',
      expiresIn: 3600,
      scopes: ['ads_management', 'ads_read']
    };
  }

  async getAdAccounts(accessToken: string) {
    return {
      success: true,
      platform: 'BING',
      accounts: [
        {
          id: 'act_123456789',
          name: 'Demo Bing Ad Account',
          account_status: 1,
          currency: 'USD'
        },
        {
          id: 'act_987654321',
          name: 'Demo Bing Ad Account 2',
          account_status: 1,
          currency: 'USD'
        }
      ]
    };
  }
}
