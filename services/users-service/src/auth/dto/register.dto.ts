import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'user@example.com' })
  email: string;

  @ApiProperty({ example: 'SecurePass123!' })
  password: string;

  @ApiProperty({ example: 'John Doe' })
  name: string;

  @ApiProperty({
    example: 'BUSINESS_USER',
    enum: ['ADMIN', 'AGENCY_OWNER', 'AGENCY_MEMBER', 'BUSINESS_USER'],
    required: false
  })
  role?: string;
}
