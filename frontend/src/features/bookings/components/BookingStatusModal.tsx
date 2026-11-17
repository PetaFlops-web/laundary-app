import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useToast } from '../../../components/feedback/toast-context'
import { Button } from '../../../components/ui/Button'
import { Modal } from '../../../components/ui/Modal'
import { Textarea } from '../../../components/ui/Textarea'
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

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookingStatusInput>({
    resolver: zodResolver(bookingStatusSchema),
    defaultValues: { status: 'CONFIRMED', rejectionReason: '' },
  })

  const status = useWatch({ control, name: 'status', defaultValue: 'CONFIRMED' })

  useEffect(() => {
    if (booking) {
      reset({ status: 'CONFIRMED', rejectionReason: '' })
    }
  }, [booking, reset])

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
    <Modal
      open={Boolean(booking)}
      onClose={onClose}
      title="Tanggapi Booking"
      description={booking ? `${booking.code} · ${booking.service?.name ?? 'Layanan'}` : undefined}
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
                {status === option.value && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              </span>
              <span>
                <span className="block text-sm font-semibold text-navy">{option.title}</span>
                <span className="mt-0.5 block text-xs text-muted">{option.description}</span>
              </span>
            </button>
          ))}
        </div>

        {status === 'REJECTED' && (
          <Textarea
            label="Alasan Penolakan"
            rows={3}
            placeholder="Contoh: jadwal penuh pada tanggal tersebut"
            error={errors.rejectionReason?.message}
            {...register('rejectionReason')}
          />
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            variant={status === 'REJECTED' ? 'danger' : 'primary'}
            isLoading={isSubmitting}
          >
            {status === 'REJECTED' ? 'Tolak Booking' : 'Konfirmasi Booking'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
