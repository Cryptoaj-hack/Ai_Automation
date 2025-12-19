import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { BingService } from './bing.service';

@ApiTags('bing-ads')
@Controller('bing')
export class BingController {
  constructor(private readonly bingService: BingService) {}

  @Post('createCampaign')
  @ApiOperation({ summary: 'Create campaign on Bing platform (mock)' })
  async createCampaign(@Body() body: any) {
    return this.bingService.createCampaign(body);
  }

  @Get('campaigns/:accountId')
  @ApiOperation({ summary: 'Get campaigns from Bing account (mock)' })
  async getCampaigns(@Param('accountId') accountId: string) {
    return this.bingService.getCampaigns(accountId);
  }

  @Post('validateToken')
  @ApiOperation({ summary: 'Validate Bing access token (mock)' })
  async validateToken(@Body() body: { accessToken: string }) {
    return this.bingService.validateToken(body.accessToken);
  }

  @Get('accounts')
  @ApiOperation({ summary: 'Get ad accounts from Bing (mock)' })
  async getAdAccounts(@Body() body: { accessToken: string }) {
    return this.bingService.getAdAccounts(body.accessToken);
  }
}
