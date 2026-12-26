import {
  CalendarDays,
  ChevronRight,
  MessageCircle,
  PackageCheck,
  PackagePlus,
  ShieldCheck,
  Shirt,
  User,
  Zap,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Skeleton } from '../components/feedback/Skeleton'
import { Pagination } from '../components/ui/Pagination'
import { ChangePasswordForm } from '../features/auth/components/ChangePasswordForm'
import {
  MobileAccountView,
  type MobileAccountTab,
} from '../features/auth/components/MobileAccountView'
import { ProfileForm } from '../features/auth/components/ProfileForm'
import { useAuthStore } from '../features/auth/hooks/useAuthStore'
import { useUnreadChatCount } from '../features/chat/hooks/useChat'
import { BookingCard } from '../features/bookings/components/BookingCard'
import { BookingFilters } from '../features/bookings/components/BookingFilters'
import { useMyBookings } from '../features/bookings/hooks/useBookings'
import type { QueryBookingsParams } from '../features/bookings/types/booking.dto'
import { OrderFilters } from '../features/orders/components/OrderFilters'
import { useMyOrders } from '../features/orders/hooks/useOrders'
import type { QueryOrdersParams } from '../features/orders/types/order.dto'
import { computeOrderStats, ORDER_STATUS_LABEL } from '../features/orders/types/order.schema'
import { cn } from '../utils/cn'
import { formatDateTime, formatIDR } from '../utils/format'

type ProfileTab = 'orders' | 'bookings' | 'profile'

const PAGE_SIZE = 9

/**
 * FR-07, FR-05, FR-22, FR-35:
 * Halaman terpadu akun pelanggan (FigCraft Desktop `Pesanan Saya` 3456, `Data akun & Keamanan` 3708,
 * dan `Mobile Account` 4701).
 */
