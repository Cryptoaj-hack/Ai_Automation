import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CampaignsModule } from './campaigns/campaigns.module';
import { ABTestingModule } from './ab-testing/ab-testing.module';

@Module({
  imports: [CampaignsModule, ABTestingModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
