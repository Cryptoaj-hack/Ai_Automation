import { ApiProperty } from '@nestjs/swagger';

export class UpdateCampaignDto {
  @ApiProperty({ required: false })
  campaign_name?: string;

  @ApiProperty({ required: false })
  objective?: string;

  @ApiProperty({ required: false })
  budget?: number;

  @ApiProperty({ required: false })
  budget_type?: string;

  @ApiProperty({ required: false })
  start_date?: string;

  @ApiProperty({ required: false })
  end_date?: string;

  @ApiProperty({ required: false })
  status?: string;

  @ApiProperty({ required: false })
  canonical_payload?: any;
}
