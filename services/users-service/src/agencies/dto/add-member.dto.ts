import { ApiProperty } from '@nestjs/swagger';

export class AddMemberDto {
  @ApiProperty()
  userId: string;

  @ApiProperty({ required: false, default: 'MEMBER' })
  role?: string;
}
