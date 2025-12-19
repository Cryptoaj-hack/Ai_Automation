import { Controller, Post, Get, Body, Query, Param, Put } from '@nestjs/common';
import { GeneratorService } from './generator.service';

@Controller('generator')
export class GeneratorController {
  constructor(private readonly generatorService: GeneratorService) {}

  @Post('generate')
  async generateCampaigns(@Body() request: any) {
    return this.generatorService.generateMultiLanguageCampaigns(request);
  }

  @Get('languages')
  async getSupportedLanguages() {
    return this.generatorService.getSupportedLanguages();
  }

  @Get('variants')
  async getVariants(@Query() query: any) {
    return this.generatorService.getVariantsByWorkspace(
      query.workspaceId,
      query,
    );
  }

  @Put('variants/:id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: string; reviewerId?: string },
  ) {
    await this.generatorService.updateVariantStatus(
      id,
      body.status,
      body.reviewerId,
    );
    return { success: true };
  }
}
