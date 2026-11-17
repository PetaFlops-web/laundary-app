import { zodResolver } from '@hookform/resolvers/zod'
import { isAxiosError } from 'axios'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { Alert } from '../../../components/feedback/Alert'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Textarea } from '../../../components/ui/Textarea'
import { authService } from '../services/auth.service'
import { type RegisterInput, registerSchema } from '../types/auth.schema'

export function RegisterForm() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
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

  // Watch password to keep confirmPassword validation automatic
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
      <div className="mb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#001E3E] uppercase">
          Daftar Akun
        </h1>
        <p className="mt-2 text-sm text-[#43474E] leading-relaxed">
          Lengkapi data Anda untuk kemudahan booking jemput dan antar cucian.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5" noValidate>
        {apiError && (
          <Alert variant="danger" onClose={() => setApiError(null)}>
            {apiError}
          </Alert>
        )}

        {successMessage && (
          <Alert variant="success">{successMessage}</Alert>
        )}

        <Input
          label="Nama Lengkap"
          placeholder="Contoh: Ahmad Vabi"
          autoComplete="name"
          error={errors.name?.message}
          {...register('name')}
        />

        <Input
          label="Email"
          type="email"
          placeholder="nama@email.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Nomor WhatsApp / HP"
          type="tel"
          placeholder="081234567890"
          autoComplete="tel"
          error={errors.phone?.message}
          {...register('phone')}
        />

        <Textarea
          label="Alamat Rumah / Kos (Wajib)"
          placeholder="Jl. ZA. Pagar Alam No. 99, Depan Univ. Malahayati, Rajabasa, Bandar Lampung"
          rows={2}
          error={errors.address?.message}
          {...register('address')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Kata Sandi"
            type={showPassword ? 'text' : 'password'}
            placeholder="Minimal 8 karakter"
            autoComplete="new-password"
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

          <Input
            label="Konfirmasi Kata Sandi"
            type={showPassword ? 'text' : 'password'}
            placeholder="Ulangi kata sandi"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
        </div>

        <Button
          type="submit"
          className="w-full h-12 mt-3 font-semibold text-base"
          isLoading={isSubmitting}
          disabled={Boolean(successMessage)}
          rightIcon={<ArrowRight className="h-4 w-4 ml-1" />}
        >
          Daftar Akun
        </Button>

        <div className="pt-3 text-center text-sm text-slate-600">
          Sudah punya akun?{' '}
          <Link
            to="/login"
            className="font-medium text-[#2563EB] hover:underline transition-colors"
          >
            Masuk di sini
          </Link>
        </div>
      </form>
    </div>
  )
}
