import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'pelanggan@example.com' })
  @IsEmail({}, { message: 'Format email tidak valid' })
  email: string;
}
