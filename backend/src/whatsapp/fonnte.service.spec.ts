import { Test, type TestingModule } from '@nestjs/testing';
import { BookingStatus, OrderStatus } from '@prisma/client';
import { SettingsService } from '../settings/settings.service.js';
import { FonnteService } from './fonnte.service.js';

describe('FonnteService', () => {
  const settingsService = {
    find: vi.fn().mockResolvedValue({
      businessName: 'Achilla Laundry',
      businessAddress: 'Jl. Pramuka No. 60, Depan Universitas Malahayati, Bandar Lampung',
      openingHours: {
        mon: { open: '07:30', close: '21:00', isOpen: true },
        tue: { open: '07:30', close: '21:00', isOpen: true },
        wed: { open: '07:30', close: '21:00', isOpen: true },
        thu: { open: '07:30', close: '21:00', isOpen: true },
        fri: { open: '07:30', close: '21:00', isOpen: true },
        sat: { open: '07:30', close: '21:00', isOpen: true },
        sun: { open: '07:30', close: '21:00', isOpen: false },
      },
    }),
  };

  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...originalEnv };
    delete process.env.FONNTE_TOKEN;
    delete process.env.FONNTE_COUNTRY_CODE;
    delete process.env.FONNTE_API_URL;
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  async function createService(): Promise<FonnteService> {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FonnteService,
        { provide: SettingsService, useValue: settingsService },
      ],
    }).compile();
    return module.get<FonnteService>(FonnteService);
  }

  it('normalizePhone mengonversi awalan 0 dan membersihkan simbol', async () => {
    const service = await createService();
    expect(service.normalizePhone('0823-7512-3393')).toBe('6282375123393');
    expect(service.normalizePhone('+62 823-7512-3393')).toBe('6282375123393');
    expect(service.normalizePhone('628123456789')).toBe('628123456789');
  });

  it('melewati pengiriman dan mengembalikan false jika FONNTE_TOKEN belum dikonfigurasi', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const service = await createService();

    const ok = await service.sendMessage('081234567890', 'Tes');

    expect(ok).toBe(false);
    expect(service.isConfigured()).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('mengirim POST form-urlencoded ke api.fonnte.com dengan header Authorization', async () => {
    process.env.FONNTE_TOKEN = 'fonnte-secret-token';
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: true }),
    });
    vi.stubGlobal('fetch', fetchMock);
    const service = await createService();

    const ok = await service.sendMessage('0823-7512-3393', 'Halo Pelanggan');

    expect(ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.fonnte.com/send',
      expect.objectContaining({
        method: 'POST',
        headers: { Authorization: 'fonnte-secret-token' },
      }),
    );
    const callBody = fetchMock.mock.calls[0][1].body as URLSearchParams;
    expect(callBody.get('target')).toBe('6282375123393');
    expect(callBody.get('message')).toBe('Halo Pelanggan');
    expect(callBody.get('countryCode')).toBe('62');
  });

  it('mengembalikan false tanpa melempar error ketika API Fonnte gagal atau offline', async () => {
    process.env.FONNTE_TOKEN = 'fonnte-secret-token';
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));
    const service = await createService();

    await expect(service.sendMessage('08123456789', 'Tes')).resolves.toBe(false);
  });

  it('notifyBookingStatus memformat pesan konfirmasi beserta info kurir', async () => {
    process.env.FONNTE_TOKEN = 'fonnte-secret-token';
    const service = await createService();
    const sendSpy = vi.spyOn(service, 'sendMessage').mockResolvedValue(true);

    const ok = await service.notifyBookingStatus({
      customerName: 'Siti',
      customerPhone: '081234567890',
      bookingCode: 'BKG-1234',
      serviceName: 'Reguler',
      status: BookingStatus.CONFIRMED,
      pickupCourierName: 'Budi',
      pickupCourierPhone: '081299990000',
    });

    expect(ok).toBe(true);
    expect(sendSpy).toHaveBeenCalledWith(
      '081234567890',
      expect.stringContaining('BKG-1234'),
    );
    expect(sendSpy.mock.calls[0][1]).toContain('DIKONFIRMASI');
    expect(sendSpy.mock.calls[0][1]).toContain('Budi');
  });

  it('notifyOrderStatusChange memformat tagihan AWAITING_PAYMENT & status PAID', async () => {
    process.env.FONNTE_TOKEN = 'fonnte-secret-token';
    process.env.FRONTEND_URL = 'https://achila-laundary.web.id';
    const service = await createService();
    const sendSpy = vi.spyOn(service, 'sendMessage').mockResolvedValue(true);

    await service.notifyOrderStatusChange({
      orderId: 'order-1',
      orderCode: 'ORD-001',
      customerName: 'Raka',
      customerPhone: '081234567890',
      serviceName: 'Reguler',
      status: OrderStatus.AWAITING_PAYMENT,
      weightKg: '3.5',
      unit: 'KG',
      totalPrice: '24500',
    });

    expect(sendSpy).toHaveBeenCalledWith(
      '081234567890',
      expect.stringContaining('Rp 24.500'),
    );
    expect(sendSpy.mock.calls[0][1]).toContain(
      'https://achila-laundary.web.id/orders/order-1',
    );

    await service.notifyOrderStatusChange({
      orderId: 'order-1',
      orderCode: 'ORD-001',
      customerName: 'Raka',
      customerPhone: '081234567890',
      serviceName: 'Reguler',
      status: OrderStatus.PAID,
      totalPrice: '24500',
    });

    expect(sendSpy.mock.calls[1][1]).toContain('LUNAS');
    expect(sendSpy.mock.calls[1][1]).toContain(
      'https://achila-laundary.web.id/orders/order-1/payment/success',
    );
  });

  it('sendPaymentReminder & sendSelfPickupReminder memformat pengingat otomatis', async () => {
    process.env.FONNTE_TOKEN = 'fonnte-secret-token';
    const service = await createService();
    const sendSpy = vi.spyOn(service, 'sendMessage').mockResolvedValue(true);

    await service.sendPaymentReminder({
      orderId: 'order-1',
      orderCode: 'ORD-99',
      customerName: 'Andi',
      customerPhone: '081200001111',
      totalPrice: '30000',
    });
    expect(sendSpy.mock.calls[0][1]).toContain('ORD-99');
    expect(sendSpy.mock.calls[0][1]).toContain('Rp 30.000');

    await service.sendSelfPickupReminder({
      orderId: 'order-2',
      orderCode: 'ORD-100',
      customerName: 'Andi',
      customerPhone: '081200001111',
    });
    expect(sendSpy.mock.calls[1][1]).toContain('ORD-100');
    expect(sendSpy.mock.calls[1][1]).toContain('Jl. Pramuka No. 60');
    expect(sendSpy.mock.calls[1][1]).toContain('Senin–Sabtu, 07:30–21:00');
  });

  it('notifyOrderStatusChange COMPLETED ambil sendiri menyertakan alamat & jam buka outlet', async () => {
    process.env.FONNTE_TOKEN = 'fonnte-secret-token';
    const service = await createService();
    const sendSpy = vi.spyOn(service, 'sendMessage').mockResolvedValue(true);

    await service.notifyOrderStatusChange({
      orderId: 'order-3',
      orderCode: 'ORD-200',
      customerName: 'Citra',
      customerPhone: '081200002222',
      serviceName: 'Reguler',
      status: OrderStatus.COMPLETED,
      deliveryAddress: null,
    });

    expect(sendSpy.mock.calls[0][1]).toContain('siap diambil');
    expect(sendSpy.mock.calls[0][1]).toContain('Jl. Pramuka No. 60');
    expect(sendSpy.mock.calls[0][1]).toContain('Senin–Sabtu, 07:30–21:00');
  });
});
