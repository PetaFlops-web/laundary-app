import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CourierResponseDto } from './dto/courier-response.dto.js';
import type {
  CreateCourierDto,
  QueryCouriersDto,
  UpdateCourierDto,
} from './dto/courier.dto.js';
import type { PaginationMetaDto } from '../common/dto/pagination.dto.js';

@Injectable()
export class CouriersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    query: QueryCouriersDto,
  ): Promise<{ data: CourierResponseDto[]; meta: PaginationMetaDto }> {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const skip = (page - 1) * limit;

    const where: Prisma.CourierWhereInput = {};

    if (query.isActive !== undefined) {
      where.isActive = query.isActive;
    }

    if (query.search?.trim()) {
      const s = query.search.trim();
      where.OR = [
        { name: { contains: s, mode: 'insensitive' } },
        { phone: { contains: s } },
        { vehiclePlate: { contains: s, mode: 'insensitive' } },
      ];
    }

    const [total, couriers] = await this.prisma.$transaction([
      this.prisma.courier.count({ where }),
      this.prisma.courier.findMany({
        where,
        orderBy: [{ isActive: 'desc' }, { name: 'asc' }],
        skip,
        take: limit,
        include: {
          _count: {
            select: { bookings: true, deliveries: true },
          },
        },
      }),
    ]);

    return {
      data: couriers.map((c) => CourierResponseDto.from(c)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findActiveList(): Promise<CourierResponseDto[]> {
    const couriers = await this.prisma.courier.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
    return couriers.map((c) => CourierResponseDto.from(c));
  }

  async findOne(id: string): Promise<CourierResponseDto> {
    const courier = await this.prisma.courier.findUnique({
      where: { id },
      include: {
        _count: {
          select: { bookings: true, deliveries: true },
        },
      },
    });

    if (!courier) {
      throw new NotFoundException('Kurir tidak ditemukan');
    }

    return CourierResponseDto.from(courier);
  }

  async create(dto: CreateCourierDto): Promise<CourierResponseDto> {
    const courier = await this.prisma.courier.create({
      data: {
        name: dto.name.trim(),
        phone: dto.phone.trim(),
        vehiclePlate: dto.vehiclePlate?.trim() || null,
      },
    });

    return CourierResponseDto.from(courier);
  }

  async update(id: string, dto: UpdateCourierDto): Promise<CourierResponseDto> {
    await this.findOne(id);

    const updated = await this.prisma.courier.update({
      where: { id },
      data: {
        name: dto.name !== undefined ? dto.name.trim() : undefined,
        phone: dto.phone !== undefined ? dto.phone.trim() : undefined,
        vehiclePlate:
          dto.vehiclePlate !== undefined
            ? dto.vehiclePlate?.trim() || null
            : undefined,
      },
      include: {
        _count: {
          select: { bookings: true, deliveries: true },
        },
      },
    });

    return CourierResponseDto.from(updated);
  }

  async updateStatus(id: string, isActive: boolean): Promise<CourierResponseDto> {
    await this.findOne(id);

    const updated = await this.prisma.courier.update({
      where: { id },
      data: { isActive },
      include: {
        _count: {
          select: { bookings: true, deliveries: true },
        },
      },
    });

    return CourierResponseDto.from(updated);
  }

  async remove(id: string): Promise<{ success: boolean; message: string }> {
    const courier = await this.prisma.courier.findUnique({
      where: { id },
      include: {
        _count: {
          select: { bookings: true, deliveries: true },
        },
      },
    });

    if (!courier) {
      throw new NotFoundException('Kurir tidak ditemukan');
    }

    const hasTasks =
      (courier._count.bookings ?? 0) > 0 || (courier._count.deliveries ?? 0) > 0;

    if (hasTasks) {
      // Soft-delete bila sudah memiliki riwayat tugas
      await this.prisma.courier.update({
        where: { id },
        data: { isActive: false },
      });
      return {
        success: true,
        message: 'Kurir memiliki riwayat tugas sehingga dinonaktifkan',
      };
    }

    await this.prisma.courier.delete({ where: { id } });
    return {
      success: true,
      message: 'Kurir berhasil dihapus',
    };
  }
}
