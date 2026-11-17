import { ChangePasswordForm } from '../features/auth/components/ChangePasswordForm'
import { ProfileForm } from '../features/auth/components/ProfileForm'

/** FR-07 & FR-05 — halaman akun pelanggan. */
export function ProfilPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy">Profil &amp; Keamanan</h1>
        <p className="mt-1 text-sm text-muted">
          Kelola data akun dan kata sandi Anda.
        </p>
      </div>

      <ProfileForm />
      <ChangePasswordForm />
    </div>
  )
}
