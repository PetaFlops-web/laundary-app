import { zodResolver } from '@hookform/resolvers/zod'
import { isAxiosError } from 'axios'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { Alert } from '../../../components/feedback/Alert'
import { cn } from '../../../utils/cn'
import { useAuthStore } from '../hooks/useAuthStore'
import { authService } from '../services/auth.service'
import { type LoginInput, loginSchema } from '../types/auth.schema'

const fieldClass = (hasError: boolean) =>
  cn(
    'h-11 w-full rounded-2xl border bg-ed-bg px-4 font-ed-body text-sm text-ed-ink placeholder:text-ed-muted transition-colors focus:bg-white focus:outline-none',
    hasError ? 'border-red-500 focus:border-red-600' : 'border-ed-sky-soft focus:border-ed-sky-deep',
  )

export function LoginForm() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)
  const [showPassword, setShowPassword] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = async (data: LoginInput) => {
    try {
      setApiError(null)
      const result = await authService.login(data)
      setAuth(result)

      if (result.user.role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true })
      } else {
        navigate('/', { replace: true })
      }
    } catch (err: unknown) {
      if (isAxiosError(err)) {
        const errorData = err.response?.data
        if (errorData?.message) {
          const message = Array.isArray(errorData.message)
            ? errorData.message.join(', ')
            : errorData.message
          setApiError(message)
        } else if (err.response?.status === 401) {
          setApiError('Email atau kata sandi salah')
        } else {
          setApiError('Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.')
        }
      } else {
        setApiError('Gagal menghubungkan ke server.')
      }
    }
  }

  return (
    <div className="w-full">
      <div>
        <span className="inline-flex items-center rounded-full bg-ed-ice px-3 py-1 font-ed-body text-xs font-semibold text-ed-sky-deep">
          Masuk Pelanggan
        </span>
        <h1 className="mt-3 font-ed-heading text-[28px] font-bold leading-tight tracking-[-0.01em] text-ed-ink sm:text-[32px]">
          Selamat datang
          <br />
          di{' '}
          <span className="font-ed-serif italic font-bold text-ed-sky-deep">
            Achilla Laundry
          </span>
          .
        </h1>
        <p className="mt-2 font-ed-body text-sm leading-relaxed text-ed-body">
          Masuk untuk menjadwalkan penjemputan dan memantau status cucian Anda.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        {apiError && (
          <Alert variant="danger" onClose={() => setApiError(null)}>
            {apiError}
          </Alert>
        )}

        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block font-ed-body text-sm font-semibold text-ed-ink"
          >
            Email
          </label>
          <input
            id="login-email"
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
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="login-password"
              className="font-ed-body text-sm font-semibold text-ed-ink"
            >
              Kata Sandi
            </label>
            <Link
              to="/forgot-password"
              className="font-ed-body text-xs font-semibold text-ed-sky-deep transition-colors hover:underline"
            >
              Lupa kata sandi?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Masukkan kata sandi"
              autoComplete="current-password"
              aria-invalid={errors.password ? 'true' : undefined}
              className={cn(fieldClass(Boolean(errors.password)), 'pr-11')}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-ed-muted transition-colors hover:text-ed-ink focus:outline-none"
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

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-ed-coral px-5 font-ed-body text-sm font-semibold text-ed-coral-ink transition-colors hover:bg-ed-coral-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>{isSubmitting ? 'Memproses…' : 'Masuk Sekarang'}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="relative flex items-center py-1">
          <div className="flex-1 border-t border-ed-sky-soft/45" />
          <span className="px-3 font-ed-body text-xs text-ed-muted">atau</span>
          <div className="flex-1 border-t border-ed-sky-soft/45" />
        </div>

        <button
          type="button"
          disabled
          aria-disabled="true"
          title="Login dengan Google segera hadir"
          className="inline-flex h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-ed-sky bg-white px-5 font-ed-body text-sm font-semibold text-ed-ink opacity-65"
        >
          <svg className="h-4 w-4 text-ed-sky-deep" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
            />
          </svg>
          <span>Masuk dengan Google</span>
          <span className="rounded-full bg-ed-bg px-2 py-0.5 text-[10px] font-semibold text-ed-muted">
            Segera hadir
          </span>
        </button>

        <p className="pt-2 text-center font-ed-body text-sm text-ed-body">
          Belum punya akun?{' '}
          <Link
            to="/register"
            className="font-semibold text-ed-sky-deep transition-colors hover:underline"
          >
            Daftar gratis
          </Link>
        </p>
      </form>
    </div>
  )
}
