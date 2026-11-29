import { ArrowLeft, LogOut, MessageSquare, User } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ErrorBoundary } from '../components/feedback/ErrorBoundary'
import { useAuthStore } from '../features/auth/hooks/useAuthStore'
import { authService } from '../features/auth/services/auth.service'
import { useChatUnreadLiveSync, useUnreadChatCount } from '../features/chat/hooks/useChat'
import { cn } from '../utils/cn'
import { MobileBottomNav } from './MobileBottomNav'

interface NavItem {
  to: string
  label: string
  end?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/cara-kerja', label: 'Cara Kerja' },
  { to: '/layanan', label: 'Layanan & Harga' },
  { to: '/kontak', label: 'Kontak' },
]

function getMobileHeaderMeta(pathname: string): {
  title: string
  subtitle?: string
  backTo: string
} | null {
  if (pathname === '/') return null
  if (pathname.startsWith('/layanan')) {
    return { title: 'Layanan & Harga', subtitle: 'Tarif transparan · Antar-Jemput', backTo: '/' }
  }
  if (pathname.startsWith('/booking')) {
    return { title: 'Pesan Laundry', backTo: '/' }
  }
  if (pathname.startsWith('/chat')) {
    return { title: 'Chat Admin Outlet', subtitle: 'Online · Balas cepat', backTo: '/profil?tab=orders' }
  }
  if (pathname.startsWith('/profil')) {
    return { title: 'Akun Saya', subtitle: 'Pelanggan Terdaftar', backTo: '/' }
  }
  if (pathname.startsWith('/orders')) {
    return { title: 'Detail Pesanan', subtitle: 'Status & pembayaran', backTo: '/profil?tab=orders' }
  }
  if (pathname.startsWith('/cara-kerja')) {
    return { title: 'Cara Kerja', subtitle: '4 langkah praktis', backTo: '/' }
  }
  if (pathname.startsWith('/kontak')) {
    return { title: 'Kontak Outlet', subtitle: 'Lokasi & jam buka', backTo: '/' }
  }
  return { title: 'Achilla Laundry', backTo: '/' }
}

