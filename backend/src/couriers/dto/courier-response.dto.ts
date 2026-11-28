import type { Courier } from '@prisma/client';

export class CourierCountDto {
  bookings?: number;
  deliveries?: number;
}

export class CourierResponseDto {
  id!: string;
  name!: string;
  phone!: string;
  vehiclePlate!: string | null;
  isActive!: boolean;
  createdAt!: Date;
  updatedAt!: Date;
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
