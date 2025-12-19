import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { AIDashboardService } from './ai-dashboard.service';

interface GenerateInsightsDto {
  metrics: Record<string, any>;
  workspace_id: string;
  campaigns?: any[];
  time_range?: string;
}

@Controller('ai-insights')
export class AIInsightsController {
  constructor(private readonly aiDashboard: AIDashboardService) {}

  @Post('generate')
  async generate(@Body() payload: GenerateInsightsDto) {
    const response = await this.aiDashboard.summarizeDashboard(payload);

    return {
      timestamp: new Date().toISOString(),
      workspace_id: payload.workspace_id,
      time_range: payload.time_range || 'last_30_days',
      insights: response,
      metrics_analyzed: Object.keys(payload.metrics).length
    };
  }

  @Get('latest')
  async getLatest(@Query('workspace_id') workspaceId: string) {
    const history = await this.aiDashboard.getInsightsHistory(workspaceId);

    if (history.insights.length === 0) {
      return {
        timestamp: new Date().toISOString(),
        workspace_id: workspaceId,
        insights: {
          summary: 'No insights available yet. Generate insights by viewing your dashboard.',
          opportunities: [],
          warnings: [],
          risks: []
        }
      };
    }

    return history.insights[0];
  }

  @Get('feed')
  async getFeed(
    @Query('workspace_id') workspaceId: string,
    @Query('limit') limit: string = '10'
  ) {
    const history = await this.aiDashboard.getInsightsHistory(workspaceId);

    return {
      insights: history.insights.slice(0, parseInt(limit)),
      total: history.insights.length
    };
  }
}
