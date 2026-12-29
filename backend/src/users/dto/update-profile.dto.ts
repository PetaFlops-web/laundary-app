import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Budi Santoso' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ example: '081234567890' })
  @IsOptional()
  @IsString()
  @Matches(/^\+?[0-9\s-]{9,20}$/, {
    message: 'Format nomor telepon tidak valid',
  })
  phone?: string;

  @ApiPropertyOptional({ minLength: 10, maxLength: 300, example: 'Jl. Pramuka No. 60, Bandar Lampung' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Length(10, 300, { message: 'Alamat harus 10–300 karakter' })
  defaultAddress?: string;
}