export function ProfilPage() {
  const user = useAuthStore((state) => state.user)
  const unreadChatCount = useUnreadChatCount()
  const [searchParams, setSearchParams] = useSearchParams()

  const rawTab = searchParams.get('tab')
  const mobileTab: MobileAccountTab =
    rawTab === 'bookings' || rawTab === 'profile' || rawTab === 'security' ? rawTab : 'orders'
  const activeTab: ProfileTab =
    rawTab === 'bookings' || rawTab === 'profile'
      ? rawTab
      : rawTab === 'security'
        ? 'profile'
        : 'orders'

  const handleTabChange = (tab: MobileAccountTab) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.set('tab', tab)
      return next
    })
  }

  // Statistik ringkas seluruh pesanan pelanggan (tidak terpengaruh filter status/tanggal)
  const { data: statsOrdersData } = useMyOrders({ page: 1, limit: 100 })
  const allOrdersForStats = statsOrdersData?.data ?? []
  const totalOrdersCount = statsOrdersData?.meta?.total ?? allOrdersForStats.length
  const { totalWeightKg, totalTransactions } = computeOrderStats(allOrdersForStats)

  // --- TAB 1: PESANAN & TRANSAKSI (Terfilter & Paginasi) ---
  const [orderParams, setOrderParams] = useState<QueryOrdersParams>({
    page: 1,
    limit: PAGE_SIZE,
  })
  const {
    data: ordersData,
    isLoading: loadingOrders,
    isError: errorOrders,
  } = useMyOrders(orderParams, { refetchInterval: 15000 })
  const orders = ordersData?.data ?? []
  const ordersMeta = ordersData?.meta

  // --- TAB 2: RIWAYAT BOOKING ---
  const [bookingParams, setBookingParams] = useState<QueryBookingsParams>({
    page: 1,
    limit: PAGE_SIZE,
  })
  const {
    data: bookingsData,
    isLoading: loadingBookings,
    isError: errorBookings,
  } = useMyBookings(bookingParams)
  const bookings = bookingsData?.data ?? []
  const bookingsMeta = bookingsData?.meta

  return (
    <>
      <MobileAccountView
        activeTab={mobileTab}
        onSelectTab={handleTabChange}
        orders={allOrdersForStats}
        ordersTotal={totalOrdersCount}
        loadingOrders={!statsOrdersData && loadingOrders}
        bookings={bookings}
        bookingsTotal={bookingsMeta?.total ?? bookings.length}
        loadingBookings={loadingBookings}
      />

      <div className="hidden bg-ed-bg md:block">
        {/* SECTION 1: White Full-Width Dashboard Header + Summary Stats + Tabs (FigCraft 3456 & 3708) */}
        <section className="border-b border-ed-sky-soft/45 bg-white">
          <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
            <div className="flex flex-col gap-5 pb-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
              {/* Identity Left */}
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-ed-sky-soft/75 bg-ed-ice text-ed-sky-deep">
                  <User className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <h1 className="truncate font-ed-heading text-2xl font-bold tracking-tight text-ed-ink">
                    {user?.name ?? 'Pelanggan'}
                  </h1>
                  <p className="mt-0.5 truncate font-ed-body text-sm text-ed-body">
                    {user?.email}
                    {user?.phone ? ` · ${user.phone}` : ''}
                    {user?.defaultAddress ? ` · ${user.defaultAddress}` : ''}
                  </p>
                </div>
              </div>

              {/* Compact Account Stats + Coral CTA Right */}
              <div className="flex shrink-0 flex-wrap items-center gap-3 lg:flex-nowrap lg:gap-4">
                <div className="flex items-center divide-x divide-ed-sky-soft/60 rounded-3xl border border-ed-sky-soft/75 bg-ed-bg/60 px-4 py-2.5">
                  <div className="pr-4">
                    <p className="font-ed-body text-[11px] font-medium text-ed-muted">
                      Total Pesanan
                    </p>
                    <p className="mt-0.5 font-ed-mono text-base font-bold text-ed-ink">
                      {totalOrdersCount}
                    </p>
                  </div>
                  <div className="px-4">
                    <p className="font-ed-body text-[11px] font-medium text-ed-muted">
                      Total Berat
                    </p>
                    <p className="mt-0.5 font-ed-mono text-base font-bold text-ed-ink">
                      {totalWeightKg} kg
                    </p>
                  </div>
                  <div className="pl-4">
                    <p className="font-ed-body text-[11px] font-medium text-ed-muted">
                      Total Transaksi
                    </p>
                    <p className="mt-0.5 font-ed-mono text-base font-bold text-ed-sky-deep">
                      {formatIDR(totalTransactions)}
                    </p>
                  </div>
                </div>

                <Link
                  to="/booking"
                  className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-ed-coral px-5 font-ed-body text-sm font-semibold text-ed-coral-ink transition-colors hover:bg-ed-coral-hover"
                >
                  <PackagePlus className="h-4 w-4" aria-hidden="true" />
                  <span>Buat Booking Baru</span>
                </Link>
              </div>
            </div>

            {/* Tablist - Menu akun */}
            <nav className="flex gap-8" aria-label="Menu akun pelanggan">
              <button
                type="button"
                onClick={() => handleTabChange('orders')}
                className={cn(
                  'flex cursor-pointer items-center gap-2 border-b-2 py-3.5 font-ed-body text-sm font-semibold transition-colors',
                  activeTab === 'orders'
                    ? 'border-ed-sky-deep text-ed-sky-deep'
                    : 'border-transparent text-ed-muted hover:text-ed-ink',
                )}
              >
                <PackageCheck className="h-4 w-4" aria-hidden="true" />
                <span>Pesanan &amp; Transaksi</span>
                <span
                  className={cn(
                    'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-ed-mono text-xs font-bold',
                    activeTab === 'orders'
                      ? 'bg-ed-sky-deep text-white'
                      : 'bg-ed-ice text-ed-sky-deep',
                  )}
                >
                  {totalOrdersCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('bookings')}
                className={cn(
                  'flex cursor-pointer items-center gap-2 border-b-2 py-3.5 font-ed-body text-sm font-semibold transition-colors',
                  activeTab === 'bookings'
                    ? 'border-ed-sky-deep text-ed-sky-deep'
                    : 'border-transparent text-ed-muted hover:text-ed-ink',
                )}
              >
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                <span>Riwayat Booking</span>
                {bookingsMeta && (
                  <span
                    className={cn(
                      'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-ed-mono text-xs font-bold',
                      activeTab === 'bookings'
                        ? 'bg-ed-sky-deep text-white'
                        : 'bg-ed-ice text-ed-sky-deep',
                    )}
                  >
                    {bookingsMeta.total}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('profile')}
                className={cn(
                  'flex cursor-pointer items-center gap-2 border-b-2 py-3.5 font-ed-body text-sm font-semibold transition-colors',
                  activeTab === 'profile'
                    ? 'border-ed-sky-deep text-ed-sky-deep'
                    : 'border-transparent text-ed-muted hover:text-ed-ink',
                )}
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Data Akun &amp; Keamanan</span>
              </button>
            </nav>
          </div>
        </section>

        {/* SECTION 2: Tab Panels */}
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          {/* TAB 1: PESANAN & TRANSAKSI (3456 Horizontal Wide Cards) */}
          {activeTab === 'orders' && (
            <section
              key="orders-tab"
              className="animate-ed-fade-in space-y-5"
              aria-label="Daftar Pesanan dan Transaksi"
            >
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-ed-heading text-xl font-bold tracking-tight text-ed-ink">
                    Pesanan &amp; Transaksi
                  </h2>
                  <p className="mt-1 font-ed-body text-sm text-ed-body">
                    Pantau progres cuci, rincian timbangan berat, penerbitan harga admin, dan
                    pembayaran tagihan.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-ed-body text-sm text-ed-muted">
                    Menampilkan {ordersMeta?.total ?? orders.length} transaksi
                  </span>
                  <Link
                    to="/chat"
                    className="relative inline-flex h-9 items-center gap-1.5 rounded-full border border-ed-sky bg-white px-4 font-ed-body text-xs font-semibold text-ed-sky-deep transition-colors hover:bg-ed-ice"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Chat Admin</span>
                    {unreadChatCount > 0 && (
                      <span
                        aria-label={`${unreadChatCount} pesan baru dari admin`}
                        className="h-2.5 w-2.5 rounded-full bg-ed-coral motion-safe:animate-pulse"
                      />
                    )}
                  </Link>
                </div>
              </div>

              <div className="rounded-3xl border border-ed-sky-soft/75 bg-white p-5">
                <OrderFilters value={orderParams} onChange={setOrderParams} />
              </div>

              {loadingOrders && (
                <div className="space-y-3">
                  <Skeleton className="h-24 w-full rounded-3xl" />
                  <Skeleton className="h-24 w-full rounded-3xl" />
                  <Skeleton className="h-24 w-full rounded-3xl" />
                </div>
              )}

              {errorOrders && (
                <p className="font-ed-body text-sm text-red-600">
                  Gagal memuat pesanan. Silakan muat ulang halaman.
                </p>
              )}

              {!loadingOrders && !errorOrders && orders.length === 0 && (
                <div className="rounded-3xl border border-ed-sky-soft/75 bg-white py-12 text-center">
                  <PackageCheck className="mx-auto h-12 w-12 text-ed-sky-soft" aria-hidden="true" />
                  <h3 className="mt-3 font-ed-heading text-base font-bold text-ed-ink">
                    Belum Ada Pesanan
                  </h3>
                  <p className="mx-auto mt-1 max-w-md font-ed-body text-sm text-ed-body">
                    Pesanan aktif akan muncul di sini setelah booking pengambilan Anda diverifikasi
                    dan diproses oleh admin outlet.
                  </p>
                  <div className="mt-5">
                    <Link
                      to="/booking"
                      className="inline-flex h-10 items-center justify-center rounded-full bg-ed-coral px-5 font-ed-body text-sm font-semibold text-ed-coral-ink transition-colors hover:bg-ed-coral-hover"
                    >
                      Mulai Buat Booking
                    </Link>
                  </div>
                </div>
              )}

              {orders.length > 0 && (
                <div className="space-y-3">
                  {orders.map((order) => {
                    const isExpress = order.service?.type === 'EXPRESS'
                    const unit = order.service?.unit === 'ITEM' ? 'item' : 'kg'
                    const weightText = order.weightKg
                      ? `${order.weightKg} ${unit}`
                      : 'Belum ditimbang'

                    return (
                      <article
                        key={order.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-ed-sky-soft/75 bg-white px-5 py-4 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-ed-sky hover:shadow-xs"
                      >
                        <div className="flex min-w-0 items-center gap-4">
                          <span
                            className={cn(
                              'flex h-11 w-11 shrink-0 items-center justify-center rounded-full',
                              isExpress
                                ? 'bg-ed-rose-bg text-ed-rose-ink'
                                : 'bg-ed-ice text-ed-sky-deep',
                            )}
                            aria-hidden="true"
                          >
                            {isExpress ? (
                              <Zap className="h-5 w-5" />
                            ) : (
                              <Shirt className="h-5 w-5" />
                            )}
                          </span>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-ed-mono text-sm font-bold text-ed-ink">
                                {order.code}
                              </span>
                              <span
                                className={cn(
                                  'inline-flex items-center rounded-full px-2.5 py-0.5 font-ed-body text-xs font-semibold',
                                  order.status === 'AWAITING_PAYMENT'
                                    ? 'bg-ed-rose-bg text-ed-rose-ink'
                                    : order.status === 'DELIVERED' || order.status === 'CANCELLED'
                                      ? 'border border-ed-sky-soft bg-ed-bg text-ed-body'
                                      : 'bg-ed-ice text-ed-sky-deep',
                                )}
                              >
                                {ORDER_STATUS_LABEL[order.status]}
                              </span>
                            </div>
                            <p className="mt-1 truncate font-ed-body text-sm text-ed-body">
                              {order.service?.name ?? 'Layanan'} ·{' '}
                              <strong className="font-semibold text-ed-ink">{weightText}</strong> ·{' '}
                              {formatDateTime(order.createdAt)}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-4">
                          <div className="text-right">
                            <p className="font-ed-body text-[11px] font-medium text-ed-muted">
                              Total Tagihan
                            </p>
                            <p className="font-ed-mono text-base font-bold text-ed-sky-deep">
                              {order.totalPrice ? formatIDR(order.totalPrice) : 'Menunggu harga'}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <Link
                              to={`/chat?orderId=${order.id}`}
                              aria-label={`Chat admin untuk ${order.code}`}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ed-ice px-3.5 font-ed-body text-xs font-semibold text-ed-sky-deep transition-colors hover:bg-ed-sky-soft/40"
                            >
                              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Chat</span>
                            </Link>
                            <Link
                              to={`/orders/${order.id}`}
                              className={cn(
                                'inline-flex h-9 items-center gap-1 rounded-full px-4 font-ed-body text-xs font-semibold transition-colors',
                                order.status === 'AWAITING_PAYMENT'
                                  ? 'bg-ed-coral text-ed-coral-ink hover:bg-ed-coral-hover'
                                  : 'border border-ed-sky bg-white text-ed-ink hover:bg-ed-ice',
                              )}
                            >
                              <span>
                                {order.status === 'AWAITING_PAYMENT' ? 'Bayar Sekarang' : 'Detail'}
                              </span>
                              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}

              {ordersMeta && ordersMeta.totalPages > 1 && (
                <Pagination
                  page={ordersMeta.page}
                  totalPages={ordersMeta.totalPages}
                  total={ordersMeta.total}
                  onChange={(page) => setOrderParams((prev) => ({ ...prev, page }))}
                />
              )}
            </section>
          )}

          {/* TAB 2: RIWAYAT BOOKING */}
          {activeTab === 'bookings' && (
            <section
              key="bookings-tab"
              className="animate-ed-fade-in space-y-5"
              aria-label="Riwayat Permohonan Booking"
            >
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-ed-heading text-xl font-bold tracking-tight text-ed-ink">
                    Riwayat Booking
                  </h2>
                  <p className="mt-1 font-ed-body text-sm text-ed-body">
                    Daftar permohonan penjemputan atau antar cucian yang telah Anda ajukan.
                  </p>
                </div>
              </div>

              <div className="rounded-3xl border border-ed-sky-soft/75 bg-white p-5">
                <BookingFilters value={bookingParams} onChange={setBookingParams} />
              </div>

              {loadingBookings && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Skeleton className="h-48 w-full rounded-3xl" />
                  <Skeleton className="h-48 w-full rounded-3xl" />
                  <Skeleton className="h-48 w-full rounded-3xl" />
                </div>
              )}

              {errorBookings && (
                <p className="font-ed-body text-sm text-red-600">
                  Gagal memuat booking. Silakan muat ulang halaman.
                </p>
              )}

              {!loadingBookings && !errorBookings && bookings.length === 0 && (
                <div className="rounded-3xl border border-ed-sky-soft/75 bg-white py-12 text-center">
                  <CalendarDays className="mx-auto h-12 w-12 text-ed-sky-soft" aria-hidden="true" />
                  <h3 className="mt-3 font-ed-heading text-base font-bold text-ed-ink">
                    Belum Ada Riwayat Booking
                  </h3>
                  <p className="mx-auto mt-1 max-w-md font-ed-body text-sm text-ed-body">
                    Anda belum mengajukan booking penjemputan cucian.
                  </p>
                  <div className="mt-5">
                    <Link
                      to="/booking"
                      className="inline-flex h-10 items-center justify-center rounded-full bg-ed-coral px-5 font-ed-body text-sm font-semibold text-ed-coral-ink transition-colors hover:bg-ed-coral-hover"
                    >
                      Buat Booking Sekarang
                    </Link>
                  </div>
                </div>
              )}

              {bookings.length > 0 && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {bookings.map((booking) => (
                    <BookingCard
                      key={booking.id}
                      booking={booking}
                      to={`/booking/${booking.id}`}
                      headingLevel={3}
                    />
                  ))}
                </div>
              )}

              {bookingsMeta && bookingsMeta.totalPages > 1 && (
                <Pagination
                  page={bookingsMeta.page}
                  totalPages={bookingsMeta.totalPages}
                  total={bookingsMeta.total}
                  onChange={(page) => setBookingParams((prev) => ({ ...prev, page }))}
                />
              )}
            </section>
          )}

          {/* TAB 3: DATA AKUN & KEAMANAN (3708 2-Column Layout) */}
          {activeTab === 'profile' && (
            <section
              key="profile-tab"
              className="animate-ed-fade-in grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
              aria-label="Pengaturan Akun dan Keamanan"
            >
              <div className="lg:col-span-7">
                <ProfileForm />
              </div>
              <div className="lg:col-span-5">
                <ChangePasswordForm />
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  )
}
