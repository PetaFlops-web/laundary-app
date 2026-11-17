import { LogOut, Menu, Shirt, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ErrorBoundary } from '../components/feedback/ErrorBoundary'
import { Button } from '../components/ui/Button'
import { ChatWidget } from '../features/chat/components/ChatWidget'
import { useAuthStore } from '../features/auth/hooks/useAuthStore'
import { authService } from '../features/auth/services/auth.service'
import { cn } from '../utils/cn'

interface NavItem {
  to: string
  label: string
  end?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/layanan', label: 'Layanan & Harga' },
  { to: '/kontak', label: 'Kontak' },
]

/** Tautan area pelanggan — muncul di header publik setelah masuk (FR-35, FR-20). */
const CUSTOMER_LINKS: NavItem[] = [
  { to: '/orders', label: 'Pesanan Saya' },
  { to: '/booking', label: 'Booking Saya' },
]

/** Tautan area admin — muncul di header publik setelah masuk sebagai admin (FR-31, FR-43). */
const ADMIN_LINKS: NavItem[] = [
  { to: '/admin/dashboard', label: 'Dasbor Admin' },
  { to: '/admin/orders', label: 'Pesanan' },
  { to: '/admin/payments', label: 'Pembayaran' },
]

const linkClass = ({ isActive }: { isActive: boolean }): string =>
  cn(
    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'text-brand-strong' : 'text-ink hover:text-navy',
  )

export function PublicLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, user, refreshToken, clearAuth } = useAuthStore()
  const [mobileOpen, setMobileOpen] = useState(false)

  const accountPath = user?.role === 'ADMIN' ? '/admin/dashboard' : '/profil'

  const navItems: NavItem[] =
    isAuthenticated && user
      ? [...NAV_ITEMS, ...(user.role === 'ADMIN' ? ADMIN_LINKS : CUSTOMER_LINKS)]
      : NAV_ITEMS

  const handleLogout = async () => {
    try {
      if (refreshToken) {
        await authService.logout(refreshToken)
      }
    } catch {
      // Abaikan kegagalan jaringan saat logout
    } finally {
      clearAuth()
      setMobileOpen(false)
      navigate('/login')
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="sticky top-0 z-40 border-b border-line-soft bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2" aria-label="Achilla Laundry — beranda">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white">
              <Shirt className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-navy">Achilla Laundry</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            {isAuthenticated && user ? (
              <>
                <Link to={accountPath}>
                  <Button variant="outline" size="sm">
                    {user.name}
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  leftIcon={<LogOut className="h-4 w-4" />}
                >
                  Keluar
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Masuk
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Daftar</Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-navy hover:bg-tint md:hidden"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <nav
            className="border-t border-line-soft bg-surface px-4 py-3 md:hidden"
            aria-label="Navigasi mobile"
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={linkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
            <div className="mt-3 flex gap-2 border-t border-line-soft pt-3">
              {isAuthenticated && user ? (
                <div className="flex w-full gap-2">
                  <Link to={accountPath} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      {user.name}
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    leftIcon={<LogOut className="h-4 w-4" />}
                  >
                    Keluar
                  </Button>
                </div>
              ) : (
                <>
                  <Link to="/login" className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      Masuk
                    </Button>
                  </Link>
                  <Link to="/register" className="flex-1">
                    <Button size="sm" className="w-full">
                      Daftar
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <ErrorBoundary resetKey={location.pathname} title="Halaman ini gagal dimuat">
          <Outlet />
        </ErrorBoundary>
      </main>

      <footer className="border-t border-line-soft bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className="font-bold text-navy">Achilla Laundry</p>
            <p className="mt-1 max-w-md text-sm text-muted">
              Layanan cuci kiloan & satuan dengan antar-jemput di sekitar Universitas Malahayati,
              Bandar Lampung.
            </p>
          </div>
          <nav className="flex gap-4 text-sm text-ink" aria-label="Navigasi footer">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className="hover:text-navy">
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="border-t border-line-soft py-4 text-center text-xs text-muted">
          &copy; {new Date().getFullYear()} Achilla Laundry
        </div>
      </footer>

      {isAuthenticated && user?.role === 'CUSTOMER' && <ChatWidget />}
    </div>
  )
}
