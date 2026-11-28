import { Link, useSearchParams } from 'react-router-dom'
import registerIllustration from '../assets/images/laundry-illustration-register.png'
import { Alert } from '../components/feedback/Alert'
import { ResetPasswordForm } from '../features/auth/components/ResetPasswordForm'
import { AuthLayout } from '../layouts/AuthLayout'

/** FR-06: halaman publik reset kata sandi — token diambil dari `?token=`. */
export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')?.trim() ?? ''

  return (
    <AuthLayout illustration={registerIllustration} showFooterNotice={false}>
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <div className="w-full">
          <div className="mb-6">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-navy uppercase">
              Tautan Tidak Lengkap
            </h1>
            <p className="mt-2 text-sm text-ink leading-relaxed">
              Halaman ini hanya bisa dibuka dari tautan reset yang dikirim ke email Anda.
            </p>
          </div>

          <div className="space-y-4">
            <Alert variant="warning">
              <span className="font-semibold">Token reset tidak ditemukan.</span> Tautan harus
              memuat parameter <code className="break-all">?token=…</code>.
            </Alert>

            <Link
              to="/forgot-password"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-strong"
            >
              Minta Tautan Reset Baru
            </Link>
          </div>
        </div>
      )}
    </AuthLayout>
  )
}
