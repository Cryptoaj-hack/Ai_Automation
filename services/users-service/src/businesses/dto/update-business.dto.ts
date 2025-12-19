import { ApiProperty } from '@nestjs/swagger';

export class UpdateBusinessDto {
  @ApiProperty({ required: false })
  name?: string;

  @ApiProperty({ required: false })
  industry?: string;

  @ApiProperty({ required: false })
  website?: string;

  @ApiProperty({ required: false })
  status?: string;
}
