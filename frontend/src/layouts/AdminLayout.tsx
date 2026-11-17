import { LayoutDashboard, LogOut, ShieldCheck } from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ErrorBoundary } from '../components/feedback/ErrorBoundary'
import { Button } from '../components/ui/Button'
import { useAuthStore } from '../features/auth/hooks/useAuthStore'
import { authService } from '../features/auth/services/auth.service'
import { cn } from '../utils/cn'

interface AdminNavItem {
  to: string
  label: string
}

const ADMIN_NAV: AdminNavItem[] = [
  { to: '/admin/dashboard', label: 'Dasbor' },
  { to: '/admin/bookings', label: 'Booking' },
  { to: '/admin/orders', label: 'Pesanan' },
  { to: '/admin/payments', label: 'Pembayaran' },
  { to: '/admin/chat', label: 'Chat' },
  { to: '/admin/reminders', label: 'Pengingat' },
  { to: '/admin/users', label: 'Pengguna' },
  { to: '/admin/services', label: 'Layanan' },
  { to: '/admin/settings', label: 'Pengaturan' },
]

export function AdminLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, refreshToken, clearAuth } = useAuthStore()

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
    <div className="flex min-h-screen bg-canvas">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-line-soft bg-navy-deep text-white md:flex">
        <div className="flex items-center gap-2 px-5 py-5">
          <ShieldCheck className="h-5 w-5 text-brand-soft" />
          <span className="font-bold">Admin Achilla</span>
        </div>

        <nav className="flex-1 space-y-1 px-3" aria-label="Navigasi admin">
          {ADMIN_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5 hover:text-white',
                )
              }
            >
              <LayoutDashboard className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 px-3 py-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="w-full justify-start text-white/80 hover:bg-white/10 hover:text-white"
            leftIcon={<LogOut className="h-4 w-4" />}
          >
            Keluar
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-line-soft bg-surface px-4 sm:px-6 lg:px-8">
          <span className="text-sm font-semibold text-navy">Panel Admin</span>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted">{user?.name}</span>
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

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <ErrorBoundary resetKey={location.pathname} title="Halaman admin ini gagal dimuat">
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  )
}
