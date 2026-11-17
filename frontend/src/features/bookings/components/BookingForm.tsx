import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../../../components/feedback/toast-context'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { Textarea } from '../../../components/ui/Textarea'
import { getApiErrorMessage } from '../../../utils/api-error'
import { useProfile } from '../../auth/hooks/useProfile'
import { useServices } from '../../services/hooks/useServices'
import { useCreateBooking } from '../hooks/useBookings'
import {
  bookingSchema,
  FULFILLMENT_LABEL,
  HANDOVER_LABEL,
  type BookingFormInput,
} from '../types/booking.schema'

/** FR-20/FR-21: form pembuatan booking. */
export function BookingForm() {
  const navigate = useNavigate()
  const toast = useToast()
  const { data: services, isLoading: loadingServices } = useServices()
  const { data: profile } = useProfile()
  const createBooking = useCreateBooking()

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      serviceId: '',
      estimatedQuantity: '',
      handoverType: 'PICKUP',
      fulfillmentType: 'DELIVERY',
      pickupAddress: '',
      deliveryAddress: '',
      notes: '',
    },
  })

  const handoverType = useWatch({ control, name: 'handoverType', defaultValue: 'PICKUP' })
  const fulfillmentType = useWatch({
    control,
    name: 'fulfillmentType',
    defaultValue: 'DELIVERY',
  })
  const needsPickup = handoverType === 'PICKUP'
  const needsDelivery = fulfillmentType === 'DELIVERY'

  useEffect(() => {
    if (profile?.defaultAddress) {
      setValue('pickupAddress', profile.defaultAddress)
      setValue('deliveryAddress', profile.defaultAddress)
    }
  }, [profile?.defaultAddress, setValue])

  const onSubmit = async (values: BookingFormInput) => {
    try {
      const booking = await createBooking.mutateAsync({
        serviceId: values.serviceId,
        estimatedQuantity: values.estimatedQuantity || undefined,
        handoverType: values.handoverType,
        fulfillmentType: values.fulfillmentType,
        pickupAddress: needsPickup ? values.pickupAddress || undefined : undefined,
        deliveryAddress: needsDelivery ? values.deliveryAddress || undefined : undefined,
        notes: values.notes || undefined,
      })

      toast.show({ variant: 'success', message: `Booking ${booking.code} berhasil dibuat.` })
      navigate(`/booking/${booking.id}`, { replace: true })
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal membuat booking.'),
      })
    }
  }

  const serviceOptions = (services ?? []).map((service) => ({
    value: service.id,
    label: `${service.name} — ${service.type === 'EXPRESS' ? 'Ekspres' : 'Reguler'}`,
  }))

  return (
    <Card>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <Select
          label="Layanan"
          placeholder={loadingServices ? 'Memuat layanan…' : 'Pilih layanan'}
          options={serviceOptions}
          disabled={loadingServices}
          error={errors.serviceId?.message}
          {...register('serviceId')}
        />

        <Input
          label="Perkiraan Berat / Jumlah (opsional)"
          inputMode="decimal"
          placeholder="Contoh: 3.5"
          helperText="Estimasi saja — harga final ditetapkan admin setelah penimbangan."
          error={errors.estimatedQuantity?.message}
          {...register('estimatedQuantity')}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Penyerahan Cucian"
            options={[
              { value: 'PICKUP', label: HANDOVER_LABEL.PICKUP },
              { value: 'DROP_OFF', label: HANDOVER_LABEL.DROP_OFF },
            ]}
            error={errors.handoverType?.message}
            {...register('handoverType')}
          />

          <Select
            label="Penerimaan Cucian"
            options={[
              { value: 'DELIVERY', label: FULFILLMENT_LABEL.DELIVERY },
              { value: 'SELF_PICKUP', label: FULFILLMENT_LABEL.SELF_PICKUP },
            ]}
            error={errors.fulfillmentType?.message}
            {...register('fulfillmentType')}
          />
        </div>

        {needsPickup && (
          <Textarea
            label="Alamat Penjemputan"
            rows={3}
            helperText="Kosongkan untuk memakai alamat profil Anda."
            error={errors.pickupAddress?.message}
            {...register('pickupAddress')}
          />
        )}

        {needsDelivery && (
          <Textarea
            label="Alamat Pengantaran"
            rows={3}
            helperText="Kosongkan untuk memakai alamat profil Anda."
            error={errors.deliveryAddress?.message}
            {...register('deliveryAddress')}
          />
        )}

        <Textarea
          label="Catatan (opsional)"
          rows={2}
          placeholder="Contoh: gunakan deterjen lembut"
          error={errors.notes?.message}
          {...register('notes')}
        />

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => navigate('/booking')}>
            Batal
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Kirim Booking
          </Button>
        </div>
      </form>
    </Card>
  )
}
