import { Injectable, BadRequestException } from '@nestjs/common';
import { supabase } from '../config/supabase.config';

@Injectable()
export class PublishingService {
  private readonly maxRetries = 3;
  private readonly adsServiceUrls = {
    META: process.env.META_ADS_SERVICE_URL || 'http://localhost:3004',
    GOOGLE: process.env.GOOGLE_ADS_SERVICE_URL || 'http://localhost:3005',
    BING: process.env.BING_ADS_SERVICE_URL || 'http://localhost:3006',
    LINKEDIN: process.env.LINKEDIN_ADS_SERVICE_URL || 'http://localhost:3007'
  };

  async publishCampaign(campaignId: string, userId: string): Promise<any> {
    const { data: campaign, error } = await supabase
      .from('campaigns')
      .select(`
        *,
        ad_accounts (
          id,
          platform,
          account_id,
          user_id
        )
      `)
      .eq('id', campaignId)
      .eq('user_id', userId)
      .single();

    if (error || !campaign) {
      throw new BadRequestException('Campaign not found');
    }

    if (campaign.status !== 'draft' && campaign.status !== 'paused') {
      throw new BadRequestException(`Campaign cannot be published from status: ${campaign.status}`);
    }

    try {
      await this.updateCampaignStatus(campaignId, 'pending');

      const { data: token } = await supabase
        .from('oauth_tokens')
        .select('access_token, encrypted_token')
        .eq('user_id', userId)
        .eq('provider', campaign.platform.toLowerCase())
        .single();

      if (!token) {
        throw new Error('OAuth token not found');
      }

      const platformPayload = this.buildPlatformPayload(campaign, token.access_token);

      const result = await this.sendToAdsService(campaign.platform, platformPayload);

      await this.storePlatformMapping(campaignId, campaign.platform, result.platformCampaignId, result.response);

      await this.updateCampaignStatus(campaignId, 'published');

      return {
        success: true,
        campaignId,
        platformCampaignId: result.platformCampaignId,
        status: 'published'
      };
    } catch (error) {
      await this.logPublishingError(campaignId, error.message);
      await this.updateCampaignStatus(campaignId, 'error');
      throw error;
    }
  }

  private buildPlatformPayload(campaign: any, accessToken: string): any {
    const basePayload = {
      accessToken,
      name: campaign.campaign_name,
      objective: campaign.objective,
      budget: campaign.budget,
      budgetType: campaign.budget_type
    };

    switch (campaign.platform) {
      case 'META':
        return {
          ...basePayload,
          adAccountId: campaign.ad_accounts.account_id,
          daily_budget: campaign.budget_type === 'daily' ? campaign.budget : undefined,
          lifetime_budget: campaign.budget_type === 'lifetime' ? campaign.budget : undefined,
          status: 'PAUSED'
        };

      case 'GOOGLE':
        return {
          ...basePayload,
          customerId: campaign.ad_accounts.account_id,
          biddingStrategy: 'MAXIMIZE_CONVERSIONS'
        };

      case 'BING':
        return {
          ...basePayload,
          accountId: campaign.ad_accounts.account_id,
          budgetType: campaign.budget_type === 'daily' ? 'DailyBudgetStandard' : 'MonthlyBudgetSpendUntilDepleted'
        };

      case 'LINKEDIN':
        return {
          ...basePayload,
          accountId: campaign.ad_accounts.account_id,
          costType: 'CPM'
        };

      default:
        throw new Error(`Unsupported platform: ${campaign.platform}`);
    }
  }

  private async sendToAdsService(platform: string, payload: any, retries = 0): Promise<any> {
    const serviceUrl = this.adsServiceUrls[platform];
    if (!serviceUrl) {
      throw new Error(`Service URL not configured for platform: ${platform}`);
    }

    try {
      const response = await fetch(`${serviceUrl}/${platform.toLowerCase()}/createCampaign`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(error.message || 'API request failed');
      }

      return await response.json();
    } catch (error) {
      if (retries < this.maxRetries) {
        const delay = Math.pow(2, retries) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.sendToAdsService(platform, payload, retries + 1);
      }
      throw error;
    }
  }

