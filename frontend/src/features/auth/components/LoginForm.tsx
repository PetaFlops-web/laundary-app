import { zodResolver } from '@hookform/resolvers/zod'
import { isAxiosError } from 'axios'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { Alert } from '../../../components/feedback/Alert'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { useAuthStore } from '../hooks/useAuthStore'
import { authService } from '../services/auth.service'
import { type LoginInput, loginSchema } from '../types/auth.schema'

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
      <div className="mb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#001E3E] uppercase">
          Masuk
        </h1>
        <p className="mt-2 text-sm text-[#43474E] leading-relaxed">
          Masuk ke akun Anda untuk memantau pesanan laundry dan booking layanan.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {apiError && (
          <Alert variant="danger" onClose={() => setApiError(null)}>
            {apiError}
          </Alert>
        )}

        <Input
          label="Email"
          type="email"
          placeholder="nama@email.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <div>
          <Input
            label="Kata Sandi"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            autoComplete="current-password"
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="cursor-pointer text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            }
            error={errors.password?.message}
            {...register('password')}
          />

          <div className="mt-2 text-right">
            <a
              href="#lupa-kata-sandi"
              onClick={(e) => {
                e.preventDefault()
                alert('Silakan hubungi admin di WhatsApp untuk mereset kata sandi Anda.')
              }}
              className="text-xs sm:text-sm font-medium text-[#2563EB] hover:underline transition-colors"
            >
              Lupa kata sandi?
            </a>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full h-12 mt-2 font-semibold text-base"
          isLoading={isSubmitting}
          rightIcon={<ArrowRight className="h-4 w-4 ml-1" />}
        >
          Masuk Sekarang
        </Button>

        <div className="pt-4 border-t border-slate-200 text-sm flex items-center justify-between text-slate-600">
          <span>Belum punya akun?</span>
          <Link
            to="/register"
            className="font-bold text-[#2563EB] hover:underline transition-colors"
          >
            Daftar Sekarang
          </Link>
        </div>
      </form>
    </div>
  )
}
