import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ServiceType, ServiceUnit, type Service } from '@prisma/client';

export class ServiceResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ example: 'Cuci Reguler' })
  name: string;

  @ApiPropertyOptional({ type: String, nullable: true, example: 'Cuci bersih, kering, dan setrika rapi.' })
  description: string | null;

  @ApiProperty({ enum: ServiceType, example: ServiceType.REGULAR })
  type: ServiceType;

  @ApiProperty({ example: '7000' })
  price: string;

  @ApiProperty({ enum: ServiceUnit, example: ServiceUnit.KG })
  unit: ServiceUnit;

  @ApiProperty({ example: 72 })
  estimatedHours: number;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt: Date;

  static from(service: Service): ServiceResponseDto {
    return {
      id: service.id,
      name: service.name,
      description: service.description,
      type: service.type,
      price: service.price.toString(),
      unit: service.unit,
      estimatedHours: service.estimatedHours,
      isActive: service.isActive,
      createdAt: service.createdAt,
      updatedAt: service.updatedAt,
    };
  }
}
