import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import registerShowcase from '../assets/images/auth-register-showcase.webp'
import { RegisterForm } from '../features/auth/components/RegisterForm'
import { AuthLayout } from '../layouts/AuthLayout'

export function RegisterPage() {
  return (
    <AuthLayout
      illustration={registerShowcase}
      illustrationAlt="Tumpukan pakaian bersih terlipat rapi dari Achilla Laundry"
      showFooterNotice={true}
      footerRightText="Antar-Jemput"
      mobileTopBar={
        <>
          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              aria-label="Kembali ke beranda"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-ed-bg text-ed-sky-deep"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            <span className="font-ed-heading text-[16px] font-bold text-ed-ink">Daftar Akun</span>
          </div>
          <span className="inline-flex items-center rounded-full bg-ed-rose-bg px-3 py-1 font-ed-body text-xs font-semibold text-ed-rose-ink">
            Pelanggan Baru
          </span>
        </>
      }
      showcaseOverlay={
        <div className="rounded-3xl border border-ed-sky-soft/75 bg-white/90 p-5 shadow-sm backdrop-blur transition-transform duration-300 hover:-translate-y-0.5">
          <p className="font-ed-body text-xs font-semibold text-ed-sky-deep">
            Keuntungan Pelanggan Terdaftar
          </p>
          <div className="mt-3 grid grid-cols-3 gap-3 divide-x divide-ed-sky-soft/60">
            <div>
              <p className="font-ed-heading text-sm font-bold text-ed-ink">Auto-isi</p>
              <p className="font-ed-body text-xs text-ed-body">Alamat &amp; WA</p>
            </div>
            <div className="pl-3">
              <p className="font-ed-heading text-sm font-bold text-ed-ink">Lacak</p>
              <p className="font-ed-body text-xs text-ed-body">Status cucian</p>
            </div>
            <div className="pl-3">
              <p className="font-ed-heading text-sm font-bold text-ed-ink">Chat</p>
              <p className="font-ed-body text-xs text-ed-body">Langsung admin</p>
            </div>
          </div>
        </div>
      }
    >
      <RegisterForm />
    </AuthLayout>
  )
}
