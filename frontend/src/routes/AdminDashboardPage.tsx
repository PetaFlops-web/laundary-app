import { useCallback, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Skeleton } from '../components/feedback/Skeleton'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { useAuthStore } from '../features/auth/hooks/useAuthStore'
import { StatCard } from '../features/dashboard/components/StatCard'
import { useDashboardStats } from '../features/dashboard/hooks/useDashboard'
import type { QueryDashboardParams } from '../features/dashboard/types/dashboard.dto'
import { formatIDR } from '../utils/format'

const dateInputClass =
  'flex h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-navy focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20'

const quickLinkClass =
  'inline-flex h-10 items-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-navy hover:bg-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40'

/** Jalan pintas ke antrean kerja. Memakai filter URL halaman pesanan (bukan field baru FR-36). */
const QUEUE_LINKS: { to: string; label: string }[] = [
  { to: '/admin/orders?status=PICKED_UP', label: 'Perlu Ditimbang' },
  { to: '/admin/orders?status=WEIGHED', label: 'Perlu Harga' },
  { to: '/admin/orders?status=COMPLETED', label: 'Perlu Dikirim' },
  { to: '/admin/orders?status=OUT_FOR_DELIVERY', label: 'Perlu Konfirmasi Diterima' },
  { to: '/admin/bookings?status=PENDING', label: 'Booking Perlu Dikonfirmasi' },
  { to: '/admin/reminders', label: 'Pengingat' },
]

type PeriodPreset = 'ALL' | 'TODAY' | 'LAST_7' | 'THIS_MONTH'

interface PeriodRange {
  dateFrom?: string
  dateTo?: string
}

const PRESETS: { id: PeriodPreset; label: string }[] = [
  { id: 'ALL', label: 'Semua' },
  { id: 'TODAY', label: 'Hari ini' },
  { id: 'LAST_7', label: '7 hari terakhir' },
  { id: 'THIS_MONTH', label: 'Bulan ini' },
]

/** Format tanggal lokal (bukan UTC) agar tidak bergeser sehari pada dini hari WIB. */
function toDateInput(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function presetRange(preset: PeriodPreset): PeriodRange {
  const today = new Date()

  if (preset === 'TODAY') {
    const value = toDateInput(today)

    return { dateFrom: value, dateTo: value }
  }

  if (preset === 'LAST_7') {
    const start = new Date(today)
    start.setDate(start.getDate() - 6)

    return { dateFrom: toDateInput(start), dateTo: toDateInput(today) }
  }

  if (preset === 'THIS_MONTH') {
    const start = new Date(today.getFullYear(), today.getMonth(), 1)

    return { dateFrom: toDateInput(start), dateTo: toDateInput(today) }
  }

  return {}
}

/** FR-36: dasbor ringkasan statistik owner/admin. */
export function AdminDashboardPage() {
  const user = useAuthStore((state) => state.user)
  const [searchParams, setSearchParams] = useSearchParams()

  // Periode disimpan di URL supaya bertahan saat refresh dan bisa dibagikan.
  const period = useMemo<QueryDashboardParams>(
    () => ({
      dateFrom: searchParams.get('from') ?? undefined,
      dateTo: searchParams.get('to') ?? undefined,
    }),
    [searchParams],
  )

  const applyPeriod = useCallback(
    (next: PeriodRange) => {
      const params = new URLSearchParams()

      if (next.dateFrom) {
        params.set('from', next.dateFrom)
      }

      if (next.dateTo) {
        params.set('to', next.dateTo)
      }

      setSearchParams(params, { replace: true })
    },
    [setSearchParams],
  )

  const activePreset = useMemo(
    () =>
      PRESETS.find((preset) => {
        const range = presetRange(preset.id)

        return range.dateFrom === period.dateFrom && range.dateTo === period.dateTo
      })?.id ?? null,
    [period],
  )

  const { data, isLoading, isError } = useDashboardStats(period)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy">Dasbor Pengelolaan</h1>
        <p className="mt-1 text-sm text-muted">
          Masuk sebagai <strong className="text-navy">{user?.name}</strong> ({user?.email}).
        </p>
      </div>

      <Card className="space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih periode laporan">
          {PRESETS.map((preset) => (
            <Button
              key={preset.id}
              type="button"
              size="sm"
              variant={activePreset === preset.id ? 'primary' : 'outline'}
              aria-pressed={activePreset === preset.id}
              onClick={() => applyPeriod(presetRange(preset.id))}
            >
              {preset.label}
            </Button>
          ))}
        </div>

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
                applyPeriod({ ...period, dateFrom: event.target.value || undefined })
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
                applyPeriod({ ...period, dateTo: event.target.value || undefined })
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
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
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
              ariaLabel={`Pendapatan terbayar ${formatIDR(data.revenue)} — buka riwayat pembayaran`}
            />
            <StatCard
              label="Booking Menunggu"
              value={String(data.pendingBookings)}
              hint="Perlu dikonfirmasi / ditolak"
              tone="warning"
              to="/admin/bookings?status=PENDING"
              ariaLabel={`Booking menunggu ${data.pendingBookings} — buka daftar booking berstatus PENDING`}
            />
            <StatCard
              label="Menunggu Pembayaran"
              value={String(data.awaitingPaymentOrders)}
              hint="Pelanggan belum membayar"
              tone="warning"
              to="/admin/orders?status=AWAITING_PAYMENT"
              ariaLabel={`Pesanan menunggu pembayaran ${data.awaitingPaymentOrders} — buka daftar pesanan berstatus AWAITING_PAYMENT`}
            />
            <StatCard
              label="Dibayar Belum Selesai"
              value={String(data.paidNotCompletedOrders)}
              hint="Perlu dikerjakan"
              to="/admin/orders?status=PAID"
              ariaLabel={`Pesanan terbayar belum selesai ${data.paidNotCompletedOrders} — buka daftar pesanan berstatus PAID`}
            />
            <StatCard
              label="Sedang Diantar"
              value={String(data.outForDeliveryOrders)}
              hint="Menunggu konfirmasi diterima"
              to="/admin/orders?status=OUT_FOR_DELIVERY"
              ariaLabel={`Pesanan sedang diantar ${data.outForDeliveryOrders} — buka daftar pesanan berstatus OUT_FOR_DELIVERY`}
            />
            <StatCard
              label="Selesai Belum Diambil"
              value={String(data.completedNotPickedUpOrders)}
              hint="Kandidat pengingat ambil cucian"
              tone="warning"
              to="/admin/reminders"
              ariaLabel={`Pesanan selesai belum diambil ${data.completedNotPickedUpOrders} — buka daftar pengingat`}
            />
            <StatCard
              label="Chat Belum Dibaca"
              value={String(data.unreadConversations)}
              hint="Percakapan menunggu balasan"
              to="/admin/chat"
              ariaLabel={`Percakapan chat belum dibaca ${data.unreadConversations} — buka panel chat`}
            />
          </div>

          <Card className="space-y-3">
            <div>
              <h2 className="font-bold text-navy">Antrean Kerja</h2>
              <p className="mt-1 text-xs text-muted">
                Jalan pintas ke daftar yang menunggu tindakan Anda.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {QUEUE_LINKS.map((queue) => (
                <Link key={queue.to} to={queue.to} className={quickLinkClass}>
                  {queue.label}
                </Link>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
