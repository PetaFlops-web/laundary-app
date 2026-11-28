import { ArrowLeft, Banknote, MapPin, Package, RefreshCw, Scale, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Skeleton } from '../../components/feedback/Skeleton'
import { useToast } from '../../components/feedback/toast-context'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { OrderStatusBadge } from '../../features/orders/components/OrderStatusBadge'
import { OrderStatusModal } from '../../features/orders/components/OrderStatusModal'
import { OrderTimeline } from '../../features/orders/components/OrderTimeline'
import { PriceModal } from '../../features/orders/components/PriceModal'
import { WeighModal } from '../../features/orders/components/WeighModal'
import { useAdminOrder } from '../../features/orders/hooks/useOrders'
import type { AdminOrderStatus } from '../../features/orders/types/order.dto'
import { ADMIN_STATUS_LABEL, availableAdminActions } from '../../features/orders/types/order.schema'
import { PaymentStatusBadge } from '../../features/payments/components/PaymentStatusBadge'
import { useMarkPaidCash, useOrderPayments, useSyncOrderPayments } from '../../features/payments/hooks/usePayments'
import { paymentMethodLabel } from '../../features/payments/types/payment.schema'
import { getApiErrorMessage } from '../../utils/api-error'
import { formatDateTime, formatIDR, formatUnit } from '../../utils/format'

