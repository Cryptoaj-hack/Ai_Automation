import { Module } from '@nestjs/common';
import { DashboardAISettingsController } from './dashboard-ai-settings.controller';
import { DashboardAISettingsService } from './dashboard-ai-settings.service';

@Module({
  controllers: [DashboardAISettingsController],
  providers: [DashboardAISettingsService],
  exports: [DashboardAISettingsService]
})
export class DashboardAISettingsModule {}
