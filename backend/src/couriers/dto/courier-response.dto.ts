import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { Courier } from '@prisma/client';

export class CourierCountDto {
  @ApiPropertyOptional({ example: 3 })
  bookings?: number;

  @ApiPropertyOptional({ example: 5 })
  deliveries?: number;
}

export class CourierResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ example: 'Andi Kurir' })
  name!: string;

  @ApiProperty({ example: '6281234567890' })
  phone!: string;

  @ApiProperty({ type: String, nullable: true, example: 'BE 1234 XX' })
  vehiclePlate!: string | null;

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date;

  @ApiPropertyOptional({ type: CourierCountDto })
  _count?: CourierCountDto;

  static from(
    courier: Courier & {
      _count?: { bookings?: number; deliveries?: number };
    },
  ): CourierResponseDto {
    return {
      id: courier.id,
      name: courier.name,
      phone: courier.phone,
      vehiclePlate: courier.vehiclePlate ?? null,
      isActive: courier.isActive,
      createdAt: courier.createdAt,
      updatedAt: courier.updatedAt,
      _count: courier._count
        ? {
            bookings: courier._count.bookings ?? 0,
            deliveries: courier._count.deliveries ?? 0,
          }
        : undefined,
    };
  }
}
