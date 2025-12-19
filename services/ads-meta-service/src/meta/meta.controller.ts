import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MetaService } from './meta.service';

@ApiTags('meta-ads')
@Controller('meta')
export class MetaController {
  constructor(private readonly metaService: MetaService) {}

  @Post('createCampaign')
  @ApiOperation({ summary: 'Create campaign on Meta platform' })
  async createCampaign(@Body() body: any) {
    return this.metaService.createCampaign(body);
  }

  @Post('createAdSet')
  @ApiOperation({ summary: 'Create ad set on Meta platform' })
  async createAdSet(@Body() body: any) {
    return this.metaService.createAdSet(body);
  }

  @Post('createAdCreative')
  @ApiOperation({ summary: 'Create ad creative on Meta platform' })
  async createAdCreative(@Body() body: any) {
    return this.metaService.createAdCreative(body);
  }

  @Post('publishCampaign')
  @ApiOperation({ summary: 'Publish (activate) campaign' })
  async publishCampaign(@Body() body: any) {
    return this.metaService.publishCampaign(body);
  }

  @Post('pauseCampaign')
  @ApiOperation({ summary: 'Pause campaign' })
  async pauseCampaign(@Body() body: any) {
    return this.metaService.pauseCampaign(body);
  }

  @Post('resumeCampaign')
  @ApiOperation({ summary: 'Resume paused campaign' })
  async resumeCampaign(@Body() body: any) {
    return this.metaService.resumeCampaign(body);
  }

  @Get('insights/:campaignId')
  @ApiOperation({ summary: 'Get campaign insights' })
  async getCampaignInsights(@Param('campaignId') campaignId: string, @Body() body: { accessToken: string }) {
    return this.metaService.getCampaignInsights(campaignId, body.accessToken);
  }

  @Get('campaigns/:accountId')
  @ApiOperation({ summary: 'Get campaigns from Meta account' })
  async getCampaigns(@Param('accountId') accountId: string, @Body() body: { accessToken: string }) {
    return this.metaService.getCampaigns(accountId, body.accessToken);
  }

  @Post('validateToken')
  @ApiOperation({ summary: 'Validate Meta access token' })
  async validateToken(@Body() body: { accessToken: string }) {
    return this.metaService.validateToken(body.accessToken);
  }

  @Post('accounts')
  @ApiOperation({ summary: 'Get ad accounts from Meta' })
  async getAdAccounts(@Body() body: { accessToken: string }) {
    return this.metaService.getAdAccounts(body.accessToken);
  }
}
