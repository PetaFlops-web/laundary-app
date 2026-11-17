import { ArrowLeft, MapPin, Package, Scale, Wallet } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Skeleton } from '../components/feedback/Skeleton'
import { Card } from '../components/ui/Card'
import { OrderStatusBadge } from '../features/orders/components/OrderStatusBadge'
import { OrderTimeline } from '../features/orders/components/OrderTimeline'
import { useMyOrder } from '../features/orders/hooks/useOrders'
import { OrderPaymentPanel } from '../features/payments/components/OrderPaymentPanel'
import { formatDateTime, formatIDR, formatUnit } from '../utils/format'

/** FR-35: detail & pelacakan pesanan pelanggan. */
export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: order, isLoading, isError } = useMyOrder(id)

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-5 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-28 w-full rounded-3xl" />
        <Skeleton className="h-56 w-full rounded-3xl" />
      </div>
    )
  }

  if (isError || !order) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <Card className="space-y-3 text-center">
          <p className="text-sm text-muted">Pesanan tidak ditemukan atau tidak dapat diakses.</p>
          <Link to="/orders" className="text-sm font-semibold text-brand-strong hover:underline">
            ← Kembali ke daftar pesanan
          </Link>
        </Card>
      </div>
    )
  }

  const unit = order.service?.unit === 'ITEM' ? 'item' : 'kg'

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-navy"
      >
        <ArrowLeft className="h-4 w-4" />
        Daftar pesanan
      </Link>

      <Card className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-xs text-muted">{order.code}</p>
            <h1 className="mt-0.5 text-xl font-extrabold tracking-tight text-navy">
              {order.service?.name ?? 'Layanan'}
            </h1>
            <p className="text-sm text-muted">Dibuat {formatDateTime(order.createdAt)}</p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>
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

        {order.suggestedPrice && order.totalPrice !== order.suggestedPrice && (
          <p className="text-xs text-muted">
            Saran sistem saat ditimbang: {formatIDR(order.suggestedPrice)}
          </p>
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
            Pengantaran oleh {order.delivery.courierName ?? 'kurir'} ke {order.delivery.address}
            {order.delivery.deliveredAt
              ? ` · diterima ${formatDateTime(order.delivery.deliveredAt)}`
              : ''}
          </div>
        )}
      </Card>

      <OrderPaymentPanel order={order} />

      <OrderTimeline logs={order.statusLogs ?? []} />
    </div>
  )
}
