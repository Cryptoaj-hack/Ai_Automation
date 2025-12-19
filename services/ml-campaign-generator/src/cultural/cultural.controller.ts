import { Controller, Post, Get, Body, Query } from '@nestjs/common';
import { CulturalService } from './cultural.service';

@Controller('cultural')
export class CulturalController {
  constructor(private readonly culturalService: CulturalService) {}

  @Post('analyze')
  async analyzeCulturalContext(@Body() request: any) {
    return this.culturalService.analyzeCulturalContext(request);
  }

  @Get('requirements')
  async getLanguageRequirements(@Query('language') language: string) {
    return this.culturalService.getLanguageRequirements(language);
  }

  @Post('insights/seed')
  async seedInsights() {
    await this.culturalService.seedCulturalInsights();
    return { success: true, message: 'Cultural insights seeded' };
  }

  @Post('insights')
  async addInsight(@Body() insight: any) {
    await this.culturalService.addCulturalInsight(insight);
    return { success: true };
  }
}
