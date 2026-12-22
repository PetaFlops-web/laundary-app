import { Injectable, Logger } from '@nestjs/common';
import nodemailer, { type Transporter } from 'nodemailer';

export interface SendMailOptions {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter | null = null;

  constructor() {
    this.initTransporter();
  }

  private initTransporter(): void {
    const host = process.env.SMTP_HOST || 'smtp.sumopod.com';
    const port = Number(process.env.SMTP_PORT) || 465;
    const secure = process.env.SMTP_SECURE !== 'false';
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!user || user === 'your_username' || !pass || pass === 'your_password') {
      this.logger.warn(
        'Kredensial SMTP_USER / SMTP_PASS belum dikonfigurasi di .env. Email tidak akan terkirim nyata.',
      );
      return;
    }

    try {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
      });
      this.logger.log(`Nodemailer transporter siap via ${host}:${port} (SSL: ${secure})`);
    } catch (err) {
      this.logger.error(`Gagal inisialisasi transporter Nodemailer: ${String(err)}`);
    }
  }

  /**
   * Kirim email generik.
   */
  async sendMail(options: SendMailOptions): Promise<boolean> {
    const from = process.env.SMTP_FROM || '"Achilla Laundry" <no-reply@achillalaundry.com>';

    if (!this.transporter) {
      this.logger.warn(
        `Transporter SMTP belum siap. Pesan ke ${options.to} ("${options.subject}") dibatalkan.`,
      );
      return false;
    }

    try {
      const info = await this.transporter.sendMail({
        from,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
      });

      this.logger.log(`Email terkirim ke ${options.to} [ID: ${info.messageId}]`);
      return true;
    } catch (err) {
      this.logger.error(`Gagal mengirim email ke ${options.to}: ${String(err)}`);
      return false;
    }
  }

  /**
   * Kirim email tautan reset kata sandi (FR-06 / PRD §11 no. 2).
   */
  async sendPasswordResetEmail(to: string, resetLink: string): Promise<boolean> {
    const subject = 'Atur Ulang Kata Sandi Akun Achilla Laundry';
    const text = `Halo,\n\nKami menerima permintaan untuk mengatur ulang kata sandi akun Achilla Laundry Anda.\n\nSilakan klik tautan berikut untuk membuat kata sandi baru:\n${resetLink}\n\nTautan ini hanya berlaku selama 60 menit. Jika Anda tidak merasa melakukan permintaan ini, abaikan email ini.\n\nSalam,\nTim Achilla Laundry`;

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f7f6; margin: 0; padding: 20px; }
    .container { max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e4e9ee; padding: 32px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    .header { text-align: center; padding-bottom: 24px; border-bottom: 1px dashed #c4c6cf; }
    .brand { font-size: 20px; font-weight: 800; color: #001e3e; letter-spacing: 0.5px; }
    .content { padding: 24px 0; color: #43474e; font-size: 14px; line-height: 1.6; }
    .btn-container { text-align: center; margin: 28px 0; }
    .btn { background-color: #2563eb; color: #ffffff !important; text-decoration: none; padding: 12px 28px; border-radius: 10px; font-weight: 700; font-size: 14px; display: inline-block; }
    .note { font-size: 12px; color: #6b6d75; background: #f0f5fa; padding: 12px 16px; border-radius: 8px; margin-top: 20px; }
    .footer { text-align: center; padding-top: 20px; border-top: 1px dashed #c4c6cf; font-size: 11px; color: #6b6d75; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="brand">🧺 ACHILLA LAUNDRY</div>
      <p style="margin: 4px 0 0 0; font-size: 12px; color: #6b6d75;">Layanan Cuci Kiloan &amp; Satuan Berkualitas</p>
    </div>
    <div class="content">
      <p>Halo,</p>
      <p>Kami menerima permintaan untuk mengatur ulang kata sandi akun Achilla Laundry Anda.</p>
      <div class="btn-container">
        <a href="${resetLink}" class="btn" target="_blank" rel="noopener noreferrer">Atur Ulang Kata Sandi Saya</a>
      </div>
      <p>Atau salin tautan berikut ke browser Anda jika tombol di atas tidak dapat diklik:</p>
      <p style="word-break: break-all; font-family: monospace; font-size: 12px; color: #2563eb;">${resetLink}</p>
      <div class="note">
        ⏱️ Tautan ini berlaku selama <strong>60 menit</strong>. Jika Anda tidak meminta reset kata sandi, akun Anda tetap aman dan email ini dapat diabaikan.
      </div>
    </div>
    <div class="footer">
      &copy; ${new Date().getFullYear()} Achilla Laundry. Jl. Pramuka No. 60, Depan Universitas Malahayati, Bandar Lampung.
    </div>
  </div>
</body>
</html>
    `.trim();

    return this.sendMail({ to, subject, text, html });
  }
}
