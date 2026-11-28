import { RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Skeleton } from '../../components/feedback/Skeleton'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Pagination } from '../../components/ui/Pagination'
import { PaymentFilters } from '../../features/payments/components/PaymentFilters'
import { PaymentStatusBadge } from '../../features/payments/components/PaymentStatusBadge'
import { useAdminPayments } from '../../features/payments/hooks/usePayments'
import type { QueryPaymentsParams } from '../../features/payments/types/payment.dto'
import { paymentMethodLabel } from '../../features/payments/types/payment.schema'
import { formatDateTime, formatIDR } from '../../utils/format'

/** FR-43: riwayat transaksi pembayaran (admin) dengan sinkronisasi asinkron live. */
export function AdminPaymentsPage() {
  const [params, setParams] = useState<QueryPaymentsParams>({ page: 1, limit: 20 })
  const { data, isLoading, isFetching, isError, refetch } = useAdminPayments(params, {
    refetchInterval: 5000,
  })

  const payments = data?.data ?? []
  const meta = data?.meta

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-navy">Riwayat Pembayaran</h1>
            <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Live Sync
            </div>
          </div>
          <p className="mt-1 text-sm text-muted">
            Seluruh transaksi pembayaran pesanan, termasuk tunai walk-in (terupdate asinkron setiap 5s).
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          isLoading={isFetching}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          onClick={() => void refetch()}
        >
          Segarkan Data
        </Button>
      </div>

      <Card>
        <PaymentFilters value={params} onChange={setParams} />
      </Card>

      {isLoading && <Skeleton className="h-64 w-full rounded-3xl" />}

      {isError && (
        <p className="text-sm text-red-600">Gagal memuat pembayaran. Silakan muat ulang halaman.</p>
      )}

      {!isLoading && !isError && payments.length === 0 && (
        <p className="text-sm text-muted">Belum ada transaksi pembayaran.</p>
      )}

      {payments.length > 0 && (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-sm">
              <thead>
                <tr className="border-b border-line-soft bg-tint text-left text-xs font-semibold text-muted">
                  <th className="px-4 py-3">Jumlah</th>
                  <th className="px-4 py-3">Metode</th>
                  <th className="px-4 py-3">Provider</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Dibayar</th>
                  <th className="px-4 py-3">Dibuat</th>
                  <th className="px-4 py-3 text-right">Pesanan</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="border-b border-line-soft last:border-0">
                    <td className="px-4 py-3 font-semibold text-navy">
                      {formatIDR(payment.grossAmount)}
                    </td>
                    <td className="px-4 py-3 text-ink">{paymentMethodLabel(payment.method)}</td>
                    <td className="px-4 py-3 text-ink">{payment.provider}</td>
                    <td className="px-4 py-3">
                      <PaymentStatusBadge status={payment.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {payment.paidAt ? formatDateTime(payment.paidAt) : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {formatDateTime(payment.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/admin/orders/${payment.orderId}`}
                        className="text-sm font-semibold text-brand-strong hover:underline"
                      >
                        Lihat →
                      </Link>
                    </td>
                  </tr>
                ))}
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
    </div>
  )
}
