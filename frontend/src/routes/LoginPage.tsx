import { Star } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import loginShowcase from '../assets/images/auth-login-showcase.webp'
import { Alert } from '../components/feedback/Alert'
import { LoginForm } from '../features/auth/components/LoginForm'
import { AuthLayout } from '../layouts/AuthLayout'

export function LoginPage() {
  const location = useLocation()
  const successStateMessage = (location.state as { message?: string })?.message

  return (
    <AuthLayout
      illustration={loginShowcase}
      illustrationAlt="Pelanggan Achilla Laundry memegang keranjang pakaian bersih"
      showFooterNotice={true}
      footerRightText="Buka 08.00 – 21.00 WIB"
      mobileTopBar={
        <>
          <Link
            to="/"
            className="inline-flex items-center"
            aria-label="Achilla Laundry — beranda"
          >
            <img
              src="/achilla-logo-navbar.webp"
              alt="Achilla Laundry"
              className="h-7 w-auto object-contain"
            />
          </Link>
          <Link to="/" className="font-ed-body text-sm font-semibold text-ed-body hover:text-ed-ink">
            Lewati
          </Link>
        </>
      }
      showcaseOverlay={
        <div className="rounded-3xl border border-ed-sky-soft/75 bg-white/90 p-5 shadow-sm backdrop-blur transition-transform duration-300 hover:-translate-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full bg-ed-rose-bg px-3 py-0.5 font-ed-body text-xs font-semibold text-ed-rose-ink">
              Antar-Jemput
            </span>
            <span className="inline-flex items-center gap-1 font-ed-mono text-xs font-bold text-ed-ink">
              <Star className="h-3.5 w-3.5 fill-ed-sky-deep text-ed-sky-deep" aria-hidden="true" />
              4.9 / 5 Rating
            </span>
          </div>
          <p className="mt-2.5 font-ed-body text-sm leading-relaxed text-ed-ink">
            &ldquo;Cucian selalu wangi, lipatan rapi, dan kurirnya selalu tepat waktu jemput ke
            kos.&rdquo;
          </p>
          <p className="mt-1.5 font-ed-body text-xs text-ed-muted">
            Mahasiswa Universitas Malahayati · Bandar Lampung
          </p>
        </div>
      }
    >
      {successStateMessage && (
        <div className="mb-4">
          <Alert variant="success">{successStateMessage}</Alert>
        </div>
      )}
      <LoginForm />
    </AuthLayout>
  )
}
