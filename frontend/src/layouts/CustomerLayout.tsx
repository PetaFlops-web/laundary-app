import { LogOut, Shirt, User } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ErrorBoundary } from '../components/feedback/ErrorBoundary'
import { Button } from '../components/ui/Button'
import { ChatWidget } from '../features/chat/components/ChatWidget'
import { useAuthStore } from '../features/auth/hooks/useAuthStore'
import { authService } from '../features/auth/services/auth.service'
import { cn } from '../utils/cn'

interface CustomerNavItem {
  to: string
  label: string
}

const CUSTOMER_NAV: CustomerNavItem[] = [
  { to: '/orders', label: 'Pesanan Saya' },
  { to: '/booking', label: 'Booking Saya' },
  { to: '/profil', label: 'Profil & Keamanan' },
]

export function CustomerLayout() {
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
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="border-b border-line-soft bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white">
              <Shirt className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-navy">Achilla Laundry</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link to="/" className="hidden text-sm font-medium text-ink hover:text-navy sm:block">
              Ke situs utama
            </Link>
            <span className="hidden items-center gap-1 text-sm text-muted md:flex">
              <User className="h-4 w-4" />
              {user?.name}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              leftIcon={<LogOut className="h-4 w-4" />}
            >
              Keluar
            </Button>
          </div>
        </div>

        <nav className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8" aria-label="Navigasi area pelanggan">
          <div className="flex gap-1">
            {CUSTOMER_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'border-b-2 px-3 py-3 text-sm font-medium transition-colors',
                    isActive
                      ? 'border-brand text-brand-strong'
                      : 'border-transparent text-ink hover:text-navy',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>

      <main className="flex-1">
        <ErrorBoundary resetKey={location.pathname} title="Halaman ini gagal dimuat">
          <Outlet />
        </ErrorBoundary>
      </main>

      <ChatWidget />
    </div>
  )
}
