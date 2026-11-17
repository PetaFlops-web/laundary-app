import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Skeleton } from '../components/feedback/Skeleton'
import { Card } from '../components/ui/Card'
import { useAuthStore } from '../features/auth/hooks/useAuthStore'
import { StatCard } from '../features/dashboard/components/StatCard'
import { useDashboardStats } from '../features/dashboard/hooks/useDashboard'
import type { QueryDashboardParams } from '../features/dashboard/types/dashboard.dto'
import { formatIDR } from '../utils/format'

const dateInputClass =
  'flex h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-navy focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20'

/** FR-36: dasbor ringkasan statistik owner/admin. */
export function AdminDashboardPage() {
  const user = useAuthStore((state) => state.user)
  const [period, setPeriod] = useState<QueryDashboardParams>({})
  const { data, isLoading, isError } = useDashboardStats(period)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy">Dasbor Pengelolaan</h1>
        <p className="mt-1 text-sm text-muted">
          Masuk sebagai <strong className="text-navy">{user?.name}</strong> ({user?.email}).
        </p>
      </div>

      <Card>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="w-full space-y-1.5 text-left">
            <label htmlFor="dashboard-date-from" className="block text-sm font-semibold text-navy">
              Pendapatan dari tanggal
            </label>
            <input
              id="dashboard-date-from"
              type="date"
              value={period.dateFrom ?? ''}
              onChange={(event) =>
                setPeriod((prev) => ({ ...prev, dateFrom: event.target.value || undefined }))
              }
              className={dateInputClass}
            />
          </div>

          <div className="w-full space-y-1.5 text-left">
            <label htmlFor="dashboard-date-to" className="block text-sm font-semibold text-navy">
              Sampai tanggal
            </label>
            <input
              id="dashboard-date-to"
              type="date"
              value={period.dateTo ?? ''}
              onChange={(event) =>
                setPeriod((prev) => ({ ...prev, dateTo: event.target.value || undefined }))
              }
              className={dateInputClass}
            />
          </div>

          <div className="flex items-end">
            <p className="text-xs text-muted">
              Kosongkan untuk seluruh periode. Rentang hanya memengaruhi angka pendapatan.
            </p>
          </div>
        </div>
      </Card>

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-28 w-full rounded-3xl" />
          <Skeleton className="h-28 w-full rounded-3xl" />
          <Skeleton className="h-28 w-full rounded-3xl" />
        </div>
      )}

      {isError && (
        <p className="text-sm text-red-600">Gagal memuat statistik. Silakan muat ulang halaman.</p>
      )}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              label="Pendapatan Terbayar"
              value={formatIDR(data.revenue)}
              hint={
                data.revenueFrom && data.revenueTo
                  ? `Periode ${data.revenueFrom} — ${data.revenueTo}`
                  : 'Seluruh periode'
              }
              tone="success"
              to="/admin/payments"
            />
            <StatCard
              label="Booking Menunggu"
              value={String(data.pendingBookings)}
              hint="Perlu dikonfirmasi / ditolak"
              tone="warning"
              to="/admin/bookings"
            />
            <StatCard
              label="Menunggu Pembayaran"
              value={String(data.awaitingPaymentOrders)}
              hint="Pelanggan belum membayar"
              tone="warning"
              to="/admin/orders"
            />
            <StatCard
              label="Dibayar Belum Selesai"
              value={String(data.paidNotCompletedOrders)}
              hint="Perlu dikerjakan"
              to="/admin/orders"
            />
            <StatCard
              label="Sedang Diantar"
              value={String(data.outForDeliveryOrders)}
              hint="Menunggu konfirmasi diterima"
              to="/admin/orders"
            />
            <StatCard
              label="Selesai Belum Diambil"
              value={String(data.completedNotPickedUpOrders)}
              hint="Kandidat pengingat ambil cucian"
              tone="warning"
              to="/admin/reminders"
            />
            <StatCard
              label="Chat Belum Dibaca"
              value={String(data.unreadConversations)}
              hint="Percakapan menunggu balasan"
              to="/admin/chat"
            />
          </div>

          <Card className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">
              Butuh menindaklanjuti pelanggan? Buka daftar pengingat.
            </p>
            <Link
              to="/admin/reminders"
              className="inline-flex h-11 items-center rounded-xl bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-strong"
            >
              Buka Pengingat
            </Link>
          </Card>
        </>
      )}
    </div>
  )
}
