import { CheckCircle2, CreditCard, ExternalLink, RefreshCw, Sparkles } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useToast } from '../../../components/feedback/toast-context'
import { getApiErrorMessage } from '../../../utils/api-error'
import { formatDateTime, formatIDR } from '../../../utils/format'
import { useCreatePayment, useMyPayment } from '../hooks/usePayments'
import { PaymentStatusBadge } from './PaymentStatusBadge'
import type { Order } from '../../orders/types/order.dto'

interface OrderPaymentPanelProps {
  order: Order
}

/** FR-40..FR-42, FR-44: panel pembayaran pesanan pelanggan (Midtrans Snap) dengan sinkronisasi asinkron. */
export function OrderPaymentPanel({ order }: OrderPaymentPanelProps) {
  const navigate = useNavigate()
  const toast = useToast()

  const canPay = order.status === 'AWAITING_PAYMENT'

  // Sinkronisasi status asinkron setiap 3 detik jika menunggu bayar atau transaksi PENDING
  const shouldPoll = canPay || order.status === 'PICKED_UP' || order.status === 'WEIGHED'

  const {
    data: payment,
    isLoading,
    isFetching,
    refetch,
  } = useMyPayment(order.id, {
    refetchInterval: shouldPoll ? 3000 : false,
  })

  const createPayment = useCreatePayment()

  // Navigasi otomatis ke halaman transaksi berhasil saat status pembayaran terkonfirmasi PAID
  useEffect(() => {
    if (payment?.status === 'PAID' && order.status === 'PAID') {
      toast.show({ variant: 'success', message: 'Pembayaran berhasil diverifikasi!' })
      navigate(`/orders/${order.id}/payment/success`)
    }
  }, [payment?.status, order.status, order.id, navigate, toast])

  const handlePay = async () => {
    try {
      const res = await createPayment.mutateAsync(order.id)
      toast.show({ variant: 'success', message: 'Transaksi pembayaran berhasil dibuat.' })
      await refetch()

      // Jika ada paymentUrl, buka halaman pembayaran Midtrans
      if (res.paymentUrl) {
        window.open(res.paymentUrl, '_blank', 'noopener,noreferrer')
      }
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal membuat transaksi pembayaran.'),
      })
    }
  }

  return (
    <section className="space-y-4 rounded-3xl border border-ed-sky-soft/75 bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-ed-heading text-base font-bold text-ed-ink">
          <CreditCard className="h-4 w-4 text-ed-sky-deep" aria-hidden="true" />
          <span>Pembayaran</span>
        </h2>
        <button
          type="button"
          disabled={isFetching}
          onClick={() => void refetch()}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-ed-sky bg-white px-3.5 font-ed-body text-xs font-semibold text-ed-ink transition-colors hover:bg-ed-ice disabled:opacity-60"
        >
          <RefreshCw
            className={isFetching ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'}
            aria-hidden="true"
          />
          <span>Cek Status</span>
        </button>
      </div>

      {/* Indikator status live sinkron asinkron */}
      {payment?.status === 'PENDING' && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
          </span>
          <span>Menunggu konfirmasi pembayaran. Status akan diperbarui otomatis secara live…</span>
        </div>
      )}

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
        <div className="flex flex-col gap-2 pt-2">
          <a
            href={payment.paymentUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ed-coral px-5 font-ed-body text-sm font-semibold text-ed-coral-ink transition-colors hover:bg-ed-coral-hover"
          >
            <span>Lanjut ke Halaman Pembayaran</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
          <p className="text-center font-ed-body text-xs text-ed-muted">
            Setelah membayar di Midtrans, halaman ini akan otomatis berganti ke bukti pembayaran.
          </p>
        </div>
      )}

      {(payment?.status === 'PAID' ||
        order.status === 'PAID' ||
        order.status === 'OUT_FOR_DELIVERY' ||
        order.status === 'DELIVERED' ||
        order.status === 'COMPLETED') && (
        <div className="pt-2">
          <Link
            to={`/orders/${order.id}/payment/success`}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-ed-sky bg-ed-ice px-4 font-ed-body text-xs font-semibold text-ed-sky-deep transition-colors hover:bg-ed-sky-soft/35 sm:text-sm"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Lihat Bukti Pembayaran &amp; Cetak Struk</span>
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}

      {canPay &&
        (!payment ||
          payment.status === 'EXPIRED' ||
          payment.status === 'FAILED' ||
          payment.status === 'CANCELLED') && (
        <button
          type="button"
          disabled={createPayment.isPending}
          onClick={handlePay}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-ed-coral px-5 font-ed-body text-sm font-semibold text-ed-coral-ink transition-colors hover:bg-ed-coral-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {createPayment.isPending ? 'Memproses…' : payment ? 'Bayar Ulang' : 'Bayar Sekarang'}
        </button>
      )}

      {!canPay && !payment && (
        <p className="font-ed-body text-xs text-ed-muted">
          Pembayaran tersedia setelah admin outlet menetapkan harga pesanan.
        </p>
      )}
    </section>
  )
}
