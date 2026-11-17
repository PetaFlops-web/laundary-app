import { useLocation } from 'react-router-dom'
import loginIllustration from '../assets/images/laundry-illustration.png'
import { Alert } from '../components/feedback/Alert'
import { LoginForm } from '../features/auth/components/LoginForm'
import { AuthLayout } from '../layouts/AuthLayout'

export function LoginPage() {
  const location = useLocation()
  const successStateMessage = (location.state as { message?: string })?.message

  return (
    <AuthLayout illustration={loginIllustration} showFooterNotice={true}>
      {successStateMessage && (
        <div className="mb-4">
          <Alert variant="success">{successStateMessage}</Alert>
        </div>
      )}
      <LoginForm />
    </AuthLayout>
  )
}
