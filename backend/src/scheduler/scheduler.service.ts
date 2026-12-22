import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { OrderStatus } from '@prisma/client';
import { PaymentsService } from '../payments/payments.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SettingsService } from '../settings/settings.service.js';
import { FonnteService } from '../whatsapp/fonnte.service.js';

/**
 * Penjadwal tugas latar belakang otomatis:
 * 1. Rekonsiliasi status pembayaran Midtrans yang masih PENDING setiap 5 menit (B-9).
 * 2. Pengingat tagihan AWAITING_PAYMENT & ambil cucian COMPLETED via WhatsApp Fonnte setiap 2 jam.
 */
@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);
  private isReconciling = false;
  private isSendingReminders = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly settingsService: SettingsService,
    private readonly paymentsService: PaymentsService,
    private readonly fonnte: FonnteService,
  ) {}

  @Cron('*/5 * * * *', { name: 'reconcile_pending_payments' })
  async reconcilePendingPaymentsCron(): Promise<void> {
    if (process.env.VITEST || process.env.NODE_ENV === 'test') {
      return;
    }
    await this.runPaymentReconciliation();
  }

  @Cron('0 */2 * * *', { name: 'send_automated_reminders' })
  async sendAutomatedRemindersCron(): Promise<void> {
    if (process.env.VITEST || process.env.NODE_ENV === 'test') {
      return;
    }
    await this.runAutomatedReminders();
  }

  /** Jalankan rekonsiliasi status Midtrans untuk seluruh pembayaran PENDING. */
  async runPaymentReconciliation(): Promise<{ checked: number; updated: number }> {
    if (this.isReconciling) {
      return { checked: 0, updated: 0 };
    }

    this.isReconciling = true;
    try {
      const result = await this.paymentsService.reconcileAllPendingPayments();
      if (result.updated > 0) {
        this.logger.log(
          `Rekonsiliasi terjadwal: ${result.updated}/${result.checked} transaksi diperbarui.`,
        );
      }
      return result;
    } catch (error) {
      this.logger.warn(`Rekonsiliasi pembayaran terjadwal gagal: ${String(error)}`);
      return { checked: 0, updated: 0 };
    } finally {
      this.isReconciling = false;
    }
  }

  /** Jalankan pengingat pembayaran & ambil cucian lewat WhatsApp Fonnte tanpa duplikasi. */
  async runAutomatedReminders(): Promise<{
    paymentRemindersSent: number;
    pickupRemindersSent: number;
  }> {
    if (this.isSendingReminders || !this.fonnte.isConfigured()) {
      return { paymentRemindersSent: 0, pickupRemindersSent: 0 };
    }

    this.isSendingReminders = true;
    try {
      const settings = await this.settingsService.find();
      const paymentRemindersSent = await this.processPaymentReminders(settings.paymentReminderDays);
      const pickupRemindersSent = await this.processSelfPickupReminders(
        settings.selfPickupReminderDays,
      );

      if (paymentRemindersSent > 0 || pickupRemindersSent > 0) {
        this.logger.log(
          `Pengingat otomatis WA terkirim: ${paymentRemindersSent} tagihan, ${pickupRemindersSent} ambil cucian.`,
        );
      }

      return { paymentRemindersSent, pickupRemindersSent };
    } catch (error) {
      this.logger.warn(`Pengingat otomatis terjadwal gagal: ${String(error)}`);
      return { paymentRemindersSent: 0, pickupRemindersSent: 0 };
    } finally {
      this.isSendingReminders = false;
    }
  }

  private async processPaymentReminders(reminderDays: number): Promise<number> {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - reminderDays);

    const overdueOrders = await this.prisma.order.findMany({
      where: {
        status: OrderStatus.AWAITING_PAYMENT,
        pricedAt: { lte: cutoff },
        paymentReminderSentAt: null,
      },
      orderBy: { pricedAt: 'asc' },
      take: 30,
    });

    let sent = 0;
    for (const order of overdueOrders) {
      const ok = await this.fonnte.sendPaymentReminder({
        orderId: order.id,
        orderCode: order.code,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        totalPrice: order.totalPrice ? order.totalPrice.toString() : null,
      });

      if (ok) {
        await this.prisma.order.update({
          where: { id: order.id },
          data: { paymentReminderSentAt: new Date() },
        });
        sent += 1;
      }
    }

    return sent;
  }

  private async processSelfPickupReminders(reminderDays: number): Promise<number> {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - reminderDays);

    const readyOrders = await this.prisma.order.findMany({
      where: {
        status: OrderStatus.COMPLETED,
        completedAt: { lte: cutoff },
        selfPickupReminderSentAt: null,
        deliveryAddress: null,
      },
      orderBy: { completedAt: 'asc' },
      take: 30,
    });

    let sent = 0;
    for (const order of readyOrders) {
      const ok = await this.fonnte.sendSelfPickupReminder({
        orderId: order.id,
        orderCode: order.code,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
      });

      if (ok) {
        await this.prisma.order.update({
          where: { id: order.id },
          data: { selfPickupReminderSentAt: new Date() },
        });
        sent += 1;
      }
    }

    return sent;
  }
}
