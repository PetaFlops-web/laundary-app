import { ApiProperty } from '@nestjs/swagger';
import { UserResponseDto } from '../../users/dto/user-response.dto.js';

export class AuthResponseDto {
  @ApiProperty()
  accessToken: string;

  @ApiProperty()
  refreshToken: string;

  @ApiProperty({ type: UserResponseDto })
  user: UserResponseDto;
}

export class ForgotPasswordResponseDto {
  @ApiProperty({ example: 'Jika email terdaftar, tautan reset kata sandi telah dikirim.' })
  message: string;
}
