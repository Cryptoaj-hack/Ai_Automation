import { ApiProperty } from '@nestjs/swagger';

export class CreateAdAccountDto {
  @ApiProperty({ required: false })
  agency_id?: string;

  @ApiProperty({ required: false })
  business_id?: string;

  @ApiProperty({
    enum: ['META', 'GOOGLE', 'BING', 'LINKEDIN'],
    example: 'META'
  })
  platform: string;

  @ApiProperty({ example: 'My Meta Ads Account' })
  account_name: string;

  @ApiProperty({ example: 'act_123456789' })
  account_id: string;

  @ApiProperty({
    enum: ['active', 'inactive', 'pending', 'error'],
    default: 'active',
    required: false
  })
  status?: string;

  @ApiProperty({ required: false })
  metadata?: any;
}
