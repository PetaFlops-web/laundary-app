import { z } from 'zod'
import type { DayKey } from './settings.dto'

export const DAY_ORDER: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

export const DAY_LABEL: Record<DayKey, string> = {
  mon: 'Senin',
  tue: 'Selasa',
  wed: 'Rabu',
  thu: 'Kamis',
  fri: 'Jumat',
  sat: 'Sabtu',
  sun: 'Minggu',
}

const HHMM = /^\d{2}:\d{2}$/

const openingHourSchema = z.object({
  open: z.string().trim().regex(HHMM, 'Format HH:MM'),
  close: z.string().trim().regex(HHMM, 'Format HH:MM'),
  isOpen: z.enum(['true', 'false']),
})

const intInRange = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, `${label} harus angka bulat`)
    .refine((value) => Number(value) >= min && Number(value) <= max, `${label} harus ${min}–${max}`)

/** FR-15: form pengaturan usaha (admin). */
export const settingsSchema = z.object({
  businessName: z.string().trim().min(1, 'Nama usaha wajib diisi').max(100, 'Maksimal 100 karakter'),
  businessAddress: z
    .string()
    .trim()
    .min(1, 'Alamat wajib diisi')
    .max(500, 'Alamat maksimal 500 karakter'),
  businessPhone: z
    .string()
    .trim()
    .min(8, 'Telepon minimal 8 karakter')
    .max(20, 'Telepon maksimal 20 karakter'),
  whatsappNumber: z
    .string()
    .trim()
    .min(8, 'Nomor WhatsApp minimal 8 karakter')
    .max(20, 'Nomor WhatsApp maksimal 20 karakter'),
  pickupEnabled: z.enum(['true', 'false']),
  pickupArea: z.string().trim().max(1000, 'Maksimal 1000 karakter').optional(),
  deliveryEnabled: z.enum(['true', 'false']),
  deliveryArea: z.string().trim().max(1000, 'Maksimal 1000 karakter').optional(),
  mapLink: z.string().trim().max(500, 'Maksimal 500 karakter').optional(),
  paymentReminderDays: intInRange(1, 30, 'Batas hari pengingat'),
  paymentExpiryHours: intInRange(1, 168, 'Masa berlaku transaksi'),
  maxPendingBookings: intInRange(1, 20, 'Batas booking PENDING'),
  openingHours: z.object({
    mon: openingHourSchema,
    tue: openingHourSchema,
    wed: openingHourSchema,
    thu: openingHourSchema,
    fri: openingHourSchema,
    sat: openingHourSchema,
    sun: openingHourSchema,
  }),
})

export type SettingsFormInput = z.infer<typeof settingsSchema>
