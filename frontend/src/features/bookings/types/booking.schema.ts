import { z } from 'zod'
import type { BookingStatus } from './booking.dto'

/** FR-20/FR-21: form booking. Alamat boleh kosong (backend memakai alamat profil),
 *  tetapi bila diisi wajib 10–300 karakter. */
export const bookingSchema = z
  .object({
    serviceId: z.string().min(1, 'Pilih layanan terlebih dahulu'),
    estimatedQuantity: z.string().trim().optional(),
    handoverType: z.enum(['PICKUP', 'DROP_OFF']),
    fulfillmentType: z.enum(['DELIVERY', 'SELF_PICKUP']),
    pickupAddress: z.string().trim().optional(),
    deliveryAddress: z.string().trim().optional(),
    notes: z.string().trim().max(500, 'Catatan maksimal 500 karakter').optional(),
  })
  .refine((data) => !data.estimatedQuantity || /^\d+(\.\d{1,2})?$/.test(data.estimatedQuantity), {
    message: 'Estimasi harus angka (maksimal 2 desimal)',
    path: ['estimatedQuantity'],
  })
  .refine(
    (data) =>
      !(
        data.handoverType === 'PICKUP' &&
        data.pickupAddress &&
        (data.pickupAddress.length < 10 || data.pickupAddress.length > 300)
      ),
    { message: 'Alamat jemput harus 10–300 karakter', path: ['pickupAddress'] },
  )
  .refine(
    (data) =>
      !(
        data.fulfillmentType === 'DELIVERY' &&
        data.deliveryAddress &&
        (data.deliveryAddress.length < 10 || data.deliveryAddress.length > 300)
      ),
    { message: 'Alamat antar harus 10–300 karakter', path: ['deliveryAddress'] },
  )

export type BookingFormInput = z.infer<typeof bookingSchema>

/** FR-25: konfirmasi / tolak booking oleh admin. */
export const bookingStatusSchema = z
  .object({
    status: z.enum(['CONFIRMED', 'REJECTED']),
    rejectionReason: z.string().trim().optional(),
    pickupCourierId: z.string().optional(),
    pickupCourierName: z.string().trim().max(100, 'Nama kurir maksimal 100 karakter').optional(),
    pickupCourierPhone: z.string().trim().max(20, 'Nomor HP maksimal 20 digit').optional(),
  })
  .refine(
    (data) => data.status !== 'REJECTED' || (data.rejectionReason?.length ?? 0) >= 1,
    { message: 'Alasan penolakan wajib diisi', path: ['rejectionReason'] },
  )
  .refine((data) => (data.rejectionReason?.length ?? 0) <= 500, {
    message: 'Alasan maksimal 500 karakter',
    path: ['rejectionReason'],
  })

export type BookingStatusInput = z.infer<typeof bookingStatusSchema>

export const HANDOVER_LABEL: Record<'PICKUP' | 'DROP_OFF', string> = {
  PICKUP: 'Dijemput (pickup)',
  DROP_OFF: 'Antar sendiri (drop off)',
}

export const FULFILLMENT_LABEL: Record<'DELIVERY' | 'SELF_PICKUP', string> = {
  DELIVERY: 'Diantar ke alamat',
  SELF_PICKUP: 'Ambil sendiri',
}

export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  PENDING: 'Menunggu Konfirmasi',
  CONFIRMED: 'Dikonfirmasi',
  REJECTED: 'Ditolak',
  CANCELLED: 'Dibatalkan',
}

export const BOOKING_STATUS_OPTIONS: { value: BookingStatus; label: string }[] = (
  Object.keys(BOOKING_STATUS_LABEL) as BookingStatus[]
).map((value) => ({ value, label: BOOKING_STATUS_LABEL[value] }))
