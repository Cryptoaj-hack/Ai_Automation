import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AudienceModule } from './audience/audience.module';
import { InsightsModule } from './insights/insights.module';
import { RealtimeModule } from './realtime/realtime.module';
import { ConnectorsModule } from './connectors/connectors.module';

@Module({
  imports: [
    AudienceModule,
    InsightsModule,
    RealtimeModule,
    ConnectorsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
