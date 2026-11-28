import { z } from 'zod'

export const courierSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama kurir minimal 2 karakter')
    .max(100, 'Nama maksimal 100 karakter'),
  phone: z
    .string()
    .trim()
    .min(8, 'Nomor telepon minimal 8 digit')
    .max(20, 'Nomor telepon maksimal 20 digit')
    .regex(/^[0-9+\-\s]+$/, 'Format nomor telepon tidak valid'),
  vehiclePlate: z
    .string()
    .trim()
    .max(20, 'Nomor plat maksimal 20 karakter')
    .optional()
    .or(z.literal('')),
})

export type CourierFormInput = z.infer<typeof courierSchema>
