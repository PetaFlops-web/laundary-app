import registerIllustration from '../assets/images/laundry-illustration-register.png'
import { RegisterForm } from '../features/auth/components/RegisterForm'
import { AuthLayout } from '../layouts/AuthLayout'

export function RegisterPage() {
  return (
    <AuthLayout illustration={registerIllustration} showFooterNotice={false}>
      <RegisterForm />
    </AuthLayout>
  )
}
