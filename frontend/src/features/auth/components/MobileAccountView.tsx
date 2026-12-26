import { LogOut, MessageSquare, User } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Skeleton } from '../../../components/feedback/Skeleton'
import { cn } from '../../../utils/cn'
import { formatIDR } from '../../../utils/format'
import { useAuthStore } from '../../auth/hooks/useAuthStore'
import { authService } from '../../auth/services/auth.service'
import { ChangePasswordForm } from './ChangePasswordForm'
import { ProfileForm } from './ProfileForm'
import { BookingCard } from '../../bookings/components/BookingCard'
import type { Booking } from '../../bookings/types/booking.dto'
import type { Order } from '../../orders/types/order.dto'
import { computeOrderStats, ORDER_STATUS_LABEL } from '../../orders/types/order.schema'

export type MobileAccountTab = 'orders' | 'bookings' | 'profile' | 'security'

interface MobileAccountViewProps {
  activeTab: MobileAccountTab
  onSelectTab: (tab: MobileAccountTab) => void
  orders: Order[]
  ordersTotal: number
  loadingOrders: boolean
  bookings: Booking[]
  bookingsTotal: number
  loadingBookings: boolean
}

/** Tampilan Akun Saya khusus mobile (`< md`), selaras FigCraft `Mobile Account` (4701). */
export function MobileAccountView({
  activeTab,
  onSelectTab,
  orders,
  ordersTotal,
  loadingOrders,
  bookings,
  bookingsTotal,
  loadingBookings,
}: MobileAccountViewProps) {
  const navigate = useNavigate()
  const { user, refreshToken, clearAuth } = useAuthStore()

  const { totalWeightKg, totalTransactions } = computeOrderStats(orders)

  const handleLogout = async () => {
    try {
      if (refreshToken) {
        await authService.logout(refreshToken)
      }
    } catch {
      // Abaikan kegagalan jaringan saat logout
    } finally {
      clearAuth()
      navigate('/login')
    }
  }

  return (
    <div className="space-y-4 px-4 py-4 md:hidden">
      {/* 1. Profile Summary Card */}
      <section className="animate-ed-fade-up rounded-3xl border border-ed-sky-soft/75 bg-white p-5">
        <div className="flex items-start gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep">
            <User className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="font-ed-heading text-base font-bold text-ed-ink">
              {user?.name ?? 'Pelanggan'}
            </h1>
            <p className="mt-0.5 break-all font-ed-body text-xs text-ed-muted">
              {user?.email}
              {user?.phone ? <span className="whitespace-nowrap"> · {user.phone}</span> : ''}
            </p>
            {user?.defaultAddress && (
              <p className="mt-1 line-clamp-2 font-ed-body text-xs font-medium leading-snug text-ed-sky-deep">
                {user.defaultAddress}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 divide-x divide-ed-sky-soft/50 border-t border-ed-sky-soft/45 pt-4 text-center">
          <div>
            <p className="font-ed-body text-[11px] text-ed-muted">Pesanan</p>
            <p className="mt-0.5 font-ed-mono text-sm font-bold text-ed-ink">{ordersTotal}</p>
          </div>
          <div>
            <p className="font-ed-body text-[11px] text-ed-muted">Total Berat</p>
            <p className="mt-0.5 font-ed-mono text-sm font-bold text-ed-ink">
              {Math.round(totalWeightKg * 10) / 10} kg
            </p>
          </div>
          <div>
            <p className="font-ed-body text-[11px] text-ed-muted">Transaksi</p>
            <p className="mt-0.5 font-ed-mono text-sm font-bold text-ed-sky-deep">
              {formatIDR(totalTransactions)}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Segmented Pill Tabs */}
      <div
        role="tablist"
        aria-label="Menu akun mobile"
        className="grid grid-cols-4 gap-1 rounded-2xl border border-ed-sky-soft/75 bg-white p-1"
      >
        {(
          [
            { id: 'orders', label: `Pesanan (${ordersTotal})` },
            { id: 'bookings', label: `Booking (${bookingsTotal})` },
            { id: 'profile', label: 'Profil' },
            { id: 'security', label: 'Keamanan' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => onSelectTab(tab.id)}
            className={cn(
              'cursor-pointer truncate rounded-xl px-2 py-2 font-ed-body text-[11px] font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.96]',
              activeTab === tab.id
                ? 'bg-ed-sky-deep text-white shadow-2xs'
                : 'text-ed-body hover:text-ed-ink',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 3. Tab Panels */}
      {activeTab === 'orders' && (
        <section
          key="mobile-orders-tab"
          className="animate-ed-fade-in space-y-3"
          aria-label="Daftar pesanan mobile"
        >
          {loadingOrders ? (
            <>
              <Skeleton className="h-28 rounded-3xl" />
              <Skeleton className="h-28 rounded-3xl" />
            </>
          ) : orders.length === 0 ? (
            <div className="rounded-3xl border border-ed-sky-soft/75 bg-white p-6 text-center">
              <p className="font-ed-body text-sm font-semibold text-ed-ink">Belum Ada Pesanan</p>
              <p className="mt-1 font-ed-body text-xs text-ed-muted">
                Pesanan Anda akan muncul setelah booking diproses admin.
              </p>
              <Link
                to="/booking"
                className="mt-4 inline-flex h-9 items-center justify-center rounded-full bg-ed-coral px-4 font-ed-body text-xs font-semibold text-ed-coral-ink"
              >
                Buat Booking
              </Link>
            </div>
          ) : (
            orders.map((order, index) => {
              const isFinished = order.status === 'DELIVERED' || order.status === 'CANCELLED'
              const unit = order.service?.unit === 'ITEM' ? 'item' : 'kg'

              return (
                <article
                  key={order.id}
                  style={{ animationDelay: `${Math.min(index, 5) * 50}ms` }}
                  className="animate-ed-fade-up space-y-2.5 rounded-3xl border border-ed-sky-soft/75 bg-white p-4 transition-transform duration-150 active:scale-[0.99]"
                >
                  <Link
                    to={`/orders/${order.id}`}
                    className="block space-y-2 focus:outline-none"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-ed-mono text-sm font-bold text-ed-ink">
                        {order.code}
                      </span>
                      <span
                        className={cn(
                          'inline-flex items-center rounded-full px-2.5 py-0.5 font-ed-body text-[11px] font-semibold',
                          order.status === 'AWAITING_PAYMENT'
                            ? 'bg-ed-rose-bg text-ed-rose-ink'
                            : isFinished
                              ? 'border border-ed-sky-soft bg-ed-bg text-ed-body'
                              : 'bg-ed-ice text-ed-sky-deep',
                        )}
                      >
                        {ORDER_STATUS_LABEL[order.status]}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <p className="font-ed-body text-xs text-ed-body">
                        {order.service?.name ?? 'Layanan'} ·{' '}
                        {order.weightKg ? `${order.weightKg} ${unit}` : 'Belum ditimbang'}
                      </p>
                      <p className="font-ed-mono text-sm font-bold text-ed-sky-deep">
                        {order.totalPrice ? formatIDR(order.totalPrice) : '—'}
                      </p>
                    </div>
                  </Link>

                  <div className="flex items-center justify-between gap-2 border-t border-ed-sky-soft/40 pt-2.5 text-xs">
                    {order.status === 'DELIVERED' ? (
                      <Link
                        to={`/booking?serviceId=${order.serviceId}`}
                        className="shrink-0 font-ed-body font-semibold text-ed-sky-deep"
                      >
                        Pesan Lagi
                      </Link>
                    ) : (
                      <Link
                        to={`/chat?orderId=${order.id}`}
                        className="inline-flex shrink-0 items-center gap-1 font-ed-body font-semibold text-ed-sky-deep"
                      >
                        <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Chat Admin</span>
                      </Link>
                    )}

                    <Link
                      to={`/orders/${order.id}`}
                      className={cn(
                        'inline-flex h-8 shrink-0 items-center justify-center rounded-full px-3.5 font-ed-body text-xs font-semibold transition-colors',
                        order.status === 'AWAITING_PAYMENT'
                          ? 'bg-ed-coral text-ed-coral-ink hover:bg-ed-coral-hover'
                          : 'border border-ed-sky bg-white text-ed-ink hover:bg-ed-ice',
                      )}
                    >
                      {order.status === 'AWAITING_PAYMENT' ? 'Bayar Sekarang' : 'Lihat Detail'}
                    </Link>
                  </div>
                </article>
              )
            })
          )}
        </section>
      )}

      {activeTab === 'bookings' && (
        <section
          key="mobile-bookings-tab"
          className="animate-ed-fade-in space-y-3"
          aria-label="Riwayat booking mobile"
        >
          {loadingBookings ? (
            <Skeleton className="h-36 rounded-3xl" />
          ) : bookings.length === 0 ? (
            <div className="rounded-3xl border border-ed-sky-soft/75 bg-white p-6 text-center">
              <p className="font-ed-body text-sm font-semibold text-ed-ink">
                Belum Ada Riwayat Booking
              </p>
              <Link
                to="/booking"
                className="mt-4 inline-flex h-9 items-center justify-center rounded-full bg-ed-coral px-4 font-ed-body text-xs font-semibold text-ed-coral-ink"
              >
                Buat Booking Sekarang
              </Link>
            </div>
          ) : (
            bookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                to={`/booking/${booking.id}`}
                headingLevel={3}
              />
            ))
          )}
        </section>
      )}

      {activeTab === 'profile' && (
        <div key="mobile-profile-tab" className="animate-ed-fade-in">
          <ProfileForm />
        </div>
      )}

      {activeTab === 'security' && (
        <div key="mobile-security-tab" className="animate-ed-fade-in">
          <ChangePasswordForm />
        </div>
      )}

      {/* 4. Full-Width Logout Button */}
      <button
        type="button"
        onClick={handleLogout}
        className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-3xl border border-ed-sky-soft/75 bg-white font-ed-body text-sm font-semibold text-red-600 transition-[background-color,transform] duration-150 hover:bg-red-50 active:scale-[0.98]"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        <span>Keluar dari Akun</span>
      </button>
    </div>
  )
}
