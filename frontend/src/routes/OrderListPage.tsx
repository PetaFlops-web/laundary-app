import { PackagePlus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Skeleton } from '../components/feedback/Skeleton'
import { Card } from '../components/ui/Card'
import { Pagination } from '../components/ui/Pagination'
import { OrderCard } from '../features/orders/components/OrderCard'
import { OrderFilters } from '../features/orders/components/OrderFilters'
import { useMyOrders } from '../features/orders/hooks/useOrders'
import type { QueryOrdersParams } from '../features/orders/types/order.dto'

/** FR-35: daftar & pelacakan pesanan pelanggan. */
export function OrderListPage() {
  const [params, setParams] = useState<QueryOrdersParams>({ page: 1, limit: 9 })
  const { data, isLoading, isError } = useMyOrders(params)

  const orders = data?.data ?? []
  const meta = data?.meta

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy">Pesanan Saya</h1>
          <p className="mt-1 text-sm text-muted">
            Lacak status cucian, timbangan, harga, dan pembayaran.
          </p>
        </div>
        <Link
          to="/booking/baru"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-strong"
        >
          <PackagePlus className="h-4 w-4" />
          Ajukan Booking
        </Link>
      </div>

      <Card>
        <OrderFilters value={params} onChange={setParams} />
      </Card>

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-48 w-full rounded-3xl" />
          <Skeleton className="h-48 w-full rounded-3xl" />
          <Skeleton className="h-48 w-full rounded-3xl" />
        </div>
      )}

      {isError && (
        <p className="text-sm text-red-600">Gagal memuat pesanan. Silakan muat ulang halaman.</p>
      )}

      {!isLoading && !isError && orders.length === 0 && (
        <Card className="text-center">
          <p className="text-sm text-muted">
            Belum ada pesanan. Pesanan muncul setelah booking Anda dikonfirmasi admin.
          </p>
        </Card>
      )}

      {orders.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} to={`/orders/${order.id}`} />
          ))}
        </div>
      )}

      {meta && (
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          onChange={(page) => setParams((prev) => ({ ...prev, page }))}
        />
      )}
    </div>
  )
}
