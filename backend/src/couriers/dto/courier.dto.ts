import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';

export class CreateCourierDto {
  @ApiProperty({ example: 'Budi Santoso', description: 'Nama kurir' })
  @IsString()
  @IsNotEmpty()
  @Length(2, 100, { message: 'Nama kurir harus 2–100 karakter' })
  name!: string;

  @ApiProperty({ example: '081234567890', description: 'Nomor WhatsApp / telepon kurir' })
  @IsString()
  @IsNotEmpty()
  @Length(8, 20, { message: 'Nomor telepon harus 8–20 digit' })
  phone!: string;

  @ApiPropertyOptional({ example: 'BE 1234 AB', description: 'Nomor plat kendaraan kurir' })
  @IsOptional()
  @IsString()
  @Length(3, 20, { message: 'Nomor plat kendaraan harus 3–20 karakter' })
  vehiclePlate?: string;
}

export class UpdateCourierDto {
  @ApiPropertyOptional({ example: 'Budi Santoso' })
  @IsOptional()
  @IsString()
  @Length(2, 100, { message: 'Nama kurir harus 2–100 karakter' })
  name?: string;

  @ApiPropertyOptional({ example: '081234567890' })
  @IsOptional()
  @IsString()
  @Length(8, 20, { message: 'Nomor telepon harus 8–20 digit' })
  phone?: string;

  @ApiPropertyOptional({ example: 'BE 1234 AB' })
  @IsOptional()
  @IsString()
  @Length(3, 20, { message: 'Nomor plat kendaraan harus 3–20 karakter' })
  vehiclePlate?: string;
}

export class UpdateCourierStatusDto {
  @ApiProperty({ example: true, description: 'Status aktif kurir' })
  @IsBoolean()
  isActive!: boolean;
}

export class QueryCouriersDto {
  @ApiPropertyOptional({ example: 'Budi' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return undefined;
  })
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({ example: 20 })
  @IsOptional()
  @Type(() => Number)
  limit?: number = 20;
}
