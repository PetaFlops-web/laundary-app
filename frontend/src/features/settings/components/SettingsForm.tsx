import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Skeleton } from '../../../components/feedback/Skeleton'
import { useToast } from '../../../components/feedback/toast-context'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { Textarea } from '../../../components/ui/Textarea'
import { getApiErrorMessage } from '../../../utils/api-error'
import { useAdminSettings, useUpdateSettings } from '../hooks/useAdminSettings'
import type { DayKey, UpdateSettingsInput } from '../types/settings.dto'
import {
  DAY_LABEL,
  DAY_ORDER,
  settingsSchema,
  type SettingsFormInput,
} from '../types/settings.schema'

const defaultHours = (): SettingsFormInput['openingHours'] =>
  Object.fromEntries(
    DAY_ORDER.map((day) => [day, { open: '08:00', close: '20:00', isOpen: 'true' }]),
  ) as SettingsFormInput['openingHours']

const EMPTY: SettingsFormInput = {
  businessName: '',
  businessAddress: '',
  businessPhone: '',
  whatsappNumber: '',
  pickupEnabled: 'true',
  pickupArea: '',
  deliveryEnabled: 'true',
  deliveryArea: '',
  mapLink: '',
  paymentReminderDays: '2',
  paymentExpiryHours: '24',
  maxPendingBookings: '3',
  openingHours: defaultHours(),
}

const ENABLED_OPTIONS = [
  { value: 'true', label: 'Aktif' },
  { value: 'false', label: 'Nonaktif' },
]