export function PublicLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, user, refreshToken, clearAuth } = useAuthStore()
  const unreadChatCount = useUnreadChatCount()
  useChatUnreadLiveSync()

  const isEditorialPage =
    location.pathname === '/' ||
    location.pathname === '/cara-kerja' ||
    location.pathname === '/layanan' ||
    location.pathname === '/kontak' ||
    location.pathname === '/chat' ||
    location.pathname.startsWith('/booking') ||
    location.pathname.startsWith('/profil') ||
    location.pathname.startsWith('/orders') ||
    location.pathname.startsWith('/payment')

  const showBookingNav = isAuthenticated && user?.role === 'CUSTOMER'
  const navItems = showBookingNav
    ? [...NAV_ITEMS, { to: '/booking', label: 'Booking' }]
    : NAV_ITEMS
  const accountPath = user?.role === 'ADMIN' ? '/admin/dashboard' : '/profil'
  const accountLabel = user?.role === 'ADMIN' ? 'Dasbor Admin' : user?.name
  const chatHref =
    user?.role === 'ADMIN' ? '/admin/chat' : isAuthenticated ? '/chat' : '/login'
  const mobileMeta = getMobileHeaderMeta(location.pathname)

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
    <div
      className={cn(
        'flex min-h-screen flex-col',
        isEditorialPage ? 'bg-ed-bg font-ed-body text-ed-ink' : 'bg-canvas',
      )}
    >
      <header className="sticky top-0 z-40 border-b border-ed-sky-soft/35 bg-white/95 backdrop-blur print:hidden">
        {/* Mobile App Top Bar (< md) */}
        <div className="flex h-14 items-center justify-between gap-2 px-4 md:hidden">
          {mobileMeta ? (
            <div key={location.pathname} className="animate-ed-fade-in flex min-w-0 items-center gap-2.5">
              <Link
                to={mobileMeta.backTo}
                aria-label="Kembali"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ed-bg text-ed-sky-deep transition-[background-color,transform] duration-150 hover:bg-ed-ice active:scale-95"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
              <div className="min-w-0">
                <p className="truncate font-ed-heading text-[15px] font-bold leading-tight text-ed-ink">
                  {mobileMeta.title}
                </p>
                {mobileMeta.subtitle && (
                  <p className="truncate font-ed-body text-[11px] font-medium text-ed-sky-deep">
                    {mobileMeta.subtitle}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <Link
              to="/"
              className="animate-ed-fade-in inline-flex shrink-0 items-center active:scale-[0.98]"
              aria-label="Achilla Laundry — beranda"
            >
              <img
                src="/achilla-logo-navbar.webp"
                alt="Achilla Laundry"
                className="h-7 w-auto object-contain"
              />
            </Link>
          )}

          <div className="flex shrink-0 items-center gap-1.5">
            {location.pathname.startsWith('/booking') && isAuthenticated && user ? (
              <Link
                to={accountPath}
                className="inline-flex h-8 max-w-28 items-center gap-1.5 truncate rounded-full border border-ed-sky bg-ed-ice px-3 font-ed-body text-xs font-semibold text-ed-sky-deep transition-transform duration-150 active:scale-95"
              >
                <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{user.name.split(' ')[0]}</span>
              </Link>
            ) : (
              <Link
                to={chatHref}
                aria-label={
                  unreadChatCount > 0
                    ? `Chat admin outlet (${unreadChatCount} pesan belum dibaca)`
                    : 'Chat admin outlet'
                }
                className="relative flex h-9 w-9 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep transition-[background-color,transform] duration-150 hover:bg-ed-sky-soft/35 active:scale-95"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                {unreadChatCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-ed-coral ring-2 ring-white motion-safe:animate-pulse"
                  />
                )}
              </Link>
            )}
          </div>
        </div>

        {/* Desktop Header (>= md) */}
        <div className="mx-auto hidden h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 md:flex">
          <Link
            to="/"
            className="inline-flex shrink-0 items-center transition-opacity hover:opacity-85"
            aria-label="Achilla Laundry — beranda"
          >
            <img
              src="/achilla-logo-navbar.webp"
              alt="Achilla Laundry"
              className="h-8 w-auto object-contain lg:h-9"
            />
          </Link>

          <nav className="flex items-center md:gap-3 lg:gap-8" aria-label="Navigasi utama">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'whitespace-nowrap font-ed-body text-[13px] font-semibold transition-colors lg:text-[14px]',
                    isActive ? 'text-ed-sky-deep' : 'text-ed-body hover:text-ed-ink',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2 lg:gap-4">
            {isAuthenticated && user ? (
              <>
                <Link
                  to={chatHref}
                  aria-label={
                    unreadChatCount > 0
                      ? `Chat (${unreadChatCount} pesan belum dibaca)`
                      : 'Chat'
                  }
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-ed-sky-soft/75 bg-white text-ed-sky-deep transition-[background-color,transform] duration-150 hover:bg-ed-ice active:scale-95 lg:h-10 lg:w-10"
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  {unreadChatCount > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-ed-coral ring-2 ring-white motion-safe:animate-pulse"
                    />
                  )}
                </Link>
                <Link
                  to={accountPath}
                  className={cn(
                    'inline-flex h-9 max-w-[130px] items-center justify-center truncate whitespace-nowrap rounded-full border px-3 font-ed-body text-[13px] font-semibold transition-colors lg:h-10 lg:max-w-[210px] lg:px-4 lg:text-[14px]',
                    isEditorialPage
                      ? 'border-ed-sky bg-ed-ice text-ed-sky-deep hover:bg-ed-sky-soft/35'
                      : 'border-ed-sky-soft text-ed-ink hover:bg-ed-bg',
                  )}
                >
                  <span className="truncate">{accountLabel}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap px-1.5 font-ed-body text-[13px] font-semibold text-ed-body transition-colors hover:text-ed-ink lg:h-10 lg:px-2 lg:text-[14px]"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Keluar
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="whitespace-nowrap px-2 py-1.5 font-ed-body text-[14px] font-semibold text-ed-body transition-colors hover:text-ed-ink"
                >
                  Masuk
                </Link>
                <Link
                  to="/booking"
                  className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full bg-ed-coral px-4 font-ed-body text-[14px] font-semibold text-ed-coral-ink transition-[background-color,transform] duration-200 hover:bg-ed-coral-hover active:scale-[0.98] lg:px-5"
                >
                  Pesan Sekarang
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 pb-28 md:pb-0">
        <ErrorBoundary resetKey={location.pathname} title="Halaman ini gagal dimuat">
          <div key={location.pathname} className="animate-ed-fade-in">
            <Outlet />
          </div>
        </ErrorBoundary>
      </main>

      {isEditorialPage ? (
        <footer className="hidden bg-ed-navy text-white md:block print:hidden">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-ed-heading text-[18px] font-bold text-white">Achilla Laundry</p>
                <p className="mt-2 max-w-sm font-ed-body text-[14px] leading-[20px] text-ed-sky-soft">
                  Layanan cuci kiloan &amp; satuan dengan antar-jemput di sekitar Universitas
                  Malahayati, Bandar Lampung.
                </p>
              </div>
              <nav className="flex flex-wrap gap-6 font-ed-body text-[14px]" aria-label="Navigasi footer">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className="text-ed-sky-soft transition-colors hover:text-white"
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>
            <div className="mt-8 flex flex-col gap-2 border-t border-ed-sky/15 pt-4 font-ed-body text-[14px] text-ed-sky-soft sm:flex-row sm:items-center sm:justify-between">
              <p>&copy; {new Date().getFullYear()} Achilla Laundry</p>
              <p>Universitas Malahayati · Bandar Lampung</p>
            </div>
          </div>
        </footer>
      ) : (
        <footer className="hidden border-t border-line-soft bg-surface md:block print:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div>
              <p className="font-bold text-navy">Achilla Laundry</p>
              <p className="mt-1 max-w-md text-sm text-muted">
                Layanan cuci kiloan &amp; satuan dengan antar-jemput di sekitar Universitas Malahayati,
                Bandar Lampung.
              </p>
            </div>
            <nav className="flex gap-4 text-sm text-ink" aria-label="Navigasi footer">
              {NAV_ITEMS.map((item) => (
                <Link key={item.to} to={item.to} className="hover:text-navy">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="border-t border-line-soft py-4 text-center text-xs text-muted">
            &copy; {new Date().getFullYear()} Achilla Laundry
          </div>
        </footer>
      )}

      <MobileBottomNav />
    </div>
  )
}
