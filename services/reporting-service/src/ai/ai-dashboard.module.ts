import { Module } from '@nestjs/common';
import { AIDashboardController } from './ai-dashboard.controller';
import { AIDashboardService } from './ai-dashboard.service';
import { AIInsightsController } from './ai-insights.controller';

@Module({
  controllers: [AIDashboardController, AIInsightsController],
  providers: [AIDashboardService],
  exports: [AIDashboardService]
})
export class AIDashboardModule {}
