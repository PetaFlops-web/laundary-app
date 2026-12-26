import { Injectable, Logger, Optional } from '@nestjs/common';
import { BookingStatus, OrderStatus } from '@prisma/client';
import type { OpeningHoursEntry } from '../settings/default-settings.js';
import { SettingsService } from '../settings/settings.service.js';

export interface BookingStatusNotificationInput {
  customerName: string;
  customerPhone: string;
  bookingCode: string;
  serviceName: string;
  status: BookingStatus;
  rejectionReason?: string | null;
  pickupCourierName?: string | null;
  pickupCourierPhone?: string | null;
}

export interface OrderStatusNotificationInput {
  orderId: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  serviceName: string;
  status: OrderStatus;
  weightKg?: string | number | null;
  unit?: string | null;
  totalPrice?: string | number | null;
  deliveryAddress?: string | null;
  courierName?: string | null;
  courierPhone?: string | null;
  note?: string | null;
}

export interface ReminderNotificationInput {
  orderId: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  totalPrice?: string | number | null;
}

/**
 * Integrasi pengiriman pesan WhatsApp otomatis via gateway Fonnte (https://api.fonnte.com/send).
 * Bersifat fault-tolerant & non-blocking: kegagalan kirim tidak pernah menggagalkan transaksi inti.
 */
@Injectable()
export class FonnteService {
  private readonly logger = new Logger(FonnteService.name);

  constructor(@Optional() private readonly settingsService?: SettingsService) {
    if (!this.isConfigured() && !process.env.VITEST) {
      this.logger.warn(
        'FONNTE_TOKEN belum dikonfigurasi di .env. Notifikasi WhatsApp otomatis dilewati.',
      );
    }
  }

  /** Memeriksa apakah token Fonnte sudah terisi valid (bukan kosong/placeholder). */
  isConfigured(): boolean {
    const token = process.env.FONNTE_TOKEN?.trim();
    return Boolean(token && token !== 'your_fonnte_token' && token !== 'CHANGE_ME');
  }

  /** Menormalkan nomor telepon Indonesia (08xxx / +628xxx -> 628xxx). */
  normalizePhone(phone: string): string {
    const digits = phone.replace(/\D/g, '');
    if (!digits) return '';
    const countryCode = (process.env.FONNTE_COUNTRY_CODE || '62').replace(/\D/g, '') || '62';
    if (digits.startsWith('0')) {
      return `${countryCode}${digits.slice(1)}`;
    }
    return digits;
  }

