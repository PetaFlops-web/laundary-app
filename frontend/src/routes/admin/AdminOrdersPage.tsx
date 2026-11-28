import { Plus } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Skeleton } from '../../components/feedback/Skeleton'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Pagination } from '../../components/ui/Pagination'
import { CreateOrderModal } from '../../features/orders/components/CreateOrderModal'
import { OrderFilters } from '../../features/orders/components/OrderFilters'
import { OrderStatusBadge } from '../../features/orders/components/OrderStatusBadge'
import { OrderStatusModal } from '../../features/orders/components/OrderStatusModal'
import { PriceModal } from '../../features/orders/components/PriceModal'
import { WeighModal } from '../../features/orders/components/WeighModal'
import { useAdminOrders } from '../../features/orders/hooks/useOrders'
import type { AdminOrderStatus, Order, OrderStatus, QueryOrdersParams } from '../../features/orders/types/order.dto'
import { ORDER_STATUS_OPTIONS, quickActionsFor } from '../../features/orders/types/order.schema'
import { readUrlFilters, writeUrlFilters } from '../../utils/filters-url'
import { formatDateTime, formatIDR } from '../../utils/format'

// SEMUA kunci filter wajib didaftarkan (nilai `undefined` tetap terhitung sebagai kunci).
const ORDER_FILTER_DEFAULTS: QueryOrdersParams = {
  status: undefined,
  dateFrom: undefined,
  dateTo: undefined,
  search: undefined,
  page: 1,
  limit: 20,
}
const ORDER_STATUS_VALUES: string[] = ORDER_STATUS_OPTIONS.map((option) => option.value)

/** Antrean kerja admin: satu klik untuk melihat pesanan yang menunggu tindakan.
 *  Memakai filter URL yang sama dengan kartu dasbor (FR-31, FR-32, FR-33, FR-34, FR-50). */
const QUEUE_PRESETS: { status: OrderStatus; label: string }[] = [
  { status: 'PICKED_UP', label: 'Perlu Ditimbang' },
  { status: 'WEIGHED', label: 'Perlu Harga' },
  { status: 'COMPLETED', label: 'Perlu Dikirim' },
  { status: 'OUT_FOR_DELIVERY', label: 'Perlu Konfirmasi Diterima' },
]

type ActiveModal =
  | { kind: 'weigh'; order: Order }
  | { kind: 'price'; order: Order }
  | { kind: 'status'; order: Order; action: AdminOrderStatus }
  | null

/** FR-31: daftar & manajemen pesanan (admin). */
export function AdminOrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [createOpen, setCreateOpen] = useState(false)
  const [activeModal, setActiveModal] = useState<ActiveModal>(null)

  // FR-31: filter dibaca dari URL supaya tautan dari dasbor (mis. `?status=AWAITING_PAYMENT`)
  // benar-benar menyaring, dan konteks bertahan saat halaman di-refresh.
  const params = useMemo<QueryOrdersParams>(() => {
    const raw = readUrlFilters(searchParams, ORDER_FILTER_DEFAULTS)

    return {
      ...raw,
      status: raw.status && ORDER_STATUS_VALUES.includes(raw.status) ? raw.status : undefined,
    }
  }, [searchParams])

  const setParams = useCallback(
    (next: QueryOrdersParams) => {
      setSearchParams(writeUrlFilters(next, ORDER_FILTER_DEFAULTS), { replace: true })
    },
    [setSearchParams],
  )

  // Sinkronisasi status pesanan secara asinkron setiap 5 detik
  const { data, isLoading, isError } = useAdminOrders(params, {
    refetchInterval: 5000,
  })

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

      <Card className="space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Antrean kerja">
          <Button
            type="button"
            size="sm"
            variant={params.status ? 'outline' : 'primary'}
            aria-pressed={!params.status}
            onClick={() => setParams({ ...params, status: undefined, page: 1 })}
          >
            Semua
          </Button>

          {QUEUE_PRESETS.map((preset) => (
            <Button
              key={preset.status}
              type="button"
              size="sm"
              variant={params.status === preset.status ? 'primary' : 'outline'}
              aria-pressed={params.status === preset.status}
              onClick={() => setParams({ ...params, status: preset.status, page: 1 })}
            >
              {preset.label}
            </Button>
          ))}
        </div>

        <OrderFilters value={params} onChange={setParams} withSearch />
      </Card>

      {isLoading && <Skeleton className="h-64 w-full rounded-3xl" />}

      {isError && (
        <p className="text-sm text-red-600">Gagal memuat pesanan. Silakan muat ulang halaman.</p>
      )}

      {!isLoading && !isError && orders.length === 0 && (
        <p className="text-sm text-muted">
          Tidak ada pesanan untuk filter ini. Coba pilih antrean lain atau kosongkan filter.
        </p>
      )}

      {orders.length > 0 && (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] text-sm">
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
                  const quickActions = quickActionsFor(order.status)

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
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          {quickActions.map((action) => (
                            <Button
                              key={action.label}
                              type="button"
                              size="sm"
                              variant={action.kind === 'status' ? 'primary' : 'outline'}
                              aria-label={`${action.label} untuk pesanan ${order.code}`}
                              onClick={() =>
                                setActiveModal(
                                  action.kind === 'status'
                                    ? { kind: 'status', order, action: action.status }
                                    : { kind: action.kind, order },
                                )
                              }
                            >
                              {action.label}
                            </Button>
                          ))}

                          <Link
                            to={`/admin/orders/${order.id}`}
                            className="text-sm font-semibold text-brand-strong hover:underline"
                          >
                            Kelola →
                          </Link>
                        </div>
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
          onChange={(page) => setParams({ ...params, page })}
        />
      )}

      <CreateOrderModal open={createOpen} onClose={() => setCreateOpen(false)} />

      {/* Modal yang sama dengan halaman detail — tidak ada logika validasi duplikat. */}
      {activeModal?.kind === 'weigh' && (
        <WeighModal
          open
          order={activeModal.order}
          onClose={() => setActiveModal(null)}
          onSuccess={() => setActiveModal({ kind: 'price', order: activeModal.order })}
        />
      )}
      {activeModal?.kind === 'price' && (
        <PriceModal open order={activeModal.order} onClose={() => setActiveModal(null)} />
      )}
      {activeModal?.kind === 'status' && (
        <OrderStatusModal
          open
          order={activeModal.order}
          action={activeModal.action}
          onClose={() => setActiveModal(null)}
        />
      )}
    </div>
  )
}
