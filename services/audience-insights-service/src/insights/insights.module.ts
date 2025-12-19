import { Module } from '@nestjs/common';
import { InsightsController } from './insights.controller';
import { InsightsService } from './insights.service';
import { TrendsService } from './trends.service';
import { RecommendationsService } from './recommendations.service';

@Module({
  controllers: [InsightsController],
  providers: [InsightsService, TrendsService, RecommendationsService],
  exports: [InsightsService],
})
export class InsightsModule {}