/** FR-31..FR-35, FR-43, FR-45: kelola satu pesanan (admin) dengan sinkronisasi status live asinkron. */
export function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const toast = useToast()
  // Auto-polling status pesanan dan transaksi setiap 4 detik untuk update asinkron
  const { data: order, isLoading, isError } = useAdminOrder(id, { refetchInterval: 4000 })
  const { data: payments, isLoading: paymentsLoading } = useOrderPayments(id, { refetchInterval: 4000 })
  const markPaidCash = useMarkPaidCash()
  const syncPayments = useSyncOrderPayments()

  const [weighOpen, setWeighOpen] = useState(false)
  const [priceOpen, setPriceOpen] = useState(false)
  const [statusAction, setStatusAction] = useState<AdminOrderStatus | null>(null)

  const handleSyncPayments = async () => {
    if (!id) return
    try {
      await syncPayments.mutateAsync(id)
      toast.show({ variant: 'success', message: 'Status pembayaran berhasil disinkronkan dengan Midtrans.' })
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal menyinkronkan status pembayaran.'),
      })
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-28 w-full rounded-3xl" />
        <Skeleton className="h-56 w-full rounded-3xl" />
      </div>
    )
  }

  if (isError || !order) {
    return (
      <Card className="space-y-3 text-center">
        <p className="text-sm text-muted">Pesanan tidak ditemukan.</p>
        <Link to="/admin/orders" className="text-sm font-semibold text-brand-strong hover:underline">
          ← Kembali ke daftar pesanan
        </Link>
      </Card>
    )
  }

  const unit = order.service?.unit === 'ITEM' ? 'item' : 'kg'
  const actions = availableAdminActions(order.status)
  const canMarkCash = !order.userId && order.status === 'AWAITING_PAYMENT'
  const hasPaid = (payments ?? []).some((payment) => payment.status === 'PAID')

  const handleMarkCash = async () => {
    try {
      await markPaidCash.mutateAsync(order.id)
      toast.show({ variant: 'success', message: 'Pesanan ditandai terbayar tunai.' })
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal menandai pembayaran tunai.'),
      })
    }
  }

  return (
    <div className="space-y-5">
      <Link
        to="/admin/orders"
        className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-navy"
      >
        <ArrowLeft className="h-4 w-4" />
        Daftar pesanan
      </Link>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-xs text-muted">{order.code}</p>
            <h1 className="mt-0.5 text-xl font-extrabold tracking-tight text-navy">
              {order.customerName}
            </h1>
            <p className="text-sm text-muted">
              {order.customerPhone}
              {order.userId ? '' : ' · walk-in'}
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        {order.status === 'PICKED_UP' && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
            <p className="text-sm font-bold text-navy">Langkah 1: Catat Berat Cucian</p>
            <p className="mt-0.5 text-xs text-muted">
              Cucian telah diambil. Timbang cucian untuk menghasilkan saran tarif otomatis.
            </p>
            <div className="mt-3">
              <Button size="sm" onClick={() => setWeighOpen(true)}>
                Catat Berat Cucian
              </Button>
            </div>
          </div>
        )}

        {order.status === 'WEIGHED' && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <p className="text-sm font-bold text-navy">Langkah 2: Terbitkan Harga ke Pelanggan</p>
            <p className="mt-0.5 text-xs text-muted">
              Berat telah dicatat ({order.weightKg} {unit}, perkiraan {formatIDR(order.suggestedPrice ?? '0')}).
              Tetapkan harga final agar tagihan diterbitkan dan pelanggan dapat membayar.
            </p>
            <div className="mt-3">
              <Button size="sm" onClick={() => setPriceOpen(true)}>
                Tetapkan &amp; Terbitkan Harga
              </Button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {order.status === 'PICKED_UP' && (
            <Button variant="outline" size="sm" onClick={() => setWeighOpen(true)}>
              Ubah Berat
            </Button>
          )}

          {order.status === 'WEIGHED' && (
            <Button variant="outline" size="sm" onClick={() => setPriceOpen(true)}>
              Tetapkan Harga
            </Button>
          )}

          {actions.map((action) => (
            <Button
              key={action}
              variant={action === 'CANCELLED' ? 'danger' : 'primary'}
              size="sm"
              onClick={() => setStatusAction(action)}
            >
              {ADMIN_STATUS_LABEL[action]}
            </Button>
          ))}

          {canMarkCash && !hasPaid && (
            <Button
              variant="outline"
              size="sm"
              isLoading={markPaidCash.isPending}
              leftIcon={<Banknote className="h-3.5 w-3.5" />}
              onClick={handleMarkCash}
            >
              Tandai Terbayar Tunai
            </Button>
          )}
        </div>

        {order.status === 'DELIVERED' && (
          <p className="text-xs text-muted">Pesanan sudah selesai — tidak ada aksi lanjutan.</p>
        )}
      </Card>

      <Card className="space-y-4">
        <h2 className="font-bold text-navy">Rincian Pesanan</h2>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 shrink-0 text-muted" />
            <dt className="text-muted">Layanan</dt>
            <dd className="font-medium text-navy">{order.service?.name ?? '—'}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 shrink-0 text-muted" />
            <dt className="text-muted">Berat</dt>
            <dd className="font-medium text-navy">
              {order.weightKg ? `${order.weightKg} ${unit}` : 'belum ditimbang'}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 shrink-0 text-muted" />
            <dt className="text-muted">Total</dt>
            <dd className="font-medium text-navy">
              {order.totalPrice ? formatIDR(order.totalPrice) : 'belum ditetapkan'}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-muted" />
            <dt className="text-muted">Antar</dt>
            <dd className="font-medium text-navy">{order.deliveryAddress ?? 'ambil di tempat'}</dd>
          </div>
        </dl>

        {order.service && (
          <p className="text-xs text-muted">
            Tarif dasar: {formatIDR(order.service.price)}{' '}
            {formatUnit(order.service.unit === 'ITEM' ? 'ITEM' : 'KG')}
          </p>
        )}

        {order.suggestedPrice && (
          <p className="text-xs text-muted">Saran sistem: {formatIDR(order.suggestedPrice)}</p>
        )}

        {order.priceNote && (
          <p className="rounded-lg bg-tint px-3 py-2 text-xs text-ink">
            Catatan harga: {order.priceNote}
          </p>
        )}

        {order.notes && (
          <p className="rounded-lg bg-tint px-3 py-2 text-xs text-ink">Catatan: {order.notes}</p>
        )}

        {order.delivery && (
          <div className="rounded-lg bg-tint px-3 py-2 text-xs text-ink">
            Kurir: {order.delivery.courierName ?? '—'} · tujuan {order.delivery.address}
            {order.delivery.dispatchedAt
              ? ` · dikirim ${formatDateTime(order.delivery.dispatchedAt)}`
              : ''}
            {order.delivery.deliveredAt
              ? ` · diterima ${formatDateTime(order.delivery.deliveredAt)}`
              : ''}
          </div>
        )}
      </Card>

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="font-bold text-navy">Riwayat Pembayaran</h2>
            <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Sinkron Live
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            isLoading={syncPayments.isPending}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            onClick={handleSyncPayments}
          >
            Sinkronkan Pembayaran
          </Button>
        </div>

        {paymentsLoading && <p className="text-sm text-muted">Memuat pembayaran…</p>}

        {!paymentsLoading && (payments ?? []).length === 0 && (
          <p className="text-sm text-muted">Belum ada pembayaran.</p>
        )}

        {(payments ?? []).length > 0 && (
          <ul className="space-y-2">
            {(payments ?? []).map((payment) => (
              <li
                key={payment.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line-soft px-3 py-2 text-sm"
              >
                <div>
                  <p className="font-semibold text-navy">{formatIDR(payment.grossAmount)}</p>
                  <p className="text-xs text-muted">
                    {payment.provider} · {paymentMethodLabel(payment.method)} ·{' '}
                    {formatDateTime(payment.createdAt)}
                  </p>
                </div>
                <PaymentStatusBadge status={payment.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <OrderTimeline logs={order.statusLogs ?? []} />

      <WeighModal
        open={weighOpen}
        order={order}
        onClose={() => setWeighOpen(false)}
        onSuccess={() => setPriceOpen(true)}
      />
      <PriceModal open={priceOpen} order={order} onClose={() => setPriceOpen(false)} />
      <OrderStatusModal
        open={Boolean(statusAction)}
        order={order}
        action={statusAction}
        onClose={() => setStatusAction(null)}
      />
    </div>
  )
}
