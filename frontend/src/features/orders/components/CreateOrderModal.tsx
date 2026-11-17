import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useToast } from '../../../components/feedback/toast-context'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Modal } from '../../../components/ui/Modal'
import { Select } from '../../../components/ui/Select'
import { Textarea } from '../../../components/ui/Textarea'
import { getApiErrorMessage } from '../../../utils/api-error'
import { useAdminBookings } from '../../bookings/hooks/useBookings'
import { useServices } from '../../services/hooks/useServices'
import { useCreateOrder } from '../hooks/useOrders'
import { createOrderFormSchema, type CreateOrderFormInput } from '../types/order.schema'

interface CreateOrderModalProps {
  open: boolean
  onClose: () => void
}

const EMPTY: CreateOrderFormInput = {
  mode: 'WALK_IN',
  bookingId: '',
  customerName: '',
  customerPhone: '',
  serviceId: '',
  deliveryAddress: '',
  notes: '',
}

/** FR-30: buat pesanan dari booking `CONFIRMED` atau walk-in. */
export function CreateOrderModal({ open, onClose }: CreateOrderModalProps) {
  const toast = useToast()
  const createOrder = useCreateOrder()
  const { data: bookingsPage } = useAdminBookings({ status: 'CONFIRMED', limit: 100 })
  const { data: services } = useServices()

  const {
    register,
    handleSubmit,
    reset,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateOrderFormInput>({
    resolver: zodResolver(createOrderFormSchema),
    defaultValues: EMPTY,
  })

  useEffect(() => {
    if (open) {
      reset(EMPTY)
    }
  }, [open, reset])

  const mode = useWatch({ control, name: 'mode', defaultValue: 'WALK_IN' })

  const bookingOptions = (bookingsPage?.data ?? []).map((booking) => ({
    value: booking.id,
    label: `${booking.code} — ${booking.user?.name ?? 'Pelanggan'}`,
  }))

  const serviceOptions = (services ?? []).map((service) => ({
    value: service.id,
    label: `${service.name} (${service.type === 'EXPRESS' ? 'Ekspres' : 'Reguler'})`,
  }))

  const onSubmit = async (values: CreateOrderFormInput) => {
    if (values.mode === 'BOOKING') {
      if (!values.bookingId?.trim()) {
        setError('bookingId', { type: 'manual', message: 'Pilih booking yang sudah dikonfirmasi' })
        return
      }
    } else {
      let invalid = false

      if (!values.customerName?.trim() || values.customerName.trim().length < 2) {
        setError('customerName', { type: 'manual', message: 'Nama pelanggan minimal 2 karakter' })
        invalid = true
      }
      if (!values.customerPhone?.trim() || values.customerPhone.trim().length < 10) {
        setError('customerPhone', { type: 'manual', message: 'Telepon minimal 10 karakter' })
        invalid = true
      }
      if (!values.serviceId?.trim()) {
        setError('serviceId', { type: 'manual', message: 'Pilih layanan' })
        invalid = true
      }
      const address = values.deliveryAddress?.trim() ?? ''
      if (address.length > 0 && address.length < 10) {
        setError('deliveryAddress', { type: 'manual', message: 'Alamat minimal 10 karakter bila diisi' })
        invalid = true
      }

      if (invalid) {
        return
      }
    }

    try {
      await createOrder.mutateAsync({
        bookingId: values.mode === 'BOOKING' ? values.bookingId?.trim() : undefined,
        customerName: values.mode === 'WALK_IN' ? values.customerName?.trim() : undefined,
        customerPhone: values.mode === 'WALK_IN' ? values.customerPhone?.trim() : undefined,
        serviceId: values.mode === 'WALK_IN' ? values.serviceId?.trim() : undefined,
        deliveryAddress: values.deliveryAddress?.trim() ? values.deliveryAddress.trim() : undefined,
        notes: values.notes?.trim() ? values.notes.trim() : undefined,
      })
      toast.show({ variant: 'success', message: 'Pesanan berhasil dibuat.' })
      onClose()
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal membuat pesanan.'),
      })
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Buat Pesanan"
      description="Lanjutkan dari booking yang sudah dikonfirmasi, atau catat pesanan walk-in."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Select
          label="Sumber Pesanan"
          options={[
            { value: 'WALK_IN', label: 'Walk-in (tanpa akun)' },
            { value: 'BOOKING', label: 'Dari Booking CONFIRMED' },
          ]}
          error={errors.mode?.message}
          {...register('mode')}
        />

        {mode === 'BOOKING' ? (
          <Select
            label="Booking"
            placeholder={bookingOptions.length === 0 ? 'Tidak ada booking CONFIRMED' : 'Pilih booking'}
            options={bookingOptions}
            error={errors.bookingId?.message}
            {...register('bookingId')}
          />
        ) : (
          <>
            <Input
              label="Nama Pelanggan"
              error={errors.customerName?.message}
              {...register('customerName')}
            />
            <Input
              label="Telepon Pelanggan"
              inputMode="tel"
              error={errors.customerPhone?.message}
              {...register('customerPhone')}
            />
            <Select
              label="Layanan"
              placeholder="Pilih layanan"
              options={serviceOptions}
              error={errors.serviceId?.message}
              {...register('serviceId')}
            />
          </>
        )}

        <Textarea
          label="Alamat Pengantaran (opsional)"
          rows={2}
          helperText="Minimal 10 karakter bila diisi."
          error={errors.deliveryAddress?.message}
          {...register('deliveryAddress')}
        />

        <Textarea
          label="Catatan (opsional)"
          rows={2}
          error={errors.notes?.message}
          {...register('notes')}
        />

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Buat Pesanan
          </Button>
        </div>
      </form>
    </Modal>
  )
}
