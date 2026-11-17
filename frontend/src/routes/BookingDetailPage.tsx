import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Skeleton } from '../components/feedback/Skeleton'
import { useToast } from '../components/feedback/toast-context'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { BookingStatusBadge } from '../features/bookings/components/BookingStatusBadge'
import { useCancelBooking, useMyBooking } from '../features/bookings/hooks/useBookings'
import { FULFILLMENT_LABEL, HANDOVER_LABEL } from '../features/bookings/types/booking.schema'
import { getApiErrorMessage } from '../utils/api-error'
import { formatDateTime } from '../utils/format'

interface DetailRowProps {
  label: string
  value: string | null | undefined
}

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-line-soft py-2.5 last:border-0 sm:flex-row sm:justify-between sm:gap-6">
      <span className="text-sm text-muted">{label}</span>
      <span className="text-sm font-medium text-navy sm:text-right">{value || '—'}</span>
    </div>
  )
}

/** FR-22 & FR-23: detail booking pelanggan + pembatalan. */
export function BookingDetailPage() {
  const { id } = useParams<{ id: string }>()
  const toast = useToast()
  const { data: booking, isLoading, isError } = useMyBooking(id)
  const cancelBooking = useCancelBooking()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const handleCancel = async () => {
    if (!booking) {
      return
    }

    try {
      await cancelBooking.mutateAsync(booking.id)
      toast.show({ variant: 'success', message: 'Booking berhasil dibatalkan.' })
      setConfirmOpen(false)
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal membatalkan booking.'),
      })
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    )
  }

  if (isError || !booking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="text-sm text-red-600">Booking tidak ditemukan.</p>
        <Link to="/booking" className="mt-4 inline-block text-sm font-semibold text-brand-strong hover:underline">
          ← Kembali ke daftar booking
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/booking"
        className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-navy"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-muted">{booking.code}</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy">
            {booking.service?.name ?? 'Booking'}
          </h1>
        </div>
        <BookingStatusBadge status={booking.status} />
      </div>

      {booking.status === 'REJECTED' && booking.rejectionReason && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          Alasan penolakan: {booking.rejectionReason}
        </p>
      )}

      <Card className="mt-5">
        <DetailRow label="Dibuat" value={formatDateTime(booking.createdAt)} />
        <DetailRow label="Estimasi berat/jumlah" value={booking.estimatedQuantity} />
        <DetailRow label="Penyerahan cucian" value={HANDOVER_LABEL[booking.handoverType]} />
        <DetailRow label="Penerimaan cucian" value={FULFILLMENT_LABEL[booking.fulfillmentType]} />
        <DetailRow label="Alamat jemput" value={booking.pickupAddress} />
        <DetailRow label="Alamat antar" value={booking.deliveryAddress} />
        <DetailRow label="Catatan" value={booking.notes} />
      </Card>

      {booking.status === 'PENDING' && (
        <div className="mt-5 flex justify-end">
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            Batalkan Booking
          </Button>
        </div>
      )}

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Batalkan booking?"
        description="Booking yang dibatalkan tidak dapat dikembalikan."
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Tidak
            </Button>
            <Button variant="danger" isLoading={cancelBooking.isPending} onClick={handleCancel}>
              Ya, Batalkan
            </Button>
          </>
        }
      />
    </div>
  )
}
