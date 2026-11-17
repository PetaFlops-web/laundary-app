import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../../../components/feedback/toast-context'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { getApiErrorMessage } from '../../../utils/api-error'
import { useChangePassword } from '../hooks/useProfile'
import { useAuthStore } from '../hooks/useAuthStore'
import { changePasswordSchema, type ChangePasswordInput } from '../types/profile.schema'

export function ChangePasswordForm() {
  const navigate = useNavigate()
  const toast = useToast()
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const changePassword = useChangePassword()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmNewPassword: '' },
  })

  const onSubmit = async (values: ChangePasswordInput) => {
    try {
      await changePassword.mutateAsync(values)

      // FR-05: semua refresh token dicabut → sesi berakhir, wajib masuk ulang.
      // Pesan dikirim via toast (ToastProvider di root) karena guard RequireAuth
      // akan menavigasi ulang dan menimpa `location.state`.
      toast.show({
        variant: 'success',
        message: 'Kata sandi berhasil diubah. Silakan masuk kembali.',
      })
      clearAuth()
      navigate('/login', { replace: true })
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal mengubah kata sandi.'),
      })
    }
  }

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="font-bold text-navy">Ganti Kata Sandi</h2>
        <p className="mt-1 text-sm text-muted">
          Demi keamanan, semua sesi akan diakhiri dan Anda perlu masuk kembali.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Kata Sandi Saat Ini"
          type="password"
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...register('currentPassword')}
        />

        <Input
          label="Kata Sandi Baru"
          type="password"
          autoComplete="new-password"
          helperText="Minimal 8 karakter."
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />

        <Input
          label="Konfirmasi Kata Sandi Baru"
          type="password"
          autoComplete="new-password"
          error={errors.confirmNewPassword?.message}
          {...register('confirmNewPassword')}
        />

        <div className="flex justify-end">
          <Button type="submit" variant="danger" isLoading={isSubmitting}>
            Ubah Kata Sandi
          </Button>
        </div>
      </form>
    </Card>
  )
}
