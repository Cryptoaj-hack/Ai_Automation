import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { GoogleService } from './google.service';

@ApiTags('google-ads')
@Controller('google')
export class GoogleController {
  constructor(private readonly googleService: GoogleService) {}

  @Post('createCampaign')
  @ApiOperation({ summary: 'Create campaign on Google platform' })
  async createCampaign(@Body() body: any) {
    return this.googleService.createCampaign(body);
  }

  @Post('createAdGroup')
  @ApiOperation({ summary: 'Create ad group on Google platform' })
  async createAdGroup(@Body() body: any) {
    return this.googleService.createAdGroup(body);
  }

  @Post('createAd')
  @ApiOperation({ summary: 'Create ad on Google platform' })
  async createAd(@Body() body: any) {
    return this.googleService.createAd(body);
  }

  @Post('publishCampaign')
  @ApiOperation({ summary: 'Publish (activate) campaign' })
  async publishCampaign(@Body() body: any) {
    return this.googleService.publishCampaign(body);
  }

  @Post('pauseCampaign')
  @ApiOperation({ summary: 'Pause campaign' })
  async pauseCampaign(@Body() body: any) {
    return this.googleService.pauseCampaign(body);
  }

  @Post('resumeCampaign')
  @ApiOperation({ summary: 'Resume paused campaign' })
  async resumeCampaign(@Body() body: any) {
    return this.googleService.resumeCampaign(body);
  }

  @Post('campaigns/:customerId')
  @ApiOperation({ summary: 'Get campaigns from Google account' })
  async getCampaigns(@Param('customerId') customerId: string, @Body() body: { accessToken: string }) {
    return this.googleService.getCampaigns(customerId, body.accessToken);
  }

  @Post('metrics/:customerId/:campaignId')
  @ApiOperation({ summary: 'Get campaign metrics' })
  async getCampaignMetrics(@Param('customerId') customerId: string, @Param('campaignId') campaignId: string, @Body() body: { accessToken: string }) {
    return this.googleService.getCampaignMetrics(customerId, campaignId, body.accessToken);
  }

  @Post('validateToken')
  @ApiOperation({ summary: 'Validate Google access token' })
  async validateToken(@Body() body: { accessToken: string }) {
    return this.googleService.validateToken(body.accessToken);
  }

  @Post('accounts')
  @ApiOperation({ summary: 'Get ad accounts from Google' })
  async getAdAccounts(@Body() body: { accessToken: string }) {
    return this.googleService.getAdAccounts(body.accessToken);
  }
}
