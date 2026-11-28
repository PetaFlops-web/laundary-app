import { zodResolver } from '@hookform/resolvers/zod'
import { Phone, Plus, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useToast } from '../../../components/feedback/toast-context'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Modal } from '../../../components/ui/Modal'
import { Select } from '../../../components/ui/Select'
import { Textarea } from '../../../components/ui/Textarea'
import { CourierModal } from '../../couriers/components/CourierModal'
import { useActiveCouriers } from '../../couriers/hooks/useCouriers'
import { getApiErrorMessage } from '../../../utils/api-error'
import { useUpdateBookingStatus } from '../hooks/useBookings'
import { bookingStatusSchema, type BookingStatusInput } from '../types/booking.schema'
import type { Booking } from '../types/booking.dto'
import { cn } from '../../../utils/cn'

interface BookingStatusModalProps {
  booking: Booking | null
  onClose: () => void
}

const OPTIONS = [
  {
    value: 'CONFIRMED' as const,
    title: 'Konfirmasi Booking',
    description: 'Booking diterima dan akan diproses.',
  },
  {
    value: 'REJECTED' as const,
    title: 'Tolak Booking',
    description: 'Booking ditolak; alasan wajib diisi.',
  },
]

/** FR-25: modal konfirmasi / penolakan booking (admin). */
export function BookingStatusModal({ booking, onClose }: BookingStatusModalProps) {
  const toast = useToast()
  const updateStatus = useUpdateBookingStatus()
  const { data: activeCouriers = [] } = useActiveCouriers()

  const [createCourierOpen, setCreateCourierOpen] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookingStatusInput>({
    resolver: zodResolver(bookingStatusSchema),
    defaultValues: {
      status: 'CONFIRMED',
      rejectionReason: '',
      pickupCourierId: '',
      pickupCourierName: '',
      pickupCourierPhone: '',
    },
  })

  const status = useWatch({ control, name: 'status', defaultValue: 'CONFIRMED' })
  const selectedCourierId = useWatch({ control, name: 'pickupCourierId', defaultValue: '' })

  useEffect(() => {
    if (booking) {
      const initialCourierId = booking.pickupCourierId ?? ''
      reset({
        status: booking.status === 'REJECTED' ? 'REJECTED' : 'CONFIRMED',
        rejectionReason: booking.rejectionReason ?? '',
        pickupCourierId: initialCourierId,
        pickupCourierName: booking.pickupCourierName ?? '',
        pickupCourierPhone: booking.pickupCourierPhone ?? '',
      })
    }
  }, [booking, reset])

  const handleCourierSelect = (courierId: string) => {
    setValue('pickupCourierId', courierId || undefined)
    if (!courierId) {
      return
    }
    const found = activeCouriers.find((c) => c.id === courierId)
    if (found) {
      setValue('pickupCourierName', found.name)
      setValue('pickupCourierPhone', found.phone)
    }
  }

  const onSubmit = async (values: BookingStatusInput) => {
    if (!booking) {
      return
    }

    try {
      await updateStatus.mutateAsync({
        id: booking.id,
        payload: {
          status: values.status,
          rejectionReason: values.status === 'REJECTED' ? values.rejectionReason : undefined,
          pickupCourierId:
            values.status === 'CONFIRMED' ? values.pickupCourierId || undefined : undefined,
          pickupCourierName:
            values.status === 'CONFIRMED' ? values.pickupCourierName || undefined : undefined,
          pickupCourierPhone:
            values.status === 'CONFIRMED' ? values.pickupCourierPhone || undefined : undefined,
        },
      })

      toast.show({
        variant: 'success',
        message:
          values.status === 'CONFIRMED'
            ? `Booking ${booking.code} dikonfirmasi.`
            : `Booking ${booking.code} ditolak.`,
      })
      onClose()
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal memperbarui status booking.'),
      })
    }
  }

  return (
    <>
      <Modal
        open={Boolean(booking)}
        onClose={onClose}
        title="Tanggapi Booking"
        description={
          booking ? `${booking.code} · ${booking.service?.name ?? 'Layanan'}` : undefined
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-2">
            {OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setValue('status', option.value)}
                aria-pressed={status === option.value}
                className={cn(
                  'flex w-full cursor-pointer items-start gap-3 rounded-xl border p-3 text-left transition-colors',
                  status === option.value
                    ? 'border-brand bg-brand/5'
                    : 'border-line-soft hover:border-brand/40',
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border',
                    status === option.value ? 'border-brand bg-brand' : 'border-line',
                  )}
                >
                  {status === option.value && (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-navy">{option.title}</span>
                  <span className="mt-0.5 block text-xs text-muted">{option.description}</span>
                </span>
              </button>
            ))}
          </div>

          {status === 'CONFIRMED' && booking?.handoverType === 'PICKUP' && (
            <div className="space-y-3.5 rounded-2xl border border-blue-100 bg-blue-50/50 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-navy">
                <Truck className="h-4 w-4 text-brand" />
                <span>Tugaskan Kurir Penjemput (Pakaian Kotor)</span>
              </div>
              <p className="text-xs text-muted">
                Pilih kurir dari master data kurir atau ketik manual. Data kurir akan tampil di akun pelanggan.
              </p>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-semibold text-navy">
                    Pilih dari Master Kurir
                  </label>
                  <button
                    type="button"
                    onClick={() => setCreateCourierOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    Tambah Kurir Baru
                  </button>
                </div>
                <Select
                  options={[
                    { value: '', label: '-- Pilih Kurir Tersimpan --' },
                    ...activeCouriers.map((c) => ({
                      value: c.id,
                      label: `${c.name} — ${c.phone}${c.vehiclePlate ? ` (${c.vehiclePlate})` : ''}`,
                    })),
                  ]}
                  value={selectedCourierId}
                  onChange={(e) => handleCourierSelect(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <Input
                  label="Nama Kurir"
                  placeholder="Contoh: Budi Santoso"
                  error={errors.pickupCourierName?.message}
                  {...register('pickupCourierName')}
                />
                <Input
                  label="No. WhatsApp / HP"
                  placeholder="Contoh: 081234567890"
                  leftIcon={<Phone className="h-4 w-4" />}
                  error={errors.pickupCourierPhone?.message}
                  {...register('pickupCourierPhone')}
                />
              </div>
            </div>
          )}

          {status === 'REJECTED' && (
            <Textarea
              label="Alasan Penolakan"
              rows={3}
              placeholder="Contoh: jadwal penuh pada tanggal tersebut"
              error={errors.rejectionReason?.message}
              {...register('rejectionReason')}
            />
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button
              type="submit"
              variant={status === 'REJECTED' ? 'danger' : 'primary'}
              isLoading={isSubmitting}
            >
              {status === 'REJECTED'
                ? 'Tolak Booking'
                : booking?.status === 'CONFIRMED'
                ? 'Simpan Perubahan'
                : 'Konfirmasi Booking'}
            </Button>
          </div>
        </form>
      </Modal>

      <CourierModal
        open={createCourierOpen}
        courier={null}
        onClose={() => setCreateCourierOpen(false)}
        onSuccess={(newCourier) => {
          handleCourierSelect(newCourier.id)
          setCreateCourierOpen(false)
        }}
      />
    </>
  )
}
