import { ApiProperty } from '@nestjs/swagger';

export class CreateAgencyDto {
  @ApiProperty()
  name: string;

  @ApiProperty({ required: false })
  logo_url?: string;

  @ApiProperty({ required: false })
  website?: string;

  @ApiProperty({ required: false })
  settings?: any;
}