/** FR-15: form pengaturan usaha (admin). */
export function SettingsForm() {
  const toast = useToast()
  const { data, isLoading } = useAdminSettings()
  const updateSettings = useUpdateSettings()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SettingsFormInput>({
    resolver: zodResolver(settingsSchema),
    defaultValues: EMPTY,
  })

  useEffect(() => {
    if (!data) {
      return
    }

    reset({
      businessName: data.businessName,
      businessAddress: data.businessAddress,
      businessPhone: data.businessPhone,
      whatsappNumber: data.whatsappNumber,
      pickupEnabled: data.pickupEnabled ? 'true' : 'false',
      pickupArea: data.pickupArea ?? '',
      deliveryEnabled: data.deliveryEnabled ? 'true' : 'false',
      deliveryArea: data.deliveryArea ?? '',
      mapLink: data.mapLink ?? '',
      paymentReminderDays: String(data.paymentReminderDays),
      paymentExpiryHours: String(data.paymentExpiryHours),
      maxPendingBookings: String(data.maxPendingBookings),
      openingHours: Object.fromEntries(
        DAY_ORDER.map((day) => [
          day,
          {
            open: data.openingHours?.[day]?.open ?? '08:00',
            close: data.openingHours?.[day]?.close ?? '20:00',
            isOpen: data.openingHours?.[day]?.isOpen ? 'true' : 'false',
          },
        ]),
      ) as SettingsFormInput['openingHours'],
    })
  }, [data, reset])

  const onSubmit = async (values: SettingsFormInput) => {
    const payload: UpdateSettingsInput = {
      businessName: values.businessName,
      businessAddress: values.businessAddress,
      businessPhone: values.businessPhone,
      whatsappNumber: values.whatsappNumber,
      pickupEnabled: values.pickupEnabled === 'true',
      pickupArea: values.pickupArea ?? '',
      deliveryEnabled: values.deliveryEnabled === 'true',
      deliveryArea: values.deliveryArea ?? '',
      mapLink: values.mapLink ?? '',
      paymentReminderDays: Number(values.paymentReminderDays),
      paymentExpiryHours: Number(values.paymentExpiryHours),
      maxPendingBookings: Number(values.maxPendingBookings),
      openingHours: Object.fromEntries(
        DAY_ORDER.map((day: DayKey) => [
          day,
          {
            open: values.openingHours[day].open,
            close: values.openingHours[day].close,
            isOpen: values.openingHours[day].isOpen === 'true',
          },
        ]),
      ) as UpdateSettingsInput['openingHours'],
    }

    try {
      await updateSettings.mutateAsync(payload)
      toast.show({ variant: 'success', message: 'Pengaturan berhasil disimpan.' })
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal menyimpan pengaturan.'),
      })
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-56 w-full rounded-3xl" />
        <Skeleton className="h-56 w-full rounded-3xl" />
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <Card className="space-y-4">
        <h2 className="font-bold text-navy">Profil Usaha</h2>
        <Input label="Nama Usaha" error={errors.businessName?.message} {...register('businessName')} />
        <Textarea
          label="Alamat"
          rows={2}
          error={errors.businessAddress?.message}
          {...register('businessAddress')}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Telepon"
            error={errors.businessPhone?.message}
            {...register('businessPhone')}
          />
          <Input
            label="Nomor WhatsApp"
            helperText="Format 62… (tanpa tanda +)"
            error={errors.whatsappNumber?.message}
            {...register('whatsappNumber')}
          />
        </div>
        <Input
          label="Tautan Peta (opsional)"
          placeholder="https://maps.app.goo.gl/…"
          error={errors.mapLink?.message}
          {...register('mapLink')}
        />
      </Card>

      <Card className="space-y-4">
        <h2 className="font-bold text-navy">Antar-Jemput &amp; Pengantaran</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Penjemputan"
            options={ENABLED_OPTIONS}
            error={errors.pickupEnabled?.message}
            {...register('pickupEnabled')}
          />
          <Input
            label="Area Penjemputan"
            placeholder="Rajabasa, Kedaton"
            helperText="Daftar area dipisah koma; kosongkan = tanpa batas area."
            error={errors.pickupArea?.message}
            {...register('pickupArea')}
          />
          <Select
            label="Pengantaran"
            options={ENABLED_OPTIONS}
            error={errors.deliveryEnabled?.message}
            {...register('deliveryEnabled')}
          />
          <Input
            label="Area Pengantaran"
            placeholder="Rajabasa, Kedaton"
            helperText="Daftar area dipisah koma; kosongkan = tanpa batas area."
            error={errors.deliveryArea?.message}
            {...register('deliveryArea')}
          />
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="font-bold text-navy">Aturan Bisnis</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Pengingat Bayar (hari)"
            inputMode="numeric"
            error={errors.paymentReminderDays?.message}
            {...register('paymentReminderDays')}
          />
          <Input
            label="Masa Berlaku Bayar (jam)"
            inputMode="numeric"
            error={errors.paymentExpiryHours?.message}
            {...register('paymentExpiryHours')}
          />
          <Input
            label="Batas Booking PENDING"
            inputMode="numeric"
            error={errors.maxPendingBookings?.message}
            {...register('maxPendingBookings')}
          />
        </div>
      </Card>

      <Card className="space-y-3">
        <h2 className="font-bold text-navy">Jam Operasional</h2>
        <div className="space-y-3">
          {DAY_ORDER.map((day) => (
            <div key={day} className="grid items-end gap-3 sm:grid-cols-[110px_1fr_1fr_130px]">
              <span className="pb-3 text-sm font-medium text-ink">{DAY_LABEL[day]}</span>
              <Input
                id={`hours-${day}-open`}
                label="Buka"
                type="time"
                error={errors.openingHours?.[day]?.open?.message}
                {...register(`openingHours.${day}.open`)}
              />
              <Input
                id={`hours-${day}-close`}
                label="Tutup"
                type="time"
                error={errors.openingHours?.[day]?.close?.message}
                {...register(`openingHours.${day}.close`)}
              />
              <Select
                id={`hours-${day}-isopen`}
                label="Status"
                options={ENABLED_OPTIONS}
                error={errors.openingHours?.[day]?.isOpen?.message}
                {...register(`openingHours.${day}.isOpen`)}
              />
            </div>
          ))}
        </div>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" isLoading={isSubmitting}>
          Simpan Pengaturan
        </Button>
      </div>
    </form>
  )
}
