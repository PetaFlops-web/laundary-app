import { zodResolver } from '@hookform/resolvers/zod'
import { IdCard } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Skeleton } from '../../../components/feedback/Skeleton'
import { useToast } from '../../../components/feedback/toast-context'
import { cn } from '../../../utils/cn'
import { getApiErrorMessage } from '../../../utils/api-error'
import { useProfile, useUpdateProfile } from '../hooks/useProfile'
import { profileSchema, type ProfileInput } from '../types/profile.schema'

const fieldClass = (hasError: boolean) =>
  cn(
    'h-11 w-full rounded-2xl border bg-ed-bg px-4 font-ed-body text-sm text-ed-ink placeholder:text-ed-muted transition-colors focus:bg-white focus:outline-none',
    hasError ? 'border-red-500 focus:border-red-600' : 'border-ed-sky-soft focus:border-ed-sky-deep',
  )

/** Kartu pengaturan Data Profil pelanggan (selaras FigCraft `Data akun & Keamanan` 3708). */
export function ProfileForm() {
  const { data, isLoading } = useProfile()
  const updateProfile = useUpdateProfile()
  const toast = useToast()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: '', phone: '', defaultAddress: '' },
  })

  useEffect(() => {
    if (data) {
      reset({
        name: data.name,
        phone: data.phone,
        defaultAddress: data.defaultAddress,
      })
    }
  }, [data, reset])

  const onSubmit = async (values: ProfileInput) => {
    try {
      await updateProfile.mutateAsync(values)
      toast.show({ variant: 'success', message: 'Profil berhasil diperbarui.' })
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal menyimpan profil.'),
      })
    }
  }

  return (
    <section className="rounded-3xl border border-ed-sky-soft/75 bg-white p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-ed-heading text-lg font-bold text-ed-ink">Data Profil</h2>
          <p className="mt-1 font-ed-body text-xs leading-relaxed text-ed-body sm:text-sm">
            Perbarui nama, kontak WhatsApp, dan alamat utama untuk pengisian otomatis saat
            booking.
          </p>
        </div>
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep"
          aria-hidden="true"
        >
          <IdCard className="h-5 w-5" />
        </span>
      </div>

      {isLoading ? (
        <div className="mt-5 space-y-4">
          <Skeleton className="h-11 w-full rounded-2xl" />
          <Skeleton className="h-11 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-name"
                className="mb-1.5 block font-ed-body text-xs font-semibold text-ed-ink"
              >
                Nama Lengkap
              </label>
              <input
                id="profile-name"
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

            <div>
              <label
                htmlFor="profile-email-readonly"
                className="mb-1.5 block font-ed-body text-xs font-semibold text-ed-ink"
              >
                Email
              </label>
              <input
                id="profile-email-readonly"
                type="email"
                value={data?.email ?? ''}
                disabled
                readOnly
                className="h-11 w-full cursor-not-allowed rounded-2xl border border-ed-sky-soft/75 bg-ed-bg/80 px-4 font-ed-body text-sm text-ed-body"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="mb-1.5 block font-ed-body text-xs font-semibold text-ed-ink"
            >
              Nomor WhatsApp
            </label>
            <input
              id="profile-phone"
              type="tel"
              autoComplete="tel"
              aria-invalid={errors.phone ? 'true' : undefined}
              className={fieldClass(Boolean(errors.phone))}
              {...register('phone')}
            />
            <p className="mt-1 font-ed-body text-[11px] text-ed-muted">
              Digunakan kurir untuk konfirmasi penjemputan dan notifikasi tagihan.
            </p>
            {errors.phone?.message && (
              <p className="mt-1 font-ed-body text-xs font-medium text-red-600" role="alert">
                {errors.phone.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="profile-address"
              className="mb-1.5 block font-ed-body text-xs font-semibold text-ed-ink"
            >
              Alamat Utama Penjemputan
            </label>
            <textarea
              id="profile-address"
              rows={3}
              aria-invalid={errors.defaultAddress ? 'true' : undefined}
              className={cn(
                'w-full resize-none rounded-2xl border bg-ed-bg px-4 py-3 font-ed-body text-sm text-ed-ink placeholder:text-ed-muted transition-colors focus:bg-white focus:outline-none',
                errors.defaultAddress
                  ? 'border-red-500 focus:border-red-600'
                  : 'border-ed-sky-soft focus:border-ed-sky-deep',
              )}
              {...register('defaultAddress')}
            />
            {errors.defaultAddress?.message && (
              <p className="mt-1 font-ed-body text-xs font-medium text-red-600" role="alert">
                {errors.defaultAddress.message}
              </p>
            )}
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-full bg-ed-coral px-6 font-ed-body text-sm font-semibold text-ed-coral-ink transition-colors hover:bg-ed-coral-hover disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isSubmitting ? 'Menyimpan…' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
