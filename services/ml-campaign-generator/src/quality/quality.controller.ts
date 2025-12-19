import { Controller, Post, Get, Body, Param, Query } from '@nestjs/common';
import { QualityService } from './quality.service';

@Controller('quality')
export class QualityController {
  constructor(private readonly qualityService: QualityService) {}

  @Post('score')
  async scoreVariant(@Body() request: any) {
    return this.qualityService.scoreVariant(request);
  }

  @Post('batch-score')
  async batchScore(@Body() body: { workspaceId: string; variantIds: string[] }) {
    return this.qualityService.batchScoreVariants(body.workspaceId, body.variantIds);
  }

  @Get('variant/:id')
  async getVariantScores(@Param('id') id: string) {
    return this.qualityService.getQualityScores(id);
  }

  @Get('workspace/:id/stats')
  async getWorkspaceStats(@Param('id') id: string) {
    return this.qualityService.getWorkspaceQualityStats(id);
  }
}
