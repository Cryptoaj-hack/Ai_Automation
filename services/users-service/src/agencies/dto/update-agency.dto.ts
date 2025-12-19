import { ApiProperty } from '@nestjs/swagger';

export class UpdateAgencyDto {
  @ApiProperty({ required: false })
  name?: string;

  @ApiProperty({ required: false })
  logo_url?: string;

  @ApiProperty({ required: false })
  website?: string;

  @ApiProperty({ required: false })
  status?: string;

  @ApiProperty({ required: false })
  settings?: any;
}
