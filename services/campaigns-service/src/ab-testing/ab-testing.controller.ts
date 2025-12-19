import { Controller, Post, Get, Put, Body, Param, Query, Headers, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ABTestingService } from './ab-testing.service';

@ApiTags('ab-testing')
@Controller('ab-testing')
export class ABTestingController {
  constructor(private readonly abTestingService: ABTestingService) {}

  private extractHeaders(headers: any) {
    const workspaceId = headers['x-workspace-id'];
    const userId = headers['x-user-id'];
    if (!workspaceId || !userId) {
      throw new BadRequestException('Workspace ID and User ID required');
    }
    return { workspaceId, userId };
  }

  @Post()
  @ApiOperation({ summary: 'Create A/B test' })
  async create(@Headers() headers: any, @Body() body: any) {
    const { workspaceId, userId } = this.extractHeaders(headers);
    return this.abTestingService.createTest(workspaceId, userId, body);
  }

  @Get('workspace')
  @ApiOperation({ summary: 'Get workspace A/B tests' })
  async getByWorkspace(@Headers() headers: any) {
    const { workspaceId } = this.extractHeaders(headers);
    return this.abTestingService.getTestsByWorkspace(workspaceId);
  }

  @Get('campaign/:campaignId')
  @ApiOperation({ summary: 'Get campaign A/B tests' })
  async getByCampaign(@Param('campaignId') campaignId: string) {
    return this.abTestingService.getTestsByCampaign(campaignId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get A/B test details' })
  async get(@Param('id') id: string) {
    return this.abTestingService.getTest(id);
  }

  @Get(':id/performance')
  @ApiOperation({ summary: 'Get test performance' })
  async getPerformance(@Param('id') id: string) {
    return this.abTestingService.getTestPerformance(id);
  }

  @Post(':id/evaluate')
  @ApiOperation({ summary: 'Evaluate winner' })
  async evaluateWinner(@Param('id') id: string) {
    return this.abTestingService.evaluateWinner(id);
  }

  @Put(':id/pause')
  @ApiOperation({ summary: 'Pause test' })
  async pause(@Param('id') id: string) {
    return this.abTestingService.pauseTest(id);
  }

  @Put(':id/resume')
  @ApiOperation({ summary: 'Resume test' })
  async resume(@Param('id') id: string) {
    return this.abTestingService.resumeTest(id);
  }

  @Post('variants/:variantId/metrics')
  @ApiOperation({ summary: 'Update variant metrics' })
  async updateMetrics(
    @Param('variantId') variantId: string,
    @Body() body: { date: string; metrics: any }
  ) {
    return this.abTestingService.updateMetrics(variantId, body.date, body.metrics);
  }

  @Get('variants/:variantId/metrics')
  @ApiOperation({ summary: 'Get variant metrics' })
  async getMetrics(
    @Param('variantId') variantId: string,
    @Query('from') dateFrom?: string,
    @Query('to') dateTo?: string
  ) {
    return this.abTestingService.getVariantMetrics(variantId, dateFrom, dateTo);
  }
}
