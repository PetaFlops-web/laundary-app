import { CreditCard, RefreshCw } from 'lucide-react'
import { useToast } from '../../../components/feedback/toast-context'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { getApiErrorMessage } from '../../../utils/api-error'
import { formatDateTime, formatIDR } from '../../../utils/format'
import { useCreatePayment, useMyPayment } from '../hooks/usePayments'
import { PaymentStatusBadge } from './PaymentStatusBadge'
import type { Order } from '../../orders/types/order.dto'

interface OrderPaymentPanelProps {
  order: Order
}

/** FR-40..FR-42, FR-44: panel pembayaran pesanan pelanggan (Midtrans Snap). */
export function OrderPaymentPanel({ order }: OrderPaymentPanelProps) {
  const toast = useToast()
  const { data: payment, isLoading, isFetching, refetch } = useMyPayment(order.id)
  const createPayment = useCreatePayment()

  const canPay = order.status === 'AWAITING_PAYMENT'

  const handlePay = async () => {
    try {
      await createPayment.mutateAsync(order.id)
      toast.show({ variant: 'success', message: 'Transaksi pembayaran berhasil dibuat.' })
      await refetch()
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal membuat transaksi pembayaran.'),
      })
    }
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-bold text-navy">
          <CreditCard className="h-4 w-4 text-muted" />
          Pembayaran
        </h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          isLoading={isFetching}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          onClick={() => void refetch()}
        >
          Cek Status
        </Button>
      </div>

      {isLoading && <p className="text-sm text-muted">Memuat status pembayaran…</p>}

      {!isLoading && !payment && (
        <p className="text-sm text-muted">Belum ada transaksi pembayaran untuk pesanan ini.</p>
      )}

      {payment && (
        <dl className="space-y-2 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Status</dt>
            <dd>
              <PaymentStatusBadge status={payment.status} />
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Jumlah</dt>
            <dd className="font-semibold text-navy">{formatIDR(payment.grossAmount)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Dibuat</dt>
            <dd className="text-ink">{formatDateTime(payment.createdAt)}</dd>
          </div>
          {payment.expiresAt && (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Berlaku sampai</dt>
              <dd className="text-ink">{formatDateTime(payment.expiresAt)}</dd>
            </div>
          )}
          {payment.paidAt && (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Dibayar</dt>
              <dd className="text-ink">{formatDateTime(payment.paidAt)}</dd>
            </div>
          )}
        </dl>
      )}

      {payment?.status === 'PENDING' && payment.paymentUrl && (
        <a
          href={payment.paymentUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-11 items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-strong"
        >
          Lanjut ke Halaman Pembayaran
        </a>
      )}

      {canPay && !payment && (
        <Button type="button" isLoading={createPayment.isPending} onClick={handlePay}>
          Bayar Sekarang
        </Button>
      )}

      {!canPay && !payment && (
        <p className="text-xs text-muted">
          Pembayaran tersedia setelah admin menetapkan harga pesanan.
        </p>
      )}
    </Card>
  )
}
