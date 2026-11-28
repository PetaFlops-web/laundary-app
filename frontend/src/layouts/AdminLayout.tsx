import {
  Bell,
  CalendarCheck,
  CreditCard,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  Search,
  Settings,
  Shirt,
  Truck,
  Users,
} from 'lucide-react'
import type { ComponentType } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ErrorBoundary } from '../components/feedback/ErrorBoundary'
import { Button } from '../components/ui/Button'
import { useAuthStore } from '../features/auth/hooks/useAuthStore'
import { authService } from '../features/auth/services/auth.service'
import { useChatUnreadLiveSync, useUnreadChatCount } from '../features/chat/hooks/useChat'
import { cn } from '../utils/cn'

interface AdminNavItem {
  to: string
  label: string
  icon: ComponentType<{ className?: string }>
}

const ADMIN_NAV: AdminNavItem[] = [
  { to: '/admin/dashboard', label: 'Dasbor', icon: LayoutDashboard },
  { to: '/admin/bookings', label: 'Booking', icon: CalendarCheck },
  { to: '/admin/orders', label: 'Pesanan', icon: Package },
  { to: '/admin/couriers', label: 'Kurir', icon: Truck },
  { to: '/admin/payments', label: 'Pembayaran', icon: CreditCard },
  { to: '/admin/chat', label: 'Chat', icon: MessageSquare },
  { to: '/admin/reminders', label: 'Pengingat', icon: Bell },
  { to: '/admin/users', label: 'Pengguna', icon: Users },
  { to: '/admin/services', label: 'Layanan', icon: Shirt },
  { to: '/admin/settings', label: 'Pengaturan', icon: Settings },
]

export function AdminLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, refreshToken, clearAuth } = useAuthStore()
  const unreadChatCount = useUnreadChatCount()
  useChatUnreadLiveSync()

  const handleLogout = async () => {
    try {
      if (refreshToken) {
        await authService.logout(refreshToken)
      }
    } catch {
      // Abaikan error jaringan saat logout agar state lokal tetap dibersihkan
    } finally {
      clearAuth()
      navigate('/login')
    }
  }

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((s) => s[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'AA'

  return (
    <div className="flex min-h-screen bg-[#F4F7F6]">
      {/* Sidebar Desktop (Node 1014) */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line-soft bg-surface md:flex">
        {/* Brand Header */}
        <div className="flex items-center gap-3 border-b border-line-soft px-6 py-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm">
            <Shirt className="h-5 w-5" />
          </span>
          <div>
            <span className="text-lg font-bold tracking-tight text-navy">Achilla</span>
            <p className="text-xs font-medium text-muted">Panel Admin</p>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Navigasi admin">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon
            const showChatUnread = item.to === '/admin/chat' && unreadChatCount > 0

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-emerald-50 text-emerald-900 font-semibold'
                      : 'text-ink hover:bg-emerald-50/50 hover:text-navy',
                  )
                }
              >
                <span className="flex items-center gap-3">
                  <span className="relative inline-flex">
                    <Icon className="h-4 w-4 shrink-0 text-emerald-600" />
                    {showChatUnread && (
                      <span
                        aria-hidden="true"
                        className="absolute -right-1.5 -top-1 h-2.5 w-2.5 rounded-full bg-ed-coral ring-2 ring-surface motion-safe:animate-pulse"
                      />
                    )}
                  </span>
                  <span>{item.label}</span>
                </span>
                {showChatUnread && (
                  <span
                    className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ed-coral px-1.5 font-mono text-[11px] font-bold text-white"
                    aria-label={`${unreadChatCount} pesan pelanggan belum dibaca`}
                  >
                    {unreadChatCount > 99 ? '99+' : unreadChatCount}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* Footer Sidebar: Tombol Keluar & Tautan Situs */}
        <div className="space-y-2 border-t border-line-soft p-3">
          <Link
            to="/"
            className="flex items-center justify-center rounded-xl px-3 py-2 text-xs font-semibold text-muted hover:bg-tint hover:text-navy transition-colors"
          >
            ← Ke Halaman Publik
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
            leftIcon={<LogOut className="h-4 w-4" />}
          >
            Keluar
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar (Node 1069) */}
        <header className="flex h-18 items-center justify-between border-b border-line-soft bg-surface px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="relative hidden w-80 sm:block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                placeholder="Cari booking, pesanan, pelanggan…"
                className="h-10 w-full rounded-xl border border-line-soft bg-[#F4F7F6] pl-9 pr-4 text-xs text-navy focus-visible:border-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/20"
              />
            </div>
            <span className="text-sm font-bold text-navy md:hidden">Panel Admin</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Profil Admin */}
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800">
                {initials}
              </span>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-bold text-navy">{user?.name ?? 'Admin Achilla'}</p>
                <p className="text-[11px] text-muted">Administrator</p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="md:hidden"
              leftIcon={<LogOut className="h-4 w-4" />}
            >
              Keluar
            </Button>
          </div>
        </header>

        {/* Mobile Navigation bar */}
        <div className="flex overflow-x-auto border-b border-line-soft bg-surface px-4 py-2 md:hidden">
          <div className="flex gap-1.5">
            {ADMIN_NAV.map((item) => {
              const showChatUnread = item.to === '/admin/chat' && unreadChatCount > 0

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                      isActive
                        ? 'bg-emerald-500 text-white'
                        : 'bg-tint text-ink hover:text-navy',
                    )
                  }
                >
                  <span>{item.label}</span>
                  {showChatUnread && (
                    <span
                      aria-label={`${unreadChatCount} pesan belum dibaca`}
                      className="h-2 w-2 rounded-full bg-ed-coral ring-2 ring-white motion-safe:animate-pulse"
                    />
                  )}
                </NavLink>
              )
            })}
          </div>
        </div>

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <ErrorBoundary resetKey={location.pathname} title="Halaman admin ini gagal dimuat">
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  )
}
