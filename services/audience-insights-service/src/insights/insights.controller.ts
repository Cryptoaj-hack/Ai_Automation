import { Controller, Get, Query } from '@nestjs/common';
import { TrendsService } from './trends.service';
import { RecommendationsService } from './recommendations.service';

@Controller('insights')
export class InsightsController {
  constructor(
    private readonly trendsService: TrendsService,
    private readonly recommendationsService: RecommendationsService,
  ) {}

  @Get('trends')
  async getTrends(
    @Query('workspaceId') workspaceId: string,
    @Query('platform') platform?: string,
    @Query('trendType') trendType?: string,
  ) {
    return this.trendsService.getTrends(workspaceId, platform, trendType);
  }

  @Get('recommendations')
  async getRecommendations(
    @Query('workspaceId') workspaceId: string,
    @Query('platform') platform?: string,
  ) {
    return this.recommendationsService.getRecommendations(workspaceId, platform);
  }

  @Get('heatmap')
  async getHeatmap(
    @Query('workspaceId') workspaceId: string,
    @Query('platform') platform: string,
    @Query('type') type: string,
  ) {
    return this.trendsService.generateHeatmap(workspaceId, platform, type);
  }
}
