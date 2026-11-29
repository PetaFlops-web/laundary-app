import { ArrowLeft } from 'lucide-react'
import type React from 'react'
import { Link } from 'react-router-dom'
import defaultIllustration from '../assets/images/auth-login-showcase.webp'

interface AuthLayoutProps {
  children: React.ReactNode
  illustration?: string
  illustrationAlt?: string
  showFooterNotice?: boolean
  footerRightText?: string
  showcaseOverlay?: React.ReactNode
  /** Header khusus viewport mobile (`< lg`), mis. `Lewati` pada Login (5049) atau `← Daftar Akun` pada Register (5108). */
  mobileTopBar?: React.ReactNode
}

export function AuthLayout({
  children,
  illustration = defaultIllustration,
  illustrationAlt = 'Layanan Achilla Laundry',
  showFooterNotice = true,
  footerRightText = 'Buka 08.00 – 21.00 WIB',
  showcaseOverlay,
  mobileTopBar,
}: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen w-full grid-cols-1 bg-white font-ed-body text-ed-ink antialiased lg:grid-cols-2">
      {/* Left 50%: Clean White Form Column */}
      <div className="flex min-h-screen flex-col justify-between bg-white px-5 py-6 sm:px-10 lg:px-14 xl:px-20">
        {/* Top Brand Row */}
        <header>
          {mobileTopBar && (
            <div className="animate-ed-fade-in flex items-center justify-between gap-4 lg:hidden">
              {mobileTopBar}
            </div>
          )}
          <div
            className={
              mobileTopBar
                ? 'hidden items-center justify-between gap-4 lg:flex'
                : 'flex items-center justify-between gap-4'
            }
          >
            <Link
              to="/"
              className="inline-flex items-center transition-opacity hover:opacity-85"
              aria-label="Achilla Laundry — beranda"
            >
              <img
                src="/achilla-logo-navbar.webp"
                alt="Achilla Laundry"
                className="h-8 w-auto object-contain"
              />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 font-ed-body text-sm font-semibold text-ed-body transition-colors hover:text-ed-ink"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Beranda</span>
            </Link>
          </div>
        </header>

        {/* Centered Form Content */}
        <main className="animate-ed-fade-up mx-auto my-auto w-full max-w-[430px] py-8">
          {children}
        </main>

        {/* Subtle Footer Note */}
        {showFooterNotice ? (
          <footer className="flex flex-wrap items-center justify-between gap-2 pt-4 font-ed-body text-xs text-ed-muted">
            <span>Achilla Laundry · Malahayati</span>
            <span>{footerRightText}</span>
          </footer>
        ) : (
          <div className="pt-4" />
        )}
      </div>

      {/* Right 50%: Full-Height Editorial Photo Showcase */}
      <aside
        aria-hidden="true"
        className="hidden bg-white p-6 lg:flex lg:min-h-screen xl:p-8"
      >
        <div className="animate-ed-scale-in relative h-full w-full overflow-hidden rounded-3xl border border-ed-sky-soft/40 bg-ed-bg">
          <img
            src={illustration}
            alt={illustrationAlt}
            className="pointer-events-none h-full w-full select-none object-cover"
          />
          {showcaseOverlay && (
            <div
              style={{ animationDelay: '140ms' }}
              className="animate-ed-fade-up pointer-events-auto absolute inset-x-5 bottom-5"
            >
              {showcaseOverlay}
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}
