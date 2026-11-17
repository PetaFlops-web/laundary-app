import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Skeleton } from '../../components/feedback/Skeleton'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Pagination } from '../../components/ui/Pagination'
import { CreateOrderModal } from '../../features/orders/components/CreateOrderModal'
import { OrderFilters } from '../../features/orders/components/OrderFilters'
import { OrderStatusBadge } from '../../features/orders/components/OrderStatusBadge'
import { useAdminOrders } from '../../features/orders/hooks/useOrders'
import type { QueryOrdersParams } from '../../features/orders/types/order.dto'
import { formatDateTime, formatIDR } from '../../utils/format'

/** FR-31: daftar & manajemen pesanan (admin). */
export function AdminOrdersPage() {
  const [params, setParams] = useState<QueryOrdersParams>({ page: 1, limit: 20 })
  const [createOpen, setCreateOpen] = useState(false)
  const { data, isLoading, isError } = useAdminOrders(params)

  const orders = data?.data ?? []
  const meta = data?.meta

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy">Pesanan</h1>
          <p className="mt-1 text-sm text-muted">
            Buat pesanan dari booking, timbang, tetapkan harga, dan ubah status alur.
          </p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
          Buat Pesanan
        </Button>
      </div>

      <Card>
        <OrderFilters value={params} onChange={setParams} withSearch />
      </Card>

      {isLoading && <Skeleton className="h-64 w-full rounded-3xl" />}

      {isError && (
        <p className="text-sm text-red-600">Gagal memuat pesanan. Silakan muat ulang halaman.</p>
      )}

      {!isLoading && !isError && orders.length === 0 && (
        <p className="text-sm text-muted">Belum ada pesanan.</p>
      )}

      {orders.length > 0 && (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="border-b border-line-soft bg-tint text-left text-xs font-semibold text-muted">
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Pelanggan</th>
                  <th className="px-4 py-3">Layanan</th>
                  <th className="px-4 py-3">Berat</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Dibuat</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const unit = order.service?.unit === 'ITEM' ? 'item' : 'kg'

                  return (
                    <tr key={order.id} className="border-b border-line-soft last:border-0">
                      <td className="px-4 py-3 font-mono text-xs text-navy">{order.code}</td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-navy">{order.customerName}</span>
                        <span className="mt-0.5 block text-xs text-muted">
                          {order.customerPhone}
                          {order.userId ? '' : ' · walk-in'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-ink">{order.service?.name ?? '—'}</td>
                      <td className="px-4 py-3 text-ink">
                        {order.weightKg ? `${order.weightKg} ${unit}` : '—'}
                      </td>
                      <td className="px-4 py-3 text-ink">
                        {order.totalPrice ? formatIDR(order.totalPrice) : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-muted">
                        {formatDateTime(order.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to={`/admin/orders/${order.id}`}
                          className="text-sm font-semibold text-brand-strong hover:underline"
                        >
                          Kelola →
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {meta && (
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          onChange={(page) => setParams((prev) => ({ ...prev, page }))}
        />
      )}

      <CreateOrderModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  )
}
