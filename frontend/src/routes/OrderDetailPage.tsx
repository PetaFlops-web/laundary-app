import { ArrowLeft, MapPin, MessageCircle, Package, Scale, Wallet } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Skeleton } from '../components/feedback/Skeleton'
import { OrderStatusBadge } from '../features/orders/components/OrderStatusBadge'
import { OrderTimeline } from '../features/orders/components/OrderTimeline'
import { useMyOrder } from '../features/orders/hooks/useOrders'
import { OrderPaymentPanel } from '../features/payments/components/OrderPaymentPanel'
import { formatDateTime, formatIDR, formatUnit } from '../utils/format'

/** FR-35: detail & pelacakan pesanan pelanggan (diselaraskan palet 60-30-10). */
export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  useEffect(() => {
    const transactionStatus = searchParams.get('transaction_status')
    const statusCode = searchParams.get('status_code')
    if (
      id &&
      (transactionStatus === 'settlement' ||
        transactionStatus === 'capture' ||
        statusCode === '200')
    ) {
      navigate(`/orders/${id}/payment/success`, { replace: true })
    }
  }, [id, searchParams, navigate])

  const { data: order, isLoading, isError } = useMyOrder(id, {
    refetchInterval: 3000,
  })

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
        <div className="space-y-3 rounded-3xl border border-ed-sky-soft/75 bg-white p-8 text-center">
          <p className="font-ed-body text-sm text-ed-body">
            Pesanan tidak ditemukan atau tidak dapat diakses.
          </p>
          <Link
            to="/profil?tab=orders"
            className="inline-flex h-10 items-center justify-center rounded-full border border-ed-sky bg-white px-5 font-ed-body text-sm font-semibold text-ed-sky-deep hover:bg-ed-ice"
          >
            ← Kembali ke riwayat pesanan
          </Link>
        </div>
      </div>
    )
  }

  const unit = order.service?.unit === 'ITEM' ? 'item' : 'kg'

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-6 md:py-10 lg:px-8">
      <Link
        to="/profil?tab=orders"
        className="hidden items-center gap-1.5 font-ed-body text-sm font-semibold text-ed-sky-deep transition-colors hover:text-ed-ink md:inline-flex"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali ke Pesanan &amp; Transaksi</span>
      </Link>

      <header className="animate-ed-fade-up flex flex-wrap items-start justify-between gap-3 rounded-3xl border border-ed-sky-soft/75 bg-white p-5 sm:p-6">
        <div>
          <p className="font-ed-mono text-xs font-semibold text-ed-muted">{order.code}</p>
          <h1 className="mt-0.5 font-ed-heading text-xl font-bold tracking-tight text-ed-ink sm:text-2xl">
            {order.service?.name ?? 'Layanan'}
          </h1>
          <p className="mt-0.5 font-ed-body text-xs text-ed-body sm:text-sm">
            Dibuat {formatDateTime(order.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={`/chat?orderId=${order.id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ed-sky bg-ed-ice px-3.5 font-ed-body text-xs font-semibold text-ed-sky-deep transition-colors hover:bg-ed-sky-soft/35"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Chat Admin</span>
          </Link>
          <OrderStatusBadge status={order.status} />
        </div>
      </header>

      <section
        style={{ animationDelay: '70ms' }}
        className="animate-ed-fade-up space-y-4 rounded-3xl border border-ed-sky-soft/75 bg-white p-5 sm:p-6"
      >
        <h2 className="font-ed-heading text-base font-bold text-ed-ink">Rincian Pesanan</h2>
        <dl className="grid gap-3 font-ed-body text-sm sm:grid-cols-2">
          <div className="flex items-center gap-2.5">
            <Package className="h-4 w-4 shrink-0 text-ed-sky-deep" aria-hidden="true" />
            <dt className="text-ed-muted">Layanan</dt>
            <dd className="font-semibold text-ed-ink">{order.service?.name ?? '—'}</dd>
          </div>
          <div className="flex items-center gap-2.5">
            <Scale className="h-4 w-4 shrink-0 text-ed-sky-deep" aria-hidden="true" />
            <dt className="text-ed-muted">Berat</dt>
            <dd className="font-semibold text-ed-ink">
              {order.weightKg ? `${order.weightKg} ${unit}` : 'belum ditimbang'}
            </dd>
          </div>
          <div className="flex items-center gap-2.5">
            <Wallet className="h-4 w-4 shrink-0 text-ed-sky-deep" aria-hidden="true" />
            <dt className="text-ed-muted">Total</dt>
            <dd className="font-ed-mono font-bold text-ed-sky-deep">
              {order.totalPrice ? formatIDR(order.totalPrice) : 'belum ditetapkan'}
            </dd>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 shrink-0 text-ed-sky-deep" aria-hidden="true" />
            <dt className="text-ed-muted">Antar</dt>
            <dd className="font-semibold text-ed-ink">
              {order.deliveryAddress ?? 'ambil di tempat'}
            </dd>
          </div>
        </dl>

        {order.service && (
          <p className="font-ed-body text-xs text-ed-muted">
            Tarif dasar: {formatIDR(order.service.price)}{' '}
            {formatUnit(order.service.unit === 'ITEM' ? 'ITEM' : 'KG')}
          </p>
        )}

        {order.suggestedPrice && order.totalPrice !== order.suggestedPrice && (
          <p className="font-ed-body text-xs text-ed-muted">
            Saran sistem saat ditimbang: {formatIDR(order.suggestedPrice)}
          </p>
        )}

        {order.priceNote && (
          <p className="rounded-2xl border border-ed-sky-soft/60 bg-ed-bg px-4 py-2.5 font-ed-body text-xs text-ed-body">
            Catatan harga: {order.priceNote}
          </p>
        )}

        {order.notes && (
          <p className="rounded-2xl border border-ed-sky-soft/60 bg-ed-bg px-4 py-2.5 font-ed-body text-xs text-ed-body">
            Catatan: {order.notes}
          </p>
        )}

        {order.delivery && (
          <div className="rounded-2xl border border-ed-sky-soft/60 bg-ed-ice/60 px-4 py-3 font-ed-body text-xs text-ed-ink">
            Pengantaran oleh {order.delivery.courierName ?? 'kurir'} ke {order.delivery.address}
            {order.delivery.deliveredAt
              ? ` · diterima ${formatDateTime(order.delivery.deliveredAt)}`
              : ''}
          </div>
        )}
      </section>

      <OrderPaymentPanel order={order} />

      <OrderTimeline logs={order.statusLogs ?? []} />
    </div>
  )
}
