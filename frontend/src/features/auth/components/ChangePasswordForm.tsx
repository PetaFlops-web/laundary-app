import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../../../components/feedback/toast-context'
import { cn } from '../../../utils/cn'
import { getApiErrorMessage } from '../../../utils/api-error'
import { useAuthStore } from '../hooks/useAuthStore'
import { useChangePassword } from '../hooks/useProfile'
import { changePasswordSchema, type ChangePasswordInput } from '../types/profile.schema'

const fieldClass = (hasError: boolean) =>
  cn(
    'h-11 w-full rounded-2xl border bg-ed-bg pl-4 pr-11 font-ed-body text-sm text-ed-ink placeholder:text-ed-muted transition-colors focus:bg-white focus:outline-none',
    hasError ? 'border-red-500 focus:border-red-600' : 'border-ed-sky-soft focus:border-ed-sky-deep',
  )

/** Kartu Keamanan Akun / ganti kata sandi (selaras FigCraft `Data akun & Keamanan` 3708). */
export function ChangePasswordForm() {
  const navigate = useNavigate()
  const toast = useToast()
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const changePassword = useChangePassword()
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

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
    <section className="rounded-3xl border border-ed-sky-soft/75 bg-white p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-ed-heading text-lg font-bold text-ed-ink">Keamanan Akun</h2>
          <p className="mt-1 font-ed-body text-xs leading-relaxed text-ed-body sm:text-sm">
            Ganti kata sandi secara berkala untuk menjaga keamanan akun Anda.
          </p>
        </div>
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep"
          aria-hidden="true"
        >
          <Lock className="h-4 w-4" />
        </span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
        <div>
          <label
            htmlFor="pw-current"
            className="mb-1.5 block font-ed-body text-xs font-semibold text-ed-ink"
          >
            Kata Sandi Saat Ini
          </label>
          <div className="relative">
            <input
              id="pw-current"
              type={showCurrent ? 'text' : 'password'}
              placeholder="Masukkan kata sandi saat ini"
              autoComplete="current-password"
              aria-invalid={errors.currentPassword ? 'true' : undefined}
              className={fieldClass(Boolean(errors.currentPassword))}
              {...register('currentPassword')}
            />
            <button
              type="button"
              onClick={() => setShowCurrent((prev) => !prev)}
              aria-label={showCurrent ? 'Sembunyikan sandi saat ini' : 'Tampilkan sandi saat ini'}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-ed-muted transition-colors hover:text-ed-ink"
            >
              {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.currentPassword?.message && (
            <p className="mt-1 font-ed-body text-xs font-medium text-red-600" role="alert">
              {errors.currentPassword.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="pw-new"
            className="mb-1.5 block font-ed-body text-xs font-semibold text-ed-ink"
          >
            Kata Sandi Baru
          </label>
          <div className="relative">
            <input
              id="pw-new"
              type={showNew ? 'text' : 'password'}
              placeholder="Minimal 8 karakter"
              autoComplete="new-password"
              aria-invalid={errors.newPassword ? 'true' : undefined}
              className={fieldClass(Boolean(errors.newPassword))}
              {...register('newPassword')}
            />
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              aria-label={showNew ? 'Sembunyikan sandi baru' : 'Tampilkan sandi baru'}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-ed-muted transition-colors hover:text-ed-ink"
            >
              {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.newPassword?.message && (
            <p className="mt-1 font-ed-body text-xs font-medium text-red-600" role="alert">
              {errors.newPassword.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="pw-confirm"
            className="mb-1.5 block font-ed-body text-xs font-semibold text-ed-ink"
          >
            Konfirmasi Kata Sandi Baru
          </label>
          <div className="relative">
            <input
              id="pw-confirm"
              type={showConfirm ? 'text' : 'password'}
              placeholder="Ulangi kata sandi baru"
              autoComplete="new-password"
              aria-invalid={errors.confirmNewPassword ? 'true' : undefined}
              className={fieldClass(Boolean(errors.confirmNewPassword))}
              {...register('confirmNewPassword')}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={showConfirm ? 'Sembunyikan konfirmasi sandi' : 'Tampilkan konfirmasi sandi'}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-ed-muted transition-colors hover:text-ed-ink"
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.confirmNewPassword?.message && (
            <p className="mt-1 font-ed-body text-xs font-medium text-red-600" role="alert">
              {errors.confirmNewPassword.message}
            </p>
          )}
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-full border border-ed-sky bg-white px-6 font-ed-body text-sm font-semibold text-ed-ink transition-colors hover:bg-ed-ice disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isSubmitting ? 'Menyimpan…' : 'Ubah Kata Sandi'}
          </button>
        </div>
      </form>
    </section>
  )
}
