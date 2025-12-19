import { ApiProperty } from '@nestjs/swagger';

export class UpdateProviderDto {
  @ApiProperty({ required: false })
  client_id?: string;

  @ApiProperty({ required: false })
  client_secret?: string;

  @ApiProperty({ required: false })
  redirect_uri?: string;

  @ApiProperty({ required: false })
  enabled?: boolean;
}
