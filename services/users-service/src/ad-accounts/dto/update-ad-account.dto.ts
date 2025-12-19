import { ApiProperty } from '@nestjs/swagger';

export class UpdateAdAccountDto {
  @ApiProperty({ required: false })
  account_name?: string;

  @ApiProperty({ required: false })
  status?: string;

  @ApiProperty({ required: false })
  agency_id?: string;

  @ApiProperty({ required: false })
  business_id?: string;

  @ApiProperty({ required: false })
  metadata?: any;
}
