import { Test, type TestingModule } from '@nestjs/testing';
import { BookingStatus, FulfillmentType, HandoverType, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { SettingsService } from '../settings/settings.service.js';
import { FonnteService } from '../whatsapp/fonnte.service.js';
import { BookingsService } from './bookings.service.js';

describe('BookingsService', () => {
  let service: BookingsService;

  const defaultSettings = {
    businessName: 'Achilla',
    pickupEnabled: true,
    deliveryEnabled: true,
    pickupArea: null,
    deliveryArea: null,
    maxPendingBookings: 3,
    paymentReminderDays: 2,
    paymentExpiryHours: 24,
  };

  const prisma = {
    service: { findFirst: vi.fn() },
    user: { findUnique: vi.fn() },
    booking: {
      count: vi.fn(),
      create: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    $transaction: vi.fn(),
  };

  const settingsService = { find: vi.fn() };
  const fonnteService = { notifyBookingStatus: vi.fn().mockResolvedValue(true) };

  beforeEach(async () => {
    vi.clearAllMocks();
    settingsService.find.mockResolvedValue(defaultSettings);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        { provide: PrismaService, useValue: prisma },
        { provide: SettingsService, useValue: settingsService },
        { provide: FonnteService, useValue: fonnteService },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
  });

  const mockService = {
    id: 'svc-1',
    name: 'Cuci Reguler',
    type: 'REGULAR',
    unit: 'KG',
    price: { toString: () => '7000' },
    isActive: true,
  };

  const mockUser = {
    id: 'user-1',
    name: 'Budi',
    phone: '628123456789',
    defaultAddress: 'Kost Melati No. 5, Bandar Lampung',
    role: Role.CUSTOMER,
  };

  describe('create', () => {
    it('membuat booking PENDING dengan kode unik (FR-20)', async () => {
      prisma.service.findFirst.mockResolvedValue(mockService);
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.booking.count.mockResolvedValue(0);
      prisma.booking.create.mockResolvedValue({
        id: 'book-1',
        code: 'BKG-AAAA11',
        userId: 'user-1',
        serviceId: 'svc-1',
        estimatedQuantity: null,
        handoverType: HandoverType.PICKUP,
        fulfillmentType: FulfillmentType.DELIVERY,
        pickupAddress: 'Kost Melati No. 5, Bandar Lampung',
        deliveryAddress: 'Kost Melati No. 5, Bandar Lampung',
        notes: null,
        status: BookingStatus.PENDING,
        rejectionReason: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        service: mockService,
        user: mockUser,
      });
      prisma.booking.findUnique = vi.fn().mockResolvedValue(null);

      const result = await service.create('user-1', {
        serviceId: 'svc-1',
        handoverType: HandoverType.PICKUP,
        fulfillmentType: FulfillmentType.DELIVERY,
      });

      expect(result.status).toBe(BookingStatus.PENDING);
      expect(result.code).toMatch(/^BKG-[A-Z0-9]{6}$/);
      expect(result.pickupAddress).toBeTruthy();
      expect(result.deliveryAddress).toBeTruthy();
    });

    it('menolak PICKUP saat penjemputan nonaktif (FR-21)', async () => {
      settingsService.find.mockResolvedValue({ ...defaultSettings, pickupEnabled: false });

      await expect(
        service.create('user-1', {
          serviceId: 'svc-1',
          handoverType: HandoverType.PICKUP,
          fulfillmentType: FulfillmentType.SELF_PICKUP,
        }),
      ).rejects.toThrow('Layanan penjemputan saat ini tidak aktif');
    });

    it('menolak DELIVERY saat pengantaran nonaktif (FR-21)', async () => {
      settingsService.find.mockResolvedValue({ ...defaultSettings, deliveryEnabled: false });

      await expect(
        service.create('user-1', {
          serviceId: 'svc-1',
          handoverType: HandoverType.DROP_OFF,
          fulfillmentType: FulfillmentType.DELIVERY,
        }),
      ).rejects.toThrow('Layanan pengantaran saat ini tidak aktif');
    });

    it('menolak bila melebihi batas booking PENDING (FR-26)', async () => {
      prisma.service.findFirst.mockResolvedValue(mockService);
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.booking.count.mockResolvedValue(3);

      await expect(
        service.create('user-1', {
          serviceId: 'svc-1',
          handoverType: HandoverType.DROP_OFF,
          fulfillmentType: FulfillmentType.SELF_PICKUP,
        }),
      ).rejects.toThrow(/menunggu konfirmasi/);
    });

    it('menolak bila alamat jemput kurang dari 10 karakter', async () => {
      prisma.service.findFirst.mockResolvedValue(mockService);
      prisma.user.findUnique.mockResolvedValue({ ...mockUser, defaultAddress: null });
      prisma.booking.count.mockResolvedValue(0);

      await expect(
        service.create('user-1', {
          serviceId: 'svc-1',
          handoverType: HandoverType.PICKUP,
          fulfillmentType: FulfillmentType.SELF_PICKUP,
          pickupAddress: 'Jl. A',
        }),
      ).rejects.toThrow('Alamat jemput wajib diisi minimal 10 karakter');
    });
  });

  describe('cancelMyBooking', () => {
    it('membatalkan booking PENDING (FR-23)', async () => {
      prisma.booking.findFirst.mockResolvedValue({
        id: 'book-1',
        status: BookingStatus.PENDING,
      });
      prisma.booking.update.mockResolvedValue({
        id: 'book-1',
        status: BookingStatus.CANCELLED,
        service: mockService,
        user: mockUser,
      });

      const result = await service.cancelMyBooking('user-1', 'book-1');

      expect(result.status).toBe(BookingStatus.CANCELLED);
    });

    it('menolak pembatalan bila bukan PENDING (FR-23)', async () => {
      prisma.booking.findFirst.mockResolvedValue({
        id: 'book-1',
        status: BookingStatus.CONFIRMED,
      });

      await expect(service.cancelMyBooking('user-1', 'book-1')).rejects.toThrow(
        'Booking hanya dapat dibatalkan saat status PENDING',
      );
    });
  });

  describe('updateStatusAdmin', () => {
    it('mengonfirmasi booking PENDING (FR-25)', async () => {
      prisma.booking.findUnique.mockResolvedValue({
        id: 'book-1',
        status: BookingStatus.PENDING,
      });
      prisma.booking.update.mockResolvedValue({
        id: 'book-1',
        status: BookingStatus.CONFIRMED,
        service: mockService,
        user: mockUser,
      });

      const result = await service.updateStatusAdmin('book-1', { status: 'CONFIRMED' });

      expect(result.status).toBe(BookingStatus.CONFIRMED);
    });

    it('menolak booking tanpa alasan (FR-25)', async () => {
      prisma.booking.findUnique.mockResolvedValue({
        id: 'book-1',
        status: BookingStatus.PENDING,
      });

      await expect(
        service.updateStatusAdmin('book-1', { status: 'REJECTED' }),
      ).rejects.toThrow('Alasan penolakan wajib diisi');
    });
  });

  const mockBookingRow = {
    id: 'book-1',
    code: 'BKG-AAAA11',
    userId: 'user-1',
    serviceId: 'svc-1',
    estimatedQuantity: null,
    handoverType: HandoverType.PICKUP,
    fulfillmentType: FulfillmentType.DELIVERY,
    pickupAddress: 'Kost Melati No. 5, Bandar Lampung',
    deliveryAddress: 'Kost Melati No. 5, Bandar Lampung',
    notes: null,
    status: BookingStatus.PENDING,
    rejectionReason: null,
    createdAt: new Date('2026-11-17T00:00:00.000Z'),
    updatedAt: new Date('2026-11-17T00:00:00.000Z'),
    service: mockService,
    user: mockUser,
  };

  const seedSuccessfulCreate = () => {
    prisma.service.findFirst.mockResolvedValue(mockService);
    prisma.user.findUnique.mockResolvedValue(mockUser);
    prisma.booking.count.mockResolvedValue(0);
    prisma.booking.findUnique.mockResolvedValue(null);
    prisma.booking.create.mockResolvedValue(mockBookingRow);
  };

  describe('create — validasi area layanan (FR-21)', () => {
    const pickupDto = {
      serviceId: 'svc-1',
      handoverType: HandoverType.PICKUP,
      fulfillmentType: FulfillmentType.SELF_PICKUP,
    };

    it('menolak alamat jemput di luar area layanan', async () => {
      seedSuccessfulCreate();
      settingsService.find.mockResolvedValue({
        ...defaultSettings,
        pickupArea: 'Rajabasa, Kedaton',
      });

      await expect(
        service.create('user-1', {
          ...pickupDto,
          pickupAddress: 'Jl. Jendral Sudirman No. 1, Teluk Betung',
        }),
      ).rejects.toThrow(/Alamat jemput di luar area layanan/);
    });

    it('menerima alamat jemput di dalam area (case-insensitive)', async () => {
      seedSuccessfulCreate();
      settingsService.find.mockResolvedValue({
        ...defaultSettings,
        pickupArea: 'Rajabasa, Kedaton',
      });

      const result = await service.create('user-1', {
        ...pickupDto,
        pickupAddress: 'Kost Melati No. 5, rajabasa, Bandar Lampung',
      });

      expect(result.id).toBe('book-1');
    });

    it('menolak alamat antar di luar area layanan (DELIVERY)', async () => {
      seedSuccessfulCreate();
      settingsService.find.mockResolvedValue({
        ...defaultSettings,
        deliveryArea: 'Rajabasa',
      });

      await expect(
        service.create('user-1', {
          serviceId: 'svc-1',
          handoverType: HandoverType.DROP_OFF,
          fulfillmentType: FulfillmentType.DELIVERY,
          deliveryAddress: 'Jl. Jendral Sudirman No. 1, Teluk Betung',
        }),
      ).rejects.toThrow(/Alamat antar di luar area layanan/);
    });

    it('melewati validasi area bila area kosong/whitespace', async () => {
      seedSuccessfulCreate();
      settingsService.find.mockResolvedValue({
        ...defaultSettings,
        pickupArea: '   ',
      });

      const result = await service.create('user-1', {
        ...pickupDto,
        pickupAddress: 'Alamat mana saja yang panjangnya cukup',
      });

      expect(result.id).toBe('book-1');
    });

    it('menolak bila layanan tidak ditemukan atau tidak aktif', async () => {
      prisma.service.findFirst.mockResolvedValue(null);

      await expect(service.create('user-1', pickupDto)).rejects.toThrow(
        'Layanan tidak ditemukan atau tidak aktif',
      );
    });

    it('menolak bila pengguna tidak ditemukan', async () => {
      prisma.service.findFirst.mockResolvedValue(mockService);
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.create('user-1', pickupDto)).rejects.toThrow(
        'Pengguna tidak ditemukan',
      );
    });

    it('menolak bila alamat antar kurang dari 10 karakter', async () => {
      seedSuccessfulCreate();
      prisma.user.findUnique.mockResolvedValue({ ...mockUser, defaultAddress: null });

      await expect(
        service.create('user-1', {
          serviceId: 'svc-1',
          handoverType: HandoverType.DROP_OFF,
          fulfillmentType: FulfillmentType.DELIVERY,
          deliveryAddress: 'Jl. B',
        }),
      ).rejects.toThrow('Alamat antar wajib diisi minimal 10 karakter');
    });
  });

  describe('findMyBookings (FR-22)', () => {
    it('mengembalikan data + meta dengan filter status', async () => {
      prisma.$transaction.mockResolvedValue([1, [mockBookingRow]]);

      const result = await service.findMyBookings('user-1', { status: 'PENDING' });

      expect(result.meta).toEqual({ page: 1, limit: 20, total: 1, totalPages: 1 });
      expect(result.data).toHaveLength(1);
      expect(prisma.$transaction).toHaveBeenCalled();
    });

    it('memakai page/limit dari query dan tanggal', async () => {
      prisma.$transaction.mockResolvedValue([0, []]);

      const result = await service.findMyBookings('user-1', {
        page: 2,
        limit: 5,
        dateFrom: '2026-11-01',
        dateTo: '2026-11-30',
      });

      expect(result.meta.page).toBe(2);
      expect(result.meta.limit).toBe(5);
      expect(result.data).toHaveLength(0);
    });
  });

  describe('findMyBookingById (FR-22)', () => {
    it('mengembalikan detail booking milik sendiri', async () => {
      prisma.booking.findFirst.mockResolvedValue(mockBookingRow);

      const result = await service.findMyBookingById('user-1', 'book-1');

      expect(result.id).toBe('book-1');
      expect(result.code).toBe('BKG-AAAA11');
    });

    it('melempar 404 bila booking tidak ditemukan', async () => {
      prisma.booking.findFirst.mockResolvedValue(null);

      await expect(service.findMyBookingById('user-1', 'x')).rejects.toThrow(
        'Booking tidak ditemukan',
      );
    });
  });

  describe('findAllAdmin / findOneAdmin (FR-24)', () => {
    it('mengembalikan daftar booking untuk admin', async () => {
      prisma.$transaction.mockResolvedValue([1, [mockBookingRow]]);

      const result = await service.findAllAdmin({ status: 'CONFIRMED' });

      expect(result.meta.total).toBe(1);
      expect(result.data[0]?.code).toBe('BKG-AAAA11');
    });

    it('mengembalikan detail booking untuk admin', async () => {
      prisma.booking.findUnique.mockResolvedValue(mockBookingRow);

      const result = await service.findOneAdmin('book-1');

      expect(result.id).toBe('book-1');
    });

    it('melempar 404 bila booking admin tidak ditemukan', async () => {
      prisma.booking.findUnique.mockResolvedValue(null);

      await expect(service.findOneAdmin('x')).rejects.toThrow('Booking tidak ditemukan');
    });
  });

  describe('cancelMyBooking — kasus tambahan (FR-23)', () => {
    it('melempar 404 bila booking tidak ditemukan', async () => {
      prisma.booking.findFirst.mockResolvedValue(null);

      await expect(service.cancelMyBooking('user-1', 'x')).rejects.toThrow(
        'Booking tidak ditemukan',
      );
    });
  });

  describe('updateStatusAdmin — kasus tambahan (FR-25)', () => {
    it('melempar 404 bila booking tidak ditemukan', async () => {
      prisma.booking.findUnique.mockResolvedValue(null);

      await expect(
        service.updateStatusAdmin('x', { status: 'CONFIRMED' }),
      ).rejects.toThrow('Booking tidak ditemukan');
    });

    it('menolak bila status booking bukan PENDING', async () => {
      prisma.booking.findUnique.mockResolvedValue({
        id: 'book-1',
        status: BookingStatus.CANCELLED,
      });

      await expect(
        service.updateStatusAdmin('book-1', { status: 'CONFIRMED' }),
      ).rejects.toThrow('Booking hanya dapat dikonfirmasi/ditolak saat status PENDING');
    });

    it('mengonfirmasi booking PENDING dan menyimpan data kurir penjemput (FR-25)', async () => {
      prisma.booking.findUnique.mockResolvedValue({
        id: 'book-1',
        status: BookingStatus.PENDING,
      });
      prisma.booking.update.mockResolvedValue({
        ...mockBookingRow,
        status: BookingStatus.CONFIRMED,
        pickupCourierName: 'Budi Santoso',
        pickupCourierPhone: '081234567890',
        service: mockService,
        user: mockUser,
      });

      const result = await service.updateStatusAdmin('book-1', {
        status: 'CONFIRMED',
        pickupCourierName: 'Budi Santoso',
        pickupCourierPhone: '081234567890',
      });

      expect(result.status).toBe(BookingStatus.CONFIRMED);
      expect(result.pickupCourierName).toBe('Budi Santoso');
      expect(result.pickupCourierPhone).toBe('081234567890');
      expect(prisma.booking.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            pickupCourierName: 'Budi Santoso',
            pickupCourierPhone: '081234567890',
          }),
        }),
      );
    });

    it('memperbarui info kurir pada booking yang sudah CONFIRMED (FR-25)', async () => {
      prisma.booking.findUnique.mockResolvedValue({
        ...mockBookingRow,
        status: BookingStatus.CONFIRMED,
        pickupCourierName: 'Kurir Lama',
        pickupCourierPhone: '0811111111',
      });
      prisma.booking.update.mockResolvedValue({
        ...mockBookingRow,
        status: BookingStatus.CONFIRMED,
        pickupCourierName: 'Kurir Baru',
        pickupCourierPhone: '0822222222',
        service: mockService,
        user: mockUser,
      });

      const result = await service.updateStatusAdmin('book-1', {
        status: 'CONFIRMED',
        pickupCourierName: 'Kurir Baru',
        pickupCourierPhone: '0822222222',
      });

      expect(result.status).toBe(BookingStatus.CONFIRMED);
      expect(result.pickupCourierName).toBe('Kurir Baru');
      expect(result.pickupCourierPhone).toBe('0822222222');
    });

    it('menolak booking dengan alasan tersimpan (FR-25)', async () => {
      prisma.booking.findUnique.mockResolvedValue({
        id: 'book-1',
        status: BookingStatus.PENDING,
      });
      prisma.booking.update.mockResolvedValue({
        ...mockBookingRow,
        status: BookingStatus.REJECTED,
        rejectionReason: 'Jadwal penuh',
      });

      const result = await service.updateStatusAdmin('book-1', {
        status: 'REJECTED',
        rejectionReason: 'Jadwal penuh',
      });

      expect(result.status).toBe(BookingStatus.REJECTED);
      expect(result.rejectionReason).toBe('Jadwal penuh');
    });
  });
});
