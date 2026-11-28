import { z } from 'zod'
import type { AdminOrderStatus, Order, OrderStatus } from './order.dto'

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PICKED_UP: 'Cucian Diterima',
  WEIGHED: 'Sudah Ditimbang',
  AWAITING_PAYMENT: 'Menunggu Pembayaran',
  PAID: 'Sudah Dibayar',
  COMPLETED: 'Selesai Dikerjakan',
  OUT_FOR_DELIVERY: 'Sedang Diantar',
  DELIVERED: 'Sudah Diterima',
  CANCELLED: 'Dibatalkan',
}

export const ORDER_STATUS_OPTIONS = (Object.keys(ORDER_STATUS_LABEL) as OrderStatus[]).map(
  (value) => ({ value, label: ORDER_STATUS_LABEL[value] }),
)

/**
 * Aksi status yang boleh dikirim ke `PATCH /admin/orders/:id/status`.
 * `PAID` tidak ada di sini — hanya sistem pembayaran yang boleh menetapkannya.
 */
export const ADMIN_STATUS_LABEL: Record<AdminOrderStatus, string> = {
  COMPLETED: 'Tandai Selesai Dikerjakan',
  OUT_FOR_DELIVERY: 'Kirim (Sedang Diantar)',
  DELIVERED: 'Tandai Sudah Diterima',
  CANCELLED: 'Batalkan Pesanan',
}

/** Transisi yang sah menurut `OrdersService.validateStatusTransition()`. */
const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PICKED_UP: ['WEIGHED', 'CANCELLED'],
  WEIGHED: ['AWAITING_PAYMENT', 'CANCELLED'],
  AWAITING_PAYMENT: ['PAID', 'CANCELLED'],
  PAID: ['COMPLETED'],
  COMPLETED: ['OUT_FOR_DELIVERY'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
}

const ADMIN_STATUSES: AdminOrderStatus[] = [
  'COMPLETED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
]

/** Aksi status admin yang tersedia dari status saat ini (sisi klien, cermin backend). */
export function availableAdminActions(status: OrderStatus): AdminOrderStatus[] {
  const allowed = ALLOWED_TRANSITIONS[status] ?? []

  return ADMIN_STATUSES.filter((action) => allowed.includes(action))
}

/** Label ringkas untuk tombol aksi cepat di daftar pesanan. */
const QUICK_STATUS_LABEL: Partial<Record<AdminOrderStatus, string>> = {
  COMPLETED: 'Selesai',
  OUT_FOR_DELIVERY: 'Kirim',
  DELIVERED: 'Diterima',
}

export type QuickAction =
  | { kind: 'weigh'; label: string }
  | { kind: 'price'; label: string }
  | { kind: 'status'; label: string; status: AdminOrderStatus }

/**
 * Aksi cepat per baris daftar pesanan (FR-32/33/34, FR-50/51).
 * Sengaja hanya alur maju — pembatalan tetap di halaman detail supaya tidak
 * terjadi salah klik di daftar. Diturunkan dari `availableAdminActions()`
 * agar tidak pernah menyimpang dari transisi yang sah.
 */
export function quickActionsFor(status: OrderStatus): QuickAction[] {
  const actions: QuickAction[] = []

  if (status === 'PICKED_UP') {
    actions.push({ kind: 'weigh', label: 'Timbang' })
  }

  if (status === 'WEIGHED') {
    actions.push({ kind: 'price', label: 'Tetapkan Harga' })
  }

  for (const next of availableAdminActions(status)) {
    const label = QUICK_STATUS_LABEL[next]

    if (label) {
      actions.push({ kind: 'status', label, status: next })
    }
  }

  return actions
}

const DECIMAL_3 = /^\d+(\.\d{1,3})?$/
const DECIMAL_2 = /^\d+(\.\d{1,2})?$/

/** FR-32: form timbang — berat > 0 kg, maksimal 3 desimal. */
export const weighSchema = z.object({
  weightKg: z
    .string()
    .trim()
    .regex(DECIMAL_3, 'Berat harus angka (mis. 3.5), maksimal 3 desimal')
    .refine((value) => Number(value) > 0, 'Berat harus lebih dari 0'),
})

export type WeighFormInput = z.infer<typeof weighSchema>

/**
 * FR-33: form harga. Aturan "`priceNote` wajib bila total berbeda dari saran sistem"
 * ditegakkan di komponen form, karena butuh nilai saran dari pesanan terkait.
 */
export const priceSchema = z.object({
  totalPrice: z
    .string()
    .trim()
    .regex(DECIMAL_2, 'Harga harus angka (mis. 35000), maksimal 2 desimal')
    .refine((value) => Number(value) > 0, 'Harga harus lebih dari 0'),
  priceNote: z.string().trim().max(500, 'Catatan maksimal 500 karakter').optional(),
})

export type PriceFormInput = z.infer<typeof priceSchema>

/** FR-34: form ubah status. */
export const orderStatusSchema = z.object({
  status: z.enum(['COMPLETED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']),
  note: z.string().trim().max(500, 'Catatan maksimal 500 karakter').optional(),
  courierId: z.string().optional(),
  courierName: z.string().trim().max(100, 'Nama kurir maksimal 100 karakter').optional(),
  deliveryAddress: z
    .string()
    .trim()
    .max(300, 'Alamat maksimal 300 karakter')
    .refine(
      (value) => value.length === 0 || value.length >= 10,
      'Alamat minimal 10 karakter bila diisi',
    )
    .optional(),
})

export type OrderStatusFormInput = z.infer<typeof orderStatusSchema>

/**
 * FR-30: form buat pesanan. Mode `BOOKING` (dari booking `CONFIRMED`) atau `WALK_IN`.
 * Aturan wajib per mode ditegakkan di komponen (`setError`) karena bergantung mode.
 */
export const createOrderFormSchema = z.object({
  mode: z.enum(['BOOKING', 'WALK_IN']),
  bookingId: z.string().trim().optional(),
  customerName: z.string().trim().max(100, 'Nama maksimal 100 karakter').optional(),
  customerPhone: z.string().trim().max(20, 'Telepon maksimal 20 karakter').optional(),
  serviceId: z.string().trim().optional(),
  deliveryAddress: z.string().trim().max(300, 'Alamat maksimal 300 karakter').optional(),
  notes: z.string().trim().max(500, 'Catatan maksimal 500 karakter').optional(),
})

export type CreateOrderFormInput = z.infer<typeof createOrderFormSchema>

/** Hitung total berat (kg) & total nominal transaksi dari daftar pesanan pelanggan. */
export function computeOrderStats(orders: Order[]): {
  totalWeightKg: number
  totalTransactions: number
} {
  let totalWeightKg = 0
  let totalTransactions = 0

  for (const item of orders) {
    const weight = Number(item.weightKg)
    if (Number.isFinite(weight)) {
      totalWeightKg += weight
    }
    const price = Number(item.totalPrice)
    if (Number.isFinite(price)) {
      totalTransactions += price
    }
  }

  return {
    totalWeightKg: Math.round(totalWeightKg * 10) / 10,
    totalTransactions,
  }
}
