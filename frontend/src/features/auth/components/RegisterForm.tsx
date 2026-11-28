import { zodResolver } from '@hookform/resolvers/zod'
import { isAxiosError } from 'axios'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { Alert } from '../../../components/feedback/Alert'
import { cn } from '../../../utils/cn'
import { authService } from '../services/auth.service'
import { type RegisterInput, registerSchema } from '../types/auth.schema'

const fieldClass = (hasError: boolean) =>
  cn(
    'h-11 w-full rounded-2xl border bg-ed-bg px-4 font-ed-body text-sm text-ed-ink placeholder:text-ed-muted transition-colors focus:bg-white focus:outline-none',
    hasError ? 'border-red-500 focus:border-red-600' : 'border-ed-sky-soft focus:border-ed-sky-deep',
  )

export function RegisterForm() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      address: '',
      password: '',
      confirmPassword: '',
    },
  })

  const onSubmit = async (data: RegisterInput) => {
    try {
      setApiError(null)
      await authService.register(data)
      setSuccessMessage('Pendaftaran berhasil! Mengalihkan ke halaman login...')

      setTimeout(() => {
        navigate('/login', {
          replace: true,
          state: { message: 'Pendaftaran berhasil. Silakan login dengan akun Anda.' },
        })
      }, 1500)
    } catch (err: unknown) {
      if (isAxiosError(err)) {
        const errorData = err.response?.data
        if (errorData?.message) {
          const message = Array.isArray(errorData.message)
            ? errorData.message.join(', ')
            : errorData.message
          setApiError(message)
        } else if (err.response?.status === 409) {
          setApiError('Email atau nomor WhatsApp ini sudah terdaftar.')
        } else {
          setApiError('Terjadi kesalahan pada server saat mendaftar.')
        }
      } else {
        setApiError('Gagal menghubungkan ke server.')
      }
    }
  }

  return (
    <div className="w-full">
      <div>
        <span className="inline-flex items-center rounded-full bg-ed-rose-bg px-3 py-1 font-ed-body text-xs font-semibold text-ed-rose-ink">
          Daftar Pelanggan Baru
        </span>
        <h1 className="mt-3 font-ed-heading text-[28px] font-bold leading-tight tracking-[-0.01em] text-ed-ink sm:text-[32px]">
          Buat akun dalam{' '}
          <span className="font-ed-serif italic font-bold text-ed-sky-deep">1 menit</span>.
        </h1>
        <p className="mt-2 font-ed-body text-sm leading-relaxed text-ed-body">
          Simpan alamat jemput Anda sekali agar pemesanan berikutnya lebih cepat.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-3.5" noValidate>
        {apiError && (
          <Alert variant="danger" onClose={() => setApiError(null)}>
            {apiError}
          </Alert>
        )}

        {successMessage && <Alert variant="success">{successMessage}</Alert>}

        <div>
          <label
            htmlFor="register-name"
            className="mb-1.5 block font-ed-body text-sm font-semibold text-ed-ink"
          >
            Nama Lengkap
          </label>
          <input
            id="register-name"
            placeholder="Contoh: Akbar Vabiansyah"
            autoComplete="name"
            aria-invalid={errors.name ? 'true' : undefined}
            className={fieldClass(Boolean(errors.name))}
            {...register('name')}
          />
          {errors.name?.message && (
            <p className="mt-1 font-ed-body text-xs font-medium text-red-600" role="alert">
              {errors.name.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block font-ed-body text-sm font-semibold text-ed-ink"
            >
              Email
            </label>
            <input
              id="register-email"
              type="email"
              placeholder="nama@email.com"
              autoComplete="email"
              aria-invalid={errors.email ? 'true' : undefined}
              className={fieldClass(Boolean(errors.email))}
              {...register('email')}
            />
            {errors.email?.message && (
              <p className="mt-1 font-ed-body text-xs font-medium text-red-600" role="alert">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-phone"
              className="mb-1.5 block font-ed-body text-sm font-semibold text-ed-ink"
            >
              Nomor WhatsApp
            </label>
            <input
              id="register-phone"
              type="tel"
              placeholder="08xxxxxxxxxx"
              autoComplete="tel"
              aria-invalid={errors.phone ? 'true' : undefined}
              className={fieldClass(Boolean(errors.phone))}
              {...register('phone')}
            />
            {errors.phone?.message && (
              <p className="mt-1 font-ed-body text-xs font-medium text-red-600" role="alert">
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="register-address"
            className="mb-1.5 block font-ed-body text-sm font-semibold text-ed-ink"
          >
            Alamat Penjemputan
          </label>
          <textarea
            id="register-address"
            rows={2}
            placeholder="Contoh: Jl. Haji Betung, Kemiling (sekitar Malahayati)"
            aria-invalid={errors.address ? 'true' : undefined}
            className={cn(
              'w-full rounded-2xl border bg-ed-bg px-4 py-2.5 font-ed-body text-sm text-ed-ink placeholder:text-ed-muted transition-colors focus:bg-white focus:outline-none',
              errors.address
                ? 'border-red-500 focus:border-red-600'
                : 'border-ed-sky-soft focus:border-ed-sky-deep',
            )}
            {...register('address')}
          />
          {errors.address?.message && (
            <p className="mt-1 font-ed-body text-xs font-medium text-red-600" role="alert">
              {errors.address.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="register-password"
              className="mb-1.5 block font-ed-body text-sm font-semibold text-ed-ink"
            >
              Kata Sandi
            </label>
            <div className="relative">
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Min. 8 karakter"
                autoComplete="new-password"
                aria-invalid={errors.password ? 'true' : undefined}
                className={cn(fieldClass(Boolean(errors.password)), 'pr-10')}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-ed-muted transition-colors hover:text-ed-ink focus:outline-none"
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password?.message && (
              <p className="mt-1 font-ed-body text-xs font-medium text-red-600" role="alert">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-confirm"
              className="mb-1.5 block font-ed-body text-sm font-semibold text-ed-ink"
            >
              Ulangi Sandi
            </label>
            <div className="relative">
              <input
                id="register-confirm"
                type={showConfirm ? 'text' : 'password'}
                placeholder="Konfirmasi sandi"
                autoComplete="new-password"
                aria-invalid={errors.confirmPassword ? 'true' : undefined}
                className={cn(fieldClass(Boolean(errors.confirmPassword)), 'pr-10')}
                {...register('confirmPassword')}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-ed-muted transition-colors hover:text-ed-ink focus:outline-none"
                aria-label={showConfirm ? 'Sembunyikan konfirmasi sandi' : 'Tampilkan konfirmasi sandi'}
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.confirmPassword?.message && (
              <p className="mt-1 font-ed-body text-xs font-medium text-red-600" role="alert">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || Boolean(successMessage)}
          className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-ed-coral px-5 font-ed-body text-sm font-semibold text-ed-coral-ink transition-colors hover:bg-ed-coral-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>{isSubmitting ? 'Mendaftarkan…' : 'Daftar Sekarang'}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <p className="pt-2 text-center font-ed-body text-sm text-ed-body">
          Sudah punya akun?{' '}
          <Link
            to="/login"
            className="font-semibold text-ed-sky-deep transition-colors hover:underline"
          >
            Masuk di sini
          </Link>
        </p>
      </form>
    </div>
  )
}
