import { ApiProperty } from '@nestjs/swagger';

export class CreateBusinessDto {
  @ApiProperty()
  agency_id: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ required: false })
  industry?: string;

  @ApiProperty({ required: false })
  website?: string;
}
