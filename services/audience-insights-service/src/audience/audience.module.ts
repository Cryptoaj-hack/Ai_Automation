import { Module } from '@nestjs/common';
import { AudienceController } from './audience.controller';
import { AudienceService } from './audience.service';
import { OpportunityScoringService } from './opportunity-scoring.service';
import { SaturationDetectionService } from './saturation-detection.service';

@Module({
  controllers: [AudienceController],
  providers: [
    AudienceService,
    OpportunityScoringService,
    SaturationDetectionService,
  ],
  exports: [AudienceService],
})
export class AudienceModule {}