  /** Mengirim pesan WhatsApp lewat API Fonnte; mengembalikan true bila diterima gateway. */
  async sendMessage(target: string, message: string): Promise<boolean> {
    if (!this.isConfigured()) {
      return false;
    }

    const normalized = this.normalizePhone(target);
    if (!normalized) {
      this.logger.warn('Nomor WhatsApp tujuan kosong/tidak valid, pengiriman dibatalkan.');
      return false;
    }

    const token = process.env.FONNTE_TOKEN!.trim();
    const apiUrl = process.env.FONNTE_API_URL?.trim() || 'https://api.fonnte.com/send';
    const countryCode = (process.env.FONNTE_COUNTRY_CODE || '62').replace(/\D/g, '') || '62';

    const body = new URLSearchParams({
      target: normalized,
      message,
      countryCode,
    });

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          Authorization: token,
        },
        body,
        signal: AbortSignal.timeout(10_000),
      });

      const payload = (await response.json().catch(() => null)) as {
        status?: boolean;
        reason?: string;
        detail?: string;
      } | null;

      if (!response.ok || payload?.status === false) {
        const reason = payload?.reason || payload?.detail || `HTTP ${response.status}`;
        this.logger.warn(`Fonnte gagal mengirim ke ${normalized}: ${reason}`);
        return false;
      }

      this.logger.log(`WhatsApp terkirim via Fonnte ke ${normalized}`);
      return true;
    } catch (error) {
      this.logger.warn(`Error komunikasi Fonnte ke ${normalized}: ${String(error)}`);
      return false;
    }
  }

  /** Mengirim notifikasi perubahan status booking (CONFIRMED / REJECTED) ke pelanggan. */
  async notifyBookingStatus(input: BookingStatusNotificationInput): Promise<boolean> {
    const businessName = await this.getBusinessName();
    const frontendUrl = this.getFrontendUrl();

    if (input.status === BookingStatus.CONFIRMED) {
      const courierInfo = input.pickupCourierName
        ? `\nKurir jemput: *${input.pickupCourierName}*${input.pickupCourierPhone ? ` (${input.pickupCourierPhone})` : ''}`
        : '';

      const message =
        `Halo *${input.customerName}*,\n` +
        `Booking laundry Anda *(${input.bookingCode})* untuk layanan *${input.serviceName}* telah *DIKONFIRMASI*.` +
        `${courierInfo}\n\n` +
        `Pantau status cucian Anda di: ${frontendUrl}/profil\n` +
        `Terima kasih — *${businessName}*`;

      return this.sendMessage(input.customerPhone, message);
    }

    if (input.status === BookingStatus.REJECTED) {
      const reasonLine = input.rejectionReason ? `\nAlasan: ${input.rejectionReason}` : '';
      const message =
        `Halo *${input.customerName}*,\n` +
        `Mohon maaf, booking Anda *(${input.bookingCode})* untuk layanan *${input.serviceName}* belum dapat diproses.` +
        `${reasonLine}\n\n` +
        `Silakan hubungi kami atau buat jadwal ulang di ${frontendUrl}.\n` +
        `Terima kasih — *${businessName}*`;

      return this.sendMessage(input.customerPhone, message);
    }

    return false;
  }

  /** Mengirim notifikasi otomatis setiap perubahan status pesanan ke pelanggan. */
  async notifyOrderStatusChange(input: OrderStatusNotificationInput): Promise<boolean> {
    const { businessName, businessAddress, openingHoursText } = await this.getBusinessMeta();
    const frontendUrl = this.getFrontendUrl();
    const orderLink = `${frontendUrl}/orders/${input.orderId}`;
    const message = this.buildOrderStatusMessage(input, {
      businessName,
      businessAddress,
      openingHoursText,
      orderLink,
      receiptLink: `${orderLink}/payment/success`,
    });

    if (!message) {
      return false;
    }

    return this.sendMessage(input.customerPhone, message);
  }

  /** Mengirim pengingat pembayaran otomatis (tagihan AWAITING_PAYMENT melewati batas hari). */
  async sendPaymentReminder(input: ReminderNotificationInput): Promise<boolean> {
    const businessName = await this.getBusinessName();
    const frontendUrl = this.getFrontendUrl();
    const amountText = this.formatIDR(input.totalPrice);
    const payUrl = `${frontendUrl}/orders/${input.orderId}`;

    const message =
      `Halo *${input.customerName}*,\n` +
      `Pengingat tagihan laundry untuk pesanan *(${input.orderCode})* sebesar *${amountText}* berstatus *Menunggu Pembayaran*.\n\n` +
      `Anda dapat melakukan pembayaran via QRIS atau Virtual Account di tautan berikut:\n` +
      `${payUrl}\n\n` +
      `Terima kasih — *${businessName}*`;

    return this.sendMessage(input.customerPhone, message);
  }

  /** Mengirim pengingat ambil cucian otomatis (pesanan COMPLETED melewati batas hari). */
  async sendSelfPickupReminder(input: ReminderNotificationInput): Promise<boolean> {
    const { businessName, businessAddress, openingHoursText } = await this.getBusinessMeta();

    const message =
      `Halo *${input.customerName}*,\n` +
      `Pengingat ambil cucian: pesanan *(${input.orderCode})* sudah selesai diproses, bersih, dan wangi. Silakan mengambil cucian Anda di outlet kami:\n` +
      `${businessAddress}\n` +
      `Jam buka: ${openingHoursText}\n\n` +
      `Terima kasih — *${businessName}*`;

    return this.sendMessage(input.customerPhone, message);
  }

  private buildOrderStatusMessage(
    input: OrderStatusNotificationInput,
    ctx: {
      businessName: string;
      businessAddress: string;
      openingHoursText: string;
      orderLink: string;
      receiptLink: string;
    },
  ): string | null {
    const unitLabel = input.unit === 'ITEM' ? 'item' : 'kg';
    const amountText = this.formatIDR(input.totalPrice);
    const courierText = input.courierName
      ? ` oleh kurir *${input.courierName}*${input.courierPhone ? ` (${input.courierPhone})` : ''}`
      : '';

    const templates: Record<OrderStatus, string> = {
      [OrderStatus.PICKED_UP]:
        `Halo *${input.customerName}*,\nPesanan *${input.orderCode}* (${input.serviceName}) telah diterima/dijemput oleh tim *${ctx.businessName}*. Kami akan mengabari lagi setelah cucian ditimbang.`,
      [OrderStatus.WEIGHED]:
        `Halo *${input.customerName}*,\nCucian pesanan *${input.orderCode}* (${input.serviceName}) sudah ditimbang dengan berat *${input.weightKg ?? '0'} ${unitLabel}*. Admin akan segera menerbitkan total tagihan resmi.`,
      [OrderStatus.AWAITING_PAYMENT]:
        `Halo *${input.customerName}*,\nTagihan pesanan *${input.orderCode}* (${input.serviceName}${input.weightKg ? ` · ${input.weightKg} ${unitLabel}` : ''}) sebesar *${amountText}* telah diterbitkan!\n\nSilakan bayar via QRIS atau Virtual Account di:\n${ctx.orderLink}\n\nTerima kasih — *${ctx.businessName}*`,
      [OrderStatus.PAID]:
        `Terima kasih *${input.customerName}*!\nPembayaran pesanan *${input.orderCode}* sebesar *${amountText}* telah *LUNAS*. Cucian Anda segera kami proses.\n\nLihat nota digital resmi:\n${ctx.receiptLink}\n\n*${ctx.businessName}*`,
      [OrderStatus.COMPLETED]: input.deliveryAddress
        ? `Halo *${input.customerName}*,\nCucian pesanan *${input.orderCode}* sudah *SELESAI* dan sedang dipersiapkan untuk diantar ke alamat Anda.\n\n*${ctx.businessName}*`
        : `Halo *${input.customerName}*,\nCucian pesanan *${input.orderCode}* sudah *SELESAI* dan siap diambil di *${ctx.businessAddress}*.\nJam buka: ${ctx.openingHoursText}\n\n*${ctx.businessName}*`,
      [OrderStatus.OUT_FOR_DELIVERY]:
        `Halo *${input.customerName}*,\nCucian pesanan *${input.orderCode}* sedang *DIANTAR*${courierText} menuju alamat Anda${input.deliveryAddress ? ` (${input.deliveryAddress})` : ''}.\n\n*${ctx.businessName}*`,
      [OrderStatus.DELIVERED]:
        `Halo *${input.customerName}*,\nPesanan *${input.orderCode}* telah selesai diserahkan. Terima kasih telah mempercayakan cucian Anda kepada *${ctx.businessName}*!`,
      [OrderStatus.CANCELLED]:
        `Halo *${input.customerName}*,\nPesanan *${input.orderCode}* telah *DIBATALKAN*.${input.note ? `\nCatatan: ${input.note}` : ''}\n\nHubungi kami bila membutuhkan bantuan — *${ctx.businessName}*`,
    };

    return templates[input.status] ?? null;
  }

  private formatIDR(amount: string | number | null | undefined): string {
    const numeric = Number(amount ?? 0);
    if (!Number.isFinite(numeric)) {
      return 'Rp 0';
    }
    return `Rp ${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(numeric)}`;
  }

  private getFrontendUrl(): string {
    return (process.env.FRONTEND_URL || 'https://achila-laundary.web.id').replace(/\/+$/, '');
  }

  private async getBusinessName(): Promise<string> {
    const meta = await this.getBusinessMeta();
    return meta.businessName;
  }

  private async getBusinessMeta(): Promise<{
    businessName: string;
    businessAddress: string;
    openingHoursText: string;
  }> {
    const fallbackAddress = 'Jl. Pramuka No. 60, Depan Universitas Malahayati, Bandar Lampung';
    const fallbackHours = '07:30–21:00';
    try {
      const settings = await this.settingsService?.find();
      return {
        businessName: settings?.businessName || 'Achilla Laundry',
        businessAddress:
          settings?.businessAddress && settings.businessAddress !== 'Belum diatur'
            ? settings.businessAddress
            : fallbackAddress,
        openingHoursText: this.formatOpeningHoursText(settings?.openingHours, fallbackHours),
      };
    } catch {
      return {
        businessName: 'Achilla Laundry',
        businessAddress: fallbackAddress,
        openingHoursText: fallbackHours,
      };
    }
  }

  private formatOpeningHoursText(
    openingHours: Record<string, OpeningHoursEntry> | undefined,
    fallback: string,
  ): string {
    if (!openingHours) {
      return fallback;
    }

    const dayOrder: Array<[string, string]> = [
      ['mon', 'Senin'],
      ['tue', 'Selasa'],
      ['wed', 'Rabu'],
      ['thu', 'Kamis'],
      ['fri', 'Jumat'],
      ['sat', 'Sabtu'],
      ['sun', 'Minggu'],
    ];

    const openEntries = dayOrder
      .map(([key, label]) => ({ label, entry: openingHours[key] }))
      .filter((item): item is { label: string; entry: OpeningHoursEntry } => Boolean(item.entry?.isOpen));

    if (openEntries.length === 0) {
      return fallback;
    }

    const first = openEntries[0]!.entry;
    const sameSchedule = openEntries.every(
      (item) => item.entry.open === first.open && item.entry.close === first.close,
    );
    if (sameSchedule) {
      const range =
        openEntries.length === 1
          ? openEntries[0]!.label
          : `${openEntries[0]!.label}–${openEntries[openEntries.length - 1]!.label}`;
      return `${range}, ${first.open}–${first.close}`;
    }

    return openEntries.map((item) => `${item.label} ${item.entry.open}–${item.entry.close}`).join(', ');
  }
}
