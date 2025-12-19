import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AIDashboardModule } from './ai/ai-dashboard.module';
import { DashboardAISettingsModule } from './dashboard-ai/dashboard-ai-settings.module';

@Module({
  imports: [AIDashboardModule, DashboardAISettingsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
