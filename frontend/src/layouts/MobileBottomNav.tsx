import { Home, MessageSquare, Plus, Shirt, User } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useAuthStore } from '../features/auth/hooks/useAuthStore'
import { useUnreadChatCount } from '../features/chat/hooks/useChat'
import { cn } from '../utils/cn'

/** Bar navigasi aplikasi mobile tetap di bagian bawah (`< md`), sesuai FigCraft `Mobile *`. */
export function MobileBottomNav() {
  const { pathname } = useLocation()
  const { isAuthenticated, user } = useAuthStore()
  const unreadChatCount = useUnreadChatCount()

  const chatHref =
    user?.role === 'ADMIN' ? '/admin/chat' : isAuthenticated ? '/chat' : '/login'
  const accountHref =
    user?.role === 'ADMIN' ? '/admin/dashboard' : isAuthenticated ? '/profil' : '/login'

  const isHome = pathname === '/'
  const isServices = pathname.startsWith('/layanan')
  const isBooking = pathname.startsWith('/booking')
  const isChat = pathname.startsWith('/chat')
  const isAccount = pathname.startsWith('/profil') || pathname.startsWith('/orders')

  return (
    <nav
      aria-label="Navigasi aplikasi mobile"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ed-sky-soft/60 bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur md:hidden print:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-end">
        <Link
          to="/"
          className={cn(
            'flex flex-col items-center gap-0.5 py-1 font-ed-body text-[11px] font-semibold transition-[color,transform] duration-150 active:scale-90',
            isHome ? 'text-ed-sky-deep' : 'text-ed-muted hover:text-ed-ink',
          )}
        >
          <Home
            className={cn(
              'h-5 w-5 transition-transform duration-200',
              isHome && 'animate-ed-nav-pop -translate-y-0.5',
            )}
            aria-hidden="true"
          />
          <span>Beranda</span>
          <span
            aria-hidden="true"
            className={cn(
              'h-1 w-1 rounded-full transition-[opacity,transform] duration-200',
              isHome ? 'scale-100 bg-ed-sky-deep opacity-100' : 'scale-0 bg-transparent opacity-0',
            )}
          />
        </Link>

        <Link
          to="/layanan"
          className={cn(
            'flex flex-col items-center gap-0.5 py-1 font-ed-body text-[11px] font-semibold transition-[color,transform] duration-150 active:scale-90',
            isServices ? 'text-ed-sky-deep' : 'text-ed-muted hover:text-ed-ink',
          )}
        >
          <Shirt
            className={cn(
              'h-5 w-5 transition-transform duration-200',
              isServices && 'animate-ed-nav-pop -translate-y-0.5',
            )}
            aria-hidden="true"
          />
          <span>Layanan</span>
          <span
            aria-hidden="true"
            className={cn(
              'h-1 w-1 rounded-full transition-[opacity,transform] duration-200',
              isServices
                ? 'scale-100 bg-ed-sky-deep opacity-100'
                : 'scale-0 bg-transparent opacity-0',
            )}
          />
        </Link>

        <Link
          to="/booking"
          className="flex flex-col items-center gap-0.5 pb-1 font-ed-body text-[11px] font-bold text-ed-ink transition-transform duration-150 active:scale-90"
        >
          <span
            className={cn(
              '-mt-5 flex h-11 w-11 items-center justify-center rounded-full shadow-md transition-[transform,background-color,box-shadow] duration-200',
              isBooking
                ? 'animate-ed-nav-pop bg-ed-coral-hover text-ed-coral-ink ring-4 ring-ed-sky-deep/20 shadow-lg'
                : 'bg-ed-coral text-ed-coral-ink hover:bg-ed-coral-hover',
            )}
          >
            <Plus
              className={cn('h-5 w-5 transition-transform duration-200', isBooking && 'rotate-90')}
              strokeWidth={2.5}
              aria-hidden="true"
            />
          </span>
          <span className={isBooking ? 'text-ed-sky-deep' : 'text-ed-ink'}>Pesan</span>
        </Link>

        <Link
          to={chatHref}
          aria-label={unreadChatCount > 0 ? `Chat (${unreadChatCount} pesan baru)` : 'Chat'}
          className={cn(
            'flex flex-col items-center gap-0.5 py-1 font-ed-body text-[11px] font-semibold transition-[color,transform] duration-150 active:scale-90',
            isChat ? 'text-ed-sky-deep' : 'text-ed-muted hover:text-ed-ink',
          )}
        >
          <span className="relative inline-flex">
            <MessageSquare
              className={cn(
                'h-5 w-5 transition-transform duration-200',
                isChat && 'animate-ed-nav-pop -translate-y-0.5',
              )}
              aria-hidden="true"
            />
            {unreadChatCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-1.5 -top-1 h-2.5 w-2.5 rounded-full bg-ed-coral ring-2 ring-white motion-safe:animate-pulse"
              />
            )}
          </span>
          <span>Chat</span>
          <span
            aria-hidden="true"
            className={cn(
              'h-1 w-1 rounded-full transition-[opacity,transform] duration-200',
              isChat ? 'scale-100 bg-ed-sky-deep opacity-100' : 'scale-0 bg-transparent opacity-0',
            )}
          />
        </Link>

        <Link
          to={accountHref}
          className={cn(
            'flex flex-col items-center gap-0.5 py-1 font-ed-body text-[11px] font-semibold transition-[color,transform] duration-150 active:scale-90',
            isAccount ? 'text-ed-sky-deep' : 'text-ed-muted hover:text-ed-ink',
          )}
        >
          <User
            className={cn(
              'h-5 w-5 transition-transform duration-200',
              isAccount && 'animate-ed-nav-pop -translate-y-0.5',
            )}
            aria-hidden="true"
          />
          <span>Akun</span>
          <span
            aria-hidden="true"
            className={cn(
              'h-1 w-1 rounded-full transition-[opacity,transform] duration-200',
              isAccount ? 'scale-100 bg-ed-sky-deep opacity-100' : 'scale-0 bg-transparent opacity-0',
            )}
          />
        </Link>
      </div>
    </nav>
  )
}
