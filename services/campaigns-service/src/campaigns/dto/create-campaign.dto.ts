import { ApiProperty } from '@nestjs/swagger';

export class CreateCampaignDto {
  @ApiProperty({ required: false })
  business_id?: string;

  @ApiProperty()
  ad_account_id: string;

  @ApiProperty({
    enum: ['META', 'GOOGLE', 'BING', 'LINKEDIN'],
    example: 'META'
  })
  platform: string;

  @ApiProperty({ example: 'Summer Sale Campaign 2024' })
  campaign_name: string;

  @ApiProperty({ required: false, example: 'CONVERSIONS' })
  objective?: string;

  @ApiProperty({ required: false, example: 100.00 })
  budget?: number;

  @ApiProperty({
    enum: ['daily', 'lifetime'],
    default: 'daily',
    required: false
  })
  budget_type?: string;

  @ApiProperty({ required: false })
  start_date?: string;

  @ApiProperty({ required: false })
  end_date?: string;

  @ApiProperty({ required: false })
  canonical_payload?: any;
}
