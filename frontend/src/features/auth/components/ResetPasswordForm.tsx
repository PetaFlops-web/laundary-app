import { zodResolver } from '@hookform/resolvers/zod'
import { KeyRound } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { Alert } from '../../../components/feedback/Alert'
import { useToast } from '../../../components/feedback/toast-context'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { getApiErrorMessage } from '../../../utils/api-error'
import { useAuthStore } from '../hooks/useAuthStore'
import { useResetPassword } from '../hooks/usePasswordReset'
import { resetPasswordSchema, type ResetPasswordInput } from '../types/auth.schema'

interface ResetPasswordFormProps {
  /** Token sekali pakai dari tautan reset (`/reset-password?token=…`). */
  token: string
}

/** FR-06: buat kata sandi baru dengan token sekali pakai. */
export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const navigate = useNavigate()
  const toast = useToast()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const resetPassword = useResetPassword()
  const [apiError, setApiError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  })

  const onSubmit = async (values: ResetPasswordInput) => {
    try {
      setApiError(null)
      await resetPassword.mutateAsync({ token, newPassword: values.newPassword })

      // FR-06: token sekali pakai + backend mencabut SEMUA refresh token,
      // jadi sesi yang masih aktif tidak sah lagi dan harus dibersihkan.
      if (isAuthenticated) {
        clearAuth()
      }

      // Pesan lewat toast (ToastProvider di root) supaya tetap tampil setelah redirect.
      toast.show({
        variant: 'success',
        message: 'Kata sandi berhasil dibuat ulang. Silakan masuk dengan kata sandi baru.',
      })
      navigate('/login', { replace: true })
    } catch (error) {
      setApiError(
        getApiErrorMessage(error, 'Gagal membuat kata sandi baru. Silakan minta tautan baru.'),
      )
    }
  }

  return (
    <div className="w-full">
      <div className="mb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-navy uppercase">
          Reset Kata Sandi
        </h1>
        <p className="mt-2 text-sm text-ink leading-relaxed">
          Buat kata sandi baru untuk akun Anda. Tautan ini hanya berlaku sekali pakai.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {apiError && (
          <Alert variant="danger" onClose={() => setApiError(null)}>
            {apiError}
          </Alert>
        )}

        <Input
          label="Kata Sandi Baru"
          type="password"
          placeholder="••••••••"
          autoComplete="new-password"
          helperText="Minimal 8 karakter."
          leftIcon={<KeyRound className="h-4 w-4" />}
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />

        <Input
          label="Konfirmasi Kata Sandi Baru"
          type="password"
          placeholder="••••••••"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button
          type="submit"
          className="w-full h-12 mt-2 font-semibold text-base"
          isLoading={isSubmitting}
        >
          Simpan Kata Sandi Baru
        </Button>

        <div className="pt-4 border-t border-line-soft text-sm flex items-center justify-between text-ink">
          <span>Tautan sudah kedaluwarsa?</span>
          <Link
            to="/forgot-password"
            className="font-bold text-brand hover:underline transition-colors"
          >
            Minta Tautan Baru
          </Link>
        </div>
      </form>
    </div>
  )
}