  private async storePlatformMapping(campaignId: string, platform: string, platformCampaignId: string, response: any): Promise<void> {
    const { error } = await supabase
      .from('platform_campaign_maps')
      .insert({
        campaign_id: campaignId,
        platform,
        platform_campaign_id: platformCampaignId,
        status: 'active',
        response_payload: response
      });

    if (error) {
      console.error('Failed to store platform mapping:', error);
    }
  }

  private async updateCampaignStatus(campaignId: string, status: string): Promise<void> {
    const { error } = await supabase
      .from('campaigns')
      .update({ status })
      .eq('id', campaignId);

    if (error) {
      console.error('Failed to update campaign status:', error);
    }
  }

  private async logPublishingError(campaignId: string, errorMessage: string): Promise<void> {
    const { error } = await supabase
      .from('publishing_logs')
      .insert({
        campaign_id: campaignId,
        event_type: 'error',
        message: errorMessage,
        timestamp: new Date().toISOString()
      });

    if (error) {
      console.error('Failed to log publishing error:', error);
    }
  }

  async pauseCampaign(campaignId: string, userId: string): Promise<any> {
    const { data: campaign } = await supabase
      .from('campaigns')
      .select('*, ad_accounts(*)')
      .eq('id', campaignId)
      .eq('user_id', userId)
      .single();

    if (!campaign) {
      throw new BadRequestException('Campaign not found');
    }

    const { data: mapping } = await supabase
      .from('platform_campaign_maps')
      .select('*')
      .eq('campaign_id', campaignId)
      .single();

    if (!mapping) {
      throw new BadRequestException('Platform mapping not found');
    }

    const { data: token } = await supabase
      .from('oauth_tokens')
      .select('access_token')
      .eq('user_id', userId)
      .eq('provider', campaign.platform.toLowerCase())
      .single();

    const serviceUrl = this.adsServiceUrls[campaign.platform];
    const response = await fetch(`${serviceUrl}/${campaign.platform.toLowerCase()}/pauseCampaign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accessToken: token.access_token,
        campaignId: mapping.platform_campaign_id,
        accountId: campaign.ad_accounts.account_id,
        customerId: campaign.ad_accounts.account_id
      })
    });

    if (response.ok) {
      await this.updateCampaignStatus(campaignId, 'paused');
      return { success: true, status: 'paused' };
    }

    throw new Error('Failed to pause campaign');
  }

  async resumeCampaign(campaignId: string, userId: string): Promise<any> {
    const { data: campaign } = await supabase
      .from('campaigns')
      .select('*, ad_accounts(*)')
      .eq('id', campaignId)
      .eq('user_id', userId)
      .single();

    if (!campaign) {
      throw new BadRequestException('Campaign not found');
    }

    const { data: mapping } = await supabase
      .from('platform_campaign_maps')
      .select('*')
      .eq('campaign_id', campaignId)
      .single();

    const { data: token } = await supabase
      .from('oauth_tokens')
      .select('access_token')
      .eq('user_id', userId)
      .eq('provider', campaign.platform.toLowerCase())
      .single();

    const serviceUrl = this.adsServiceUrls[campaign.platform];
    const response = await fetch(`${serviceUrl}/${campaign.platform.toLowerCase()}/publishCampaign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accessToken: token.access_token,
        campaignId: mapping.platform_campaign_id,
        accountId: campaign.ad_accounts.account_id,
        customerId: campaign.ad_accounts.account_id
      })
    });

    if (response.ok) {
      await this.updateCampaignStatus(campaignId, 'published');
      return { success: true, status: 'published' };
    }

    throw new Error('Failed to resume campaign');
  }
}
