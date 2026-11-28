import loginIllustration from '../assets/images/laundry-illustration.png'
import { ForgotPasswordForm } from '../features/auth/components/ForgotPasswordForm'
import { AuthLayout } from '../layouts/AuthLayout'

/** FR-06: halaman publik "lupa kata sandi". */
export function ForgotPasswordPage() {
  return (
    <AuthLayout illustration={loginIllustration} showFooterNotice={true}>
      <ForgotPasswordForm />
    </AuthLayout>
  )
}
