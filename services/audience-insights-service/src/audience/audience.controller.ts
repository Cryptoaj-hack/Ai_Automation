import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { AudienceService } from './audience.service';
import { OpportunityScoringService } from './opportunity-scoring.service';
import { SaturationDetectionService } from './saturation-detection.service';

@Controller('audience')
export class AudienceController {
  constructor(
    private readonly audienceService: AudienceService,
    private readonly opportunityScoringService: OpportunityScoringService,
    private readonly saturationDetectionService: SaturationDetectionService,
  ) {}

  @Get('explore')
  async exploreAudiences(
    @Query('workspaceId') workspaceId: string,
    @Query('platform') platform: string,
    @Query('filters') filters?: string,
  ) {
    const parsedFilters = filters ? JSON.parse(filters) : {};
    return this.audienceService.exploreAudiences(
      workspaceId,
      platform,
      parsedFilters,
    );
  }

  @Post('segments')
  async createSegment(@Body() createDto: any) {
    return this.audienceService.createSegment(createDto);
  }

  @Get('segments')
  async getSegments(
    @Query('workspaceId') workspaceId: string,
    @Query('platform') platform?: string,
  ) {
    return this.audienceService.getSegments(workspaceId, platform);
  }

  @Get('segments/:id')
  async getSegment(@Param('id') id: string) {
    return this.audienceService.getSegmentById(id);
  }

  @Put('segments/:id')
  async updateSegment(@Param('id') id: string, @Body() updateDto: any) {
    return this.audienceService.updateSegment(id, updateDto);
  }

  @Delete('segments/:id')
  async deleteSegment(@Param('id') id: string) {
    return this.audienceService.deleteSegment(id);
  }

  @Put('segments/:id/refresh')
  async refreshSegment(@Param('id') id: string) {
    return this.audienceService.refreshSegmentData(id);
  }

  @Get('opportunities')
  async getOpportunities(
    @Query('workspaceId') workspaceId: string,
    @Query('platform') platform?: string,
    @Query('minScore') minScore?: number,
  ) {
    return this.opportunityScoringService.getOpportunities(
      workspaceId,
      platform,
      minScore || 60,
    );
  }

  @Post('opportunities/calculate')
  async calculateOpportunityScore(@Body() calcDto: any) {
    return this.opportunityScoringService.calculateScore(
      calcDto.workspaceId,
      calcDto.platform,
      calcDto.audienceConfig,
    );
  }

  @Get('saturation/:segmentId')
  async getSaturationAnalysis(@Param('segmentId') segmentId: string) {
    return this.saturationDetectionService.analyzeSaturation(segmentId);
  }

  @Get('performance/:segmentId')
  async getSegmentPerformance(
    @Param('segmentId') segmentId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.audienceService.getPerformanceData(
      segmentId,
      startDate,
      endDate,
    );
  }
}
