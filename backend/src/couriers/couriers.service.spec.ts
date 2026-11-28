import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CouriersService } from './couriers.service.js';

describe('CouriersService', () => {
  let service: CouriersService;
  let prisma: {
    courier: {
      findMany: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
      count: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      delete: ReturnType<typeof vi.fn>;
    };
    $transaction: ReturnType<typeof vi.fn>;
  };

  const mockCourier = {
    id: 'cour-1',
    name: 'Budi Santoso',
    phone: '081234567890',
    vehiclePlate: 'BE 1234 AB',
    isActive: true,
    createdAt: new Date('2026-11-24T10:00:00Z'),
    updatedAt: new Date('2026-11-24T10:00:00Z'),
    _count: { bookings: 2, deliveries: 3 },
  };

  beforeEach(() => {
    prisma = {
      courier: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
        count: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
      },
      $transaction: vi.fn(),
    };

    service = new CouriersService(prisma as any);
  });

  describe('findAll', () => {
    it('mengembalikan daftar kurir dengan paginasi dan filter', async () => {
      prisma.$transaction.mockResolvedValue([1, [mockCourier]]);

      const result = await service.findAll({
        search: 'Budi',
        isActive: true,
        page: 1,
        limit: 10,
      });

      expect(result.data).toHaveLength(1);
      expect(result.data[0].name).toBe('Budi Santoso');
      expect(result.meta.total).toBe(1);
      expect(result.data[0]._count?.bookings).toBe(2);
    });
  });

  describe('findActiveList', () => {
    it('mengembalikan kurir berstatus aktif saja', async () => {
      prisma.courier.findMany.mockResolvedValue([mockCourier]);

      const result = await service.findActiveList();
      expect(result).toHaveLength(1);
      expect(result[0].isActive).toBe(true);
      expect(prisma.courier.findMany).toHaveBeenCalledWith({
        where: { isActive: true },
        orderBy: { name: 'asc' },
      });
    });
  });

  describe('findOne', () => {
    it('mengembalikan detail kurir jika ditemukan', async () => {
      prisma.courier.findUnique.mockResolvedValue(mockCourier);

      const result = await service.findOne('cour-1');
      expect(result.id).toBe('cour-1');
      expect(result.name).toBe('Budi Santoso');
    });

    it('melempar NotFoundException jika kurir tidak ada', async () => {
      prisma.courier.findUnique.mockResolvedValue(null);

      await expect(service.findOne('invalid-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('membuat kurir baru dengan data yang dinormalisasi', async () => {
      prisma.courier.create.mockResolvedValue({
        ...mockCourier,
        id: 'cour-2',
        name: 'Siti Rahma',
        phone: '08987654321',
        vehiclePlate: 'BE 5678 CD',
      });

      const result = await service.create({
        name: '  Siti Rahma  ',
        phone: '  08987654321 ',
        vehiclePlate: ' BE 5678 CD ',
      });

      expect(result.id).toBe('cour-2');
      expect(result.name).toBe('Siti Rahma');
      expect(prisma.courier.create).toHaveBeenCalledWith({
        data: {
          name: 'Siti Rahma',
          phone: '08987654321',
          vehiclePlate: 'BE 5678 CD',
        },
      });
    });
  });

  describe('update', () => {
    it('memperbarui data kurir jika ditemukan', async () => {
      prisma.courier.findUnique.mockResolvedValue(mockCourier);
      prisma.courier.update.mockResolvedValue({
        ...mockCourier,
        name: 'Budi Santoso Updated',
      });

      const result = await service.update('cour-1', {
        name: 'Budi Santoso Updated',
      });

      expect(result.name).toBe('Budi Santoso Updated');
      expect(prisma.courier.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'cour-1' },
          data: expect.objectContaining({ name: 'Budi Santoso Updated' }),
        }),
      );
    });
  });

  describe('updateStatus', () => {
    it('mengubah status aktif kurir', async () => {
      prisma.courier.findUnique.mockResolvedValue(mockCourier);
      prisma.courier.update.mockResolvedValue({
        ...mockCourier,
        isActive: false,
      });

      const result = await service.updateStatus('cour-1', false);
      expect(result.isActive).toBe(false);
      expect(prisma.courier.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'cour-1' },
          data: { isActive: false },
        }),
      );
    });
  });

  describe('remove', () => {
    it('melakukan soft-delete jika kurir sudah memiliki riwayat tugas', async () => {
      prisma.courier.findUnique.mockResolvedValue({
        ...mockCourier,
        _count: { bookings: 1, deliveries: 0 },
      });
      prisma.courier.update.mockResolvedValue({
        ...mockCourier,
        isActive: false,
      });

      const result = await service.remove('cour-1');
      expect(result.success).toBe(true);
      expect(result.message).toContain('dinonaktifkan');
      expect(prisma.courier.update).toHaveBeenCalledWith({
        where: { id: 'cour-1' },
        data: { isActive: false },
      });
      expect(prisma.courier.delete).not.toHaveBeenCalled();
    });

    it('melakukan hard-delete jika kurir belum pernah memiliki tugas', async () => {
      prisma.courier.findUnique.mockResolvedValue({
        ...mockCourier,
        _count: { bookings: 0, deliveries: 0 },
      });
      prisma.courier.delete.mockResolvedValue(mockCourier);

      const result = await service.remove('cour-1');
      expect(result.success).toBe(true);
      expect(result.message).toContain('dihapus');
      expect(prisma.courier.delete).toHaveBeenCalledWith({
        where: { id: 'cour-1' },
      });
    });

    it('melempar NotFoundException jika kurir yang mau dihapus tidak ada', async () => {
      prisma.courier.findUnique.mockResolvedValue(null);

      await expect(service.remove('cour-x')).rejects.toThrow(NotFoundException);
    });
  });
});
