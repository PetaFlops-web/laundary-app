import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Skeleton } from '../../../components/feedback/Skeleton'
import { useToast } from '../../../components/feedback/toast-context'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { Textarea } from '../../../components/ui/Textarea'
import { getApiErrorMessage } from '../../../utils/api-error'
import { useProfile, useUpdateProfile } from '../hooks/useProfile'
import { profileSchema, type ProfileInput } from '../types/profile.schema'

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
    <Card className="space-y-4">
      <div>
        <h2 className="font-bold text-navy">Data Profil</h2>
        <p className="mt-1 text-sm text-muted">
          Email dan peran tidak dapat diubah dari halaman ini.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Nama Lengkap"
            autoComplete="name"
            error={errors.name?.message}
            {...register('name')}
          />

          <Input
            label="Nomor WhatsApp / HP"
            type="tel"
            autoComplete="tel"
            error={errors.phone?.message}
            {...register('phone')}
          />

          <div className="text-sm">
            <span className="block font-semibold text-navy">Email</span>
            <span className="text-muted">{data?.email}</span>
          </div>

          <Textarea
            label="Alamat Penjemputan / Pengantaran"
            rows={3}
            helperText="Wajib, 10–300 karakter."
            error={errors.defaultAddress?.message}
            {...register('defaultAddress')}
          />

          <div className="flex justify-end">
            <Button type="submit" isLoading={isSubmitting}>
              Simpan Perubahan
            </Button>
          </div>
        </form>
      )}
    </Card>
  )
}
