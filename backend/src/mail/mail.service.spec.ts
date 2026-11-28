import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import nodemailer from 'nodemailer';
import { MailService } from './mail.service.js';

describe('MailService', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.restoreAllMocks();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('tidak crash dan log warning jika kredensial SMTP belum diisi', async () => {
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;

    const service = new MailService();
    const result = await service.sendMail({
      to: 'test@example.com',
      subject: 'Test',
      text: 'Halo',
    });

    expect(result).toBe(false);
  });

  it('menginisialisasi transporter jika kredensial SMTP valid dan berhasil mengirim email', async () => {
    process.env.SMTP_HOST = 'smtp.sumopod.com';
    process.env.SMTP_PORT = '465';
    process.env.SMTP_SECURE = 'true';
    process.env.SMTP_USER = 'valid_user';
    process.env.SMTP_PASS = 'valid_pass';

    const sendMailMock = vi.fn().mockResolvedValue({ messageId: 'msg-123' });
    vi.spyOn(nodemailer, 'createTransport').mockReturnValue({
      sendMail: sendMailMock,
    } as unknown as ReturnType<typeof nodemailer.createTransport>);

    const service = new MailService();
    const result = await service.sendMail({
      to: 'user@example.com',
      subject: 'Uji Coba',
      text: 'Pesan uji coba',
    });

    expect(result).toBe(true);
    expect(sendMailMock).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'user@example.com',
        subject: 'Uji Coba',
        text: 'Pesan uji coba',
      }),
    );
  });

  it('mengembalikan false jika pengiriman transporter gagal', async () => {
    process.env.SMTP_USER = 'valid_user';
    process.env.SMTP_PASS = 'valid_pass';

    const sendMailMock = vi.fn().mockRejectedValue(new Error('Connection timeout'));
    vi.spyOn(nodemailer, 'createTransport').mockReturnValue({
      sendMail: sendMailMock,
    } as unknown as ReturnType<typeof nodemailer.createTransport>);

    const service = new MailService();
    const result = await service.sendMail({
      to: 'user@example.com',
      subject: 'Uji Coba',
      text: 'Pesan uji coba',
    });

    expect(result).toBe(false);
  });

  it('sendPasswordResetEmail memformat email dengan tautan reset', async () => {
    process.env.SMTP_USER = 'valid_user';
    process.env.SMTP_PASS = 'valid_pass';

    const sendMailMock = vi.fn().mockResolvedValue({ messageId: 'reset-123' });
    vi.spyOn(nodemailer, 'createTransport').mockReturnValue({
      sendMail: sendMailMock,
    } as unknown as ReturnType<typeof nodemailer.createTransport>);

    const service = new MailService();
    const resetLink = 'http://localhost:5173/reset-password?token=abcdef123456';
    const result = await service.sendPasswordResetEmail('pelanggan@example.com', resetLink);

    expect(result).toBe(true);
    expect(sendMailMock).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'pelanggan@example.com',
        subject: 'Atur Ulang Kata Sandi Akun Achilla Laundry',
        text: expect.stringContaining(resetLink),
        html: expect.stringContaining(resetLink),
      }),
    );
  });
});
