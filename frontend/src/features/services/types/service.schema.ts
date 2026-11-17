import { z } from 'zod'

/** FR-11: form layanan (admin). Harga & estimasi diketik sebagai teks lalu dikonversi ke number. */
export const serviceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Nama layanan wajib diisi')
    .max(100, 'Nama maksimal 100 karakter'),
  description: z.string().trim().max(500, 'Deskripsi maksimal 500 karakter').optional(),
  type: z.enum(['REGULAR', 'EXPRESS']),
  price: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Harga harus angka bulat (Rupiah)')
    .refine((value) => Number(value) >= 1, 'Harga minimal 1'),
  unit: z.enum(['KG', 'ITEM']),
  estimatedHours: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Estimasi harus angka bulat (jam)')
    .refine((value) => Number(value) >= 1, 'Estimasi minimal 1 jam'),
  isActive: z.enum(['true', 'false']),
})

export type ServiceFormInput = z.infer<typeof serviceSchema>

export const SERVICE_TYPE_LABEL: Record<'REGULAR' | 'EXPRESS', string> = {
  REGULAR: 'Reguler',
  EXPRESS: 'Ekspres',
}

export const SERVICE_UNIT_LABEL: Record<'KG' | 'ITEM', string> = {
  KG: 'per kg',
  ITEM: 'per item',
}
