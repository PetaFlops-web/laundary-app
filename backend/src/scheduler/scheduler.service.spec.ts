import { Test, type TestingModule } from '@nestjs/testing';
import { OrderStatus } from '@prisma/client';
import { PaymentsService } from '../payments/payments.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SettingsService } from '../settings/settings.service.js';
import { FonnteService } from '../whatsapp/fonnte.service.js';
import { SchedulerService } from './scheduler.service.js';

describe('SchedulerService', () => {
  let service: SchedulerService;

  const prisma = {
    order: {
      findMany: vi.fn(),
      update: vi.fn(),
    },
  };

  const settingsService = {
    find: vi.fn(),
  };

  const paymentsService = {
    reconcileAllPendingPayments: vi.fn(),
  };

  const fonnte = {
    isConfigured: vi.fn(),
    sendPaymentReminder: vi.fn(),
    sendSelfPickupReminder: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    settingsService.find.mockResolvedValue({
      paymentReminderDays: 2,
      selfPickupReminderDays: 3,
    });
    fonnte.isConfigured.mockReturnValue(true);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SchedulerService,
        { provide: PrismaService, useValue: prisma },
        { provide: SettingsService, useValue: settingsService },
        { provide: PaymentsService, useValue: paymentsService },
        { provide: FonnteService, useValue: fonnte },
      ],
    }).compile();

    service = module.get<SchedulerService>(SchedulerService);
  });

  it('runPaymentReconciliation memanggil PaymentsService.reconcileAllPendingPayments', async () => {
    paymentsService.reconcileAllPendingPayments.mockResolvedValue({ checked: 3, updated: 1 });

    const res = await service.runPaymentReconciliation();

    expect(res).toEqual({ checked: 3, updated: 1 });
    expect(paymentsService.reconcileAllPendingPayments).toHaveBeenCalledTimes(1);
  });

  it('runAutomatedReminders melewati pengiriman jika FONNTE_TOKEN belum diisi', async () => {
    fonnte.isConfigured.mockReturnValue(false);

    const res = await service.runAutomatedReminders();

    expect(res).toEqual({ paymentRemindersSent: 0, pickupRemindersSent: 0 });
    expect(prisma.order.findMany).not.toHaveBeenCalled();
  });

  it('mengirim pengingat tagihan & ambil cucian lalu mencatat timestamp agar tidak spam', async () => {
    prisma.order.findMany
      .mockResolvedValueOnce([
        {
          id: 'ord-pay-1',
          code: 'ORD-PAY1',
          customerName: 'Raka',
          customerPhone: '081234567890',
          totalPrice: { toString: () => '21000' },
          status: OrderStatus.AWAITING_PAYMENT,
        },
      ])
      .mockResolvedValueOnce([
        {
          id: 'ord-pick-1',
          code: 'ORD-PICK1',
          customerName: 'Siti',
          customerPhone: '081299998888',
          status: OrderStatus.COMPLETED,
        },
      ]);
    fonnte.sendPaymentReminder.mockResolvedValue(true);
    fonnte.sendSelfPickupReminder.mockResolvedValue(true);
    prisma.order.update.mockResolvedValue({});

    const res = await service.runAutomatedReminders();

    expect(res).toEqual({ paymentRemindersSent: 1, pickupRemindersSent: 1 });
    expect(prisma.order.update).toHaveBeenCalledWith({
      where: { id: 'ord-pay-1' },
      data: { paymentReminderSentAt: expect.any(Date) },
    });
    expect(prisma.order.update).toHaveBeenCalledWith({
      where: { id: 'ord-pick-1' },
      data: { selfPickupReminderSentAt: expect.any(Date) },
    });
  });

  it('tidak menandai paymentReminderSentAt jika kirim Fonnte gagal', async () => {
    prisma.order.findMany
      .mockResolvedValueOnce([
        {
          id: 'ord-pay-fail',
          code: 'ORD-FAIL',
          customerName: 'Dina',
          customerPhone: '081211112222',
          totalPrice: { toString: () => '15000' },
          status: OrderStatus.AWAITING_PAYMENT,
        },
      ])
      .mockResolvedValueOnce([]);
    fonnte.sendPaymentReminder.mockResolvedValue(false);

    const res = await service.runAutomatedReminders();

    expect(res).toEqual({ paymentRemindersSent: 0, pickupRemindersSent: 0 });
    expect(prisma.order.update).not.toHaveBeenCalled();
  });
});
