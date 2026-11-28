import {
  ArrowRight,
  Banknote,
  Bell,
  CalendarCheck,
  ChevronRight,
  CreditCard,
  MessageSquare,
  PackagePlus,
  Shirt,
  Sparkles,
  Truck,
} from 'lucide-react'
import { useCallback, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Skeleton } from '../components/feedback/Skeleton'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { StatCard } from '../features/dashboard/components/StatCard'
import { useDashboardStats } from '../features/dashboard/hooks/useDashboard'
import type { QueryDashboardParams } from '../features/dashboard/types/dashboard.dto'
import { OrderStatusBadge } from '../features/orders/components/OrderStatusBadge'
import { useAdminOrders } from '../features/orders/hooks/useOrders'
import { formatIDR } from '../utils/format'

const dateInputClass =
  'flex h-10 w-full rounded-xl border border-line bg-surface px-3 text-xs text-navy focus-visible:border-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/20'

const quickLinkClass =
  'inline-flex h-9 items-center rounded-xl border border-line-soft bg-surface px-3 text-xs font-semibold text-navy hover:bg-emerald-50 hover:text-emerald-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40'

/** Jalan pintas ke antrean kerja. Memakai filter URL halaman pesanan (FR-36). */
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

/** FR-36: Dasbor operasional admin/owner berdasarkan Frame admin-01-dasbor (FigCraft Node 1012). */
export function AdminDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams()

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

  const { data, isLoading, isError } = useDashboardStats(period, { refetchInterval: 6000 })
  const { data: urgentOrdersData, isLoading: isLoadingOrders } = useAdminOrders(
    { limit: 4, page: 1 },
    { refetchInterval: 6000 },
  )
  const urgentOrders = urgentOrdersData?.data ?? []

  return (
    <div className="space-y-6">
      {/* Header Dasbor (Node 1086) */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">Dasbor</h1>
          <p className="mt-1 text-sm text-muted">Ringkasan operasional laundry Anda.</p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-line-soft bg-surface p-1"
            role="group"
            aria-label="Pilih periode laporan"
          >
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activePreset === preset.id
                    ? 'bg-emerald-500 text-white'
                    : 'text-ink hover:bg-emerald-50 hover:text-emerald-800'
                }`}
                aria-pressed={activePreset === preset.id}
                onClick={() => applyPeriod(presetRange(preset.id))}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <input
              id="dashboard-date-from"
              type="date"
              aria-label="Pendapatan dari tanggal"
              value={period.dateFrom ?? ''}
              onChange={(event) =>
                applyPeriod({ ...period, dateFrom: event.target.value || undefined })
              }
              className={dateInputClass}
            />
            <span className="text-xs text-muted">–</span>
            <input
              id="dashboard-date-to"
              type="date"
              aria-label="Pendapatan sampai tanggal"
              value={period.dateTo ?? ''}
              onChange={(event) =>
                applyPeriod({ ...period, dateTo: event.target.value || undefined })
              }
              className={dateInputClass}
            />
          </div>
        </div>
      </div>

      <p className="text-right text-xs text-muted">
        Rentang tanggal hanya memengaruhi pendapatan terbayar.
      </p>

      {/* Loading State */}
      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-32 w-full rounded-2xl" />
          ))}
        </div>
      )}

      {/* Error State */}
      {isError && (
        <p className="text-sm text-red-600">Gagal memuat statistik. Silakan muat ulang halaman.</p>
      )}

      {/* 6 Kartu Ringkasan Metrik (Node 1103) */}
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
              icon={<Banknote className="h-5 w-5" />}
              iconBg="bg-emerald-50 text-emerald-600"
              tone="success"
              to="/admin/payments"
              ariaLabel={`Pendapatan terbayar ${formatIDR(data.revenue)} — buka riwayat pembayaran`}
            />

            <StatCard
              label="Booking Menunggu"
              value={String(data.pendingBookings)}
              hint="Perlu dikonfirmasi / ditolak"
              icon={<CalendarCheck className="h-5 w-5" />}
              iconBg="bg-amber-50 text-amber-600"
              tone="warning"
              to="/admin/bookings?status=PENDING"
              ariaLabel={`Booking menunggu ${data.pendingBookings} — buka daftar booking berstatus PENDING`}
            />

            <StatCard
              label="Menunggu Pembayaran"
              value={String(data.awaitingPaymentOrders)}
              hint="Pelanggan belum membayar"
              icon={<CreditCard className="h-5 w-5" />}
              iconBg="bg-amber-50 text-amber-600"
              tone="warning"
              to="/admin/orders?status=AWAITING_PAYMENT"
              ariaLabel={`Pesanan menunggu pembayaran ${data.awaitingPaymentOrders} — buka daftar pesanan berstatus AWAITING_PAYMENT`}
            />

            <StatCard
              label="Dibayar Belum Selesai"
              value={String(data.paidNotCompletedOrders)}
              hint="Perlu dikerjakan"
              icon={<Shirt className="h-5 w-5" />}
              iconBg="bg-teal-50 text-teal-600"
              to="/admin/orders?status=PAID"
              ariaLabel={`Pesanan terbayar belum selesai ${data.paidNotCompletedOrders} — buka daftar pesanan berstatus PAID`}
            />

            <StatCard
              label="Sedang Diantar"
              value={String(data.outForDeliveryOrders)}
              hint="Menunggu konfirmasi diterima"
              icon={<Truck className="h-5 w-5" />}
              iconBg="bg-blue-50 text-blue-600"
              to="/admin/orders?status=OUT_FOR_DELIVERY"
              ariaLabel={`Pesanan sedang diantar ${data.outForDeliveryOrders} — buka daftar pesanan berstatus OUT_FOR_DELIVERY`}
            />

            <StatCard
              label="Selesai Belum Diambil"
              value={String(data.completedNotPickedUpOrders)}
              hint="Kandidat pengingat ambil cucian"
              icon={<Bell className="h-5 w-5" />}
              iconBg="bg-purple-50 text-purple-600"
              tone="warning"
              to="/admin/reminders"
              ariaLabel={`Pesanan selesai belum diambil ${data.completedNotPickedUpOrders} — buka daftar pengingat`}
            />
          </div>

          {/* Bagian Bawah: 2 Kolom (Perlu Dikerjakan Node 1160 & Panel Kanan Node 1205) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Kolom Kiri: Perlu Dikerjakan (Node 1160) */}
            <div className="lg:col-span-2">
              <Card className="flex h-full flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between border-b border-line-soft pb-4">
                    <div>
                      <h2 className="text-lg font-bold text-navy">Perlu dikerjakan</h2>
                      <p className="mt-0.5 text-xs text-muted">
                        Pesanan yang menunggu tindakan Anda
                      </p>
                    </div>
                    <Link
                      to="/admin/orders"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                    >
                      Lihat semua pesanan <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="divide-y divide-line-soft">
                    {isLoadingOrders && (
                      <div className="space-y-3 py-4">
                        <Skeleton className="h-14 w-full rounded-xl" />
                        <Skeleton className="h-14 w-full rounded-xl" />
                      </div>
                    )}

                    {!isLoadingOrders && urgentOrders.length === 0 && (
                      <div className="py-8 text-center">
                        <Sparkles className="mx-auto h-8 w-8 text-emerald-500" />
                        <p className="mt-2 text-sm font-medium text-navy">Semua beres!</p>
                        <p className="text-xs text-muted">Tidak ada pesanan mendesak saat ini.</p>
                      </div>
                    )}

                    {!isLoadingOrders &&
                      urgentOrders.map((order) => {
                        const initials = order.customerName
                          ? order.customerName
                              .split(' ')
                              .map((s) => s[0])
                              .join('')
                              .slice(0, 2)
                              .toUpperCase()
                          : 'PL'

                        return (
                          <div
                            key={order.id}
                            className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800">
                                {initials}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-navy">
                                  {order.customerName}
                                </p>
                                <p className="truncate text-xs text-muted">
                                  <span className="font-mono">{order.code}</span> ·{' '}
                                  {order.service?.name ?? 'Layanan'} ·{' '}
                                  {order.weightKg ? `${order.weightKg} kg` : 'Belum ditimbang'}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0">
                              <OrderStatusBadge status={order.status} />
                              <Link to={`/admin/orders/${order.id}`}>
                                <Button variant="outline" size="sm">
                                  Kelola
                                </Button>
                              </Link>
                            </div>
                          </div>
                        )
                      })}
                  </div>
                </div>

                {/* Antrean Kerja Ringkas */}
                <div className="mt-6 border-t border-line-soft pt-4">
                  <p className="text-xs font-semibold text-muted">Aksi Cepat Antrean Kerja:</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {QUEUE_LINKS.map((queue) => (
                      <Link key={queue.to} to={queue.to} className={quickLinkClass}>
                        {queue.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </Card>
            </div>

            {/* Kolom Kanan: Chat Belum Dibaca & Pintasan (Node 1205) */}
            <div className="space-y-6">
              {/* Card Chat Belum Dibaca */}
              <Card className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-muted">Chat belum dibaca</p>
                    <p className="mt-2 text-3xl font-extrabold text-navy">
                      {data.unreadConversations}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {data.unreadConversations === 0
                        ? 'Semua pesan sudah dibalas'
                        : `${data.unreadConversations} percakapan menunggu`}
                    </p>
                  </div>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                    <MessageSquare className="h-6 w-6" />
                  </span>
                </div>

                <div className="mt-4 border-t border-line-soft pt-3">
                  <Link
                    to="/admin/chat"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                  >
                    Buka panel chat <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Card>

              {/* Card Pintasan */}
              <Card className="p-6 space-y-3">
                <h3 className="text-sm font-bold text-navy">Pintasan</h3>
                <div className="space-y-1">
                  <Link
                    to="/admin/orders"
                    className="flex items-center justify-between rounded-xl p-2.5 transition-colors hover:bg-emerald-50/60"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                        <PackagePlus className="h-4 w-4" />
                      </span>
                      <span className="text-sm font-medium text-navy">Buat pesanan baru</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted" />
                  </Link>

                  <Link
                    to="/admin/services"
                    className="flex items-center justify-between rounded-xl p-2.5 transition-colors hover:bg-emerald-50/60"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                        <Shirt className="h-4 w-4" />
                      </span>
                      <span className="text-sm font-medium text-navy">Tambah layanan</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted" />
                  </Link>

                  <Link
                    to="/admin/reminders"
                    className="flex items-center justify-between rounded-xl p-2.5 transition-colors hover:bg-emerald-50/60"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                        <Bell className="h-4 w-4" />
                      </span>
                      <span className="text-sm font-medium text-navy">Atur pengingat</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted" />
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
