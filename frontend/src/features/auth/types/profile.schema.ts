import { z } from 'zod'

/** FR-07: profil sendiri — nama, telepon, alamat (alamat wajib 10–300). */
export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Nama lengkap wajib diisi')
    .max(100, 'Nama maksimal 100 karakter'),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{9,20}$/, 'Format nomor telepon tidak valid (contoh: 08123456789)'),
  defaultAddress: z
    .string()
    .trim()
    .min(10, 'Alamat minimal 10 karakter')
    .max(300, 'Alamat maksimal 300 karakter'),
})

export type ProfileInput = z.infer<typeof profileSchema>

/** FR-05: ganti kata sandi (butuh kata sandi saat ini). */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Kata sandi saat ini wajib diisi'),
    newPassword: z
      .string()
      .min(8, 'Kata sandi baru minimal 8 karakter')
      .max(72, 'Kata sandi maksimal 72 karakter'),
    confirmNewPassword: z.string().min(1, 'Konfirmasi kata sandi wajib diisi'),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: 'Konfirmasi kata sandi tidak cocok',
    path: ['confirmNewPassword'],
  })

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>
