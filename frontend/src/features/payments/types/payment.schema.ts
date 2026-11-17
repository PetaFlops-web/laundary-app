import type { BadgeVariant } from '../../../components/ui/Badge'
import type { PaymentStatus } from './payment.dto'

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  PENDING: 'Menunggu Pembayaran',
  PAID: 'Terbayar',
  FAILED: 'Gagal',
  EXPIRED: 'Kedaluwarsa',
  CANCELLED: 'Dibatalkan',
}

export const PAYMENT_STATUS_VARIANT: Record<PaymentStatus, BadgeVariant> = {
  PENDING: 'warning',
  PAID: 'success',
  FAILED: 'danger',
  EXPIRED: 'neutral',
  CANCELLED: 'neutral',
}

export const PAYMENT_STATUS_OPTIONS = (Object.keys(PAYMENT_STATUS_LABEL) as PaymentStatus[]).map(
  (value) => ({ value, label: PAYMENT_STATUS_LABEL[value] }),
)

/** Label metode pembayaran dari nilai `method` Midtrans/kasir. */
export function paymentMethodLabel(method: string | null): string {
  if (!method) {
    return '—'
  }

  return method.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase())
}
