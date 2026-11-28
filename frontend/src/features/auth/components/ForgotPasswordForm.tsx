import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, MailCheck, Send } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Alert } from '../../../components/feedback/Alert'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { getApiErrorMessage } from '../../../utils/api-error'
import { useForgotPassword } from '../hooks/usePasswordReset'
import { forgotPasswordSchema, type ForgotPasswordInput } from '../types/auth.schema'

export function ForgotPasswordForm() {
  const [sentMessage, setSentMessage] = useState<string | null>(null)
  const [apiError, setApiError] = useState<string | null>(null)
  const forgotPassword = useForgotPassword()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = async (values: ForgotPasswordInput) => {
    try {
      setApiError(null)
      const response = await forgotPassword.mutateAsync(values)
      setSentMessage(response.message)
    } catch (error) {
      setApiError(
        getApiErrorMessage(error, 'Gagal meminta tautan reset. Silakan coba lagi.'),
      )
    }
  }

  return (
    <div className="w-full">
      <div className="mb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-navy uppercase">
          Lupa Kata Sandi
        </h1>
        <p className="mt-2 text-sm text-ink leading-relaxed">
          Masukkan email akun Anda. Kami akan mengirim tautan untuk membuat kata sandi baru.
        </p>
      </div>

      {sentMessage ? (
        <div className="space-y-4">
          <Alert variant="success">
            <span className="flex items-start gap-2">
              <MailCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{sentMessage}</span>
            </span>
          </Alert>

          <p className="text-xs leading-relaxed text-muted">
            Catatan: kanal pengiriman tautan (email/WhatsApp) belum ditetapkan — lihat PRD
            §11 no. 2 — sehingga tautan mungkin belum benar-benar sampai. Bila Anda perlu
            reset sekarang, hubungi admin. Pesan di atas sengaja dibuat sama untuk semua
            email demi keamanan akun.
          </p>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
            <Link
              to="/login"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-strong"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Halaman Masuk
            </Link>
            <Button type="button" variant="outline" onClick={() => setSentMessage(null)}>
              Kirim ke Email Lain
            </Button>
          </div>
        </div>
      ) : (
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
            helperText="Gunakan email yang terdaftar pada akun Anda."
            error={errors.email?.message}
            {...register('email')}
          />

          <Button
            type="submit"
            className="w-full h-12 mt-2 font-semibold text-base"
            isLoading={isSubmitting}
            rightIcon={<Send className="h-4 w-4 ml-1" />}
          >
            Kirim Tautan Reset
          </Button>

          <div className="pt-4 border-t border-line-soft text-sm flex items-center justify-between text-ink">
            <span>Sudah ingat kata sandi?</span>
            <Link
              to="/login"
              className="font-bold text-brand hover:underline transition-colors"
            >
              Masuk
            </Link>
          </div>
        </form>
      )}
    </div>
  )
}
