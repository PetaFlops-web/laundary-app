import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Skeleton } from '../../components/feedback/Skeleton'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { BookingStatusBadge } from '../../features/bookings/components/BookingStatusBadge'
import { BookingStatusModal } from '../../features/bookings/components/BookingStatusModal'
import { useAdminBooking } from '../../features/bookings/hooks/useBookings'
import { FULFILLMENT_LABEL, HANDOVER_LABEL } from '../../features/bookings/types/booking.schema'
import { formatDateTime } from '../../utils/format'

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

/** FR-24 & FR-25: detail booking + tanggapi (admin). */
export function AdminBookingDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: booking, isLoading, isError } = useAdminBooking(id)
  const [modalOpen, setModalOpen] = useState(false)

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    )
  }

  if (isError || !booking) {
    return (
      <div className="mx-auto max-w-3xl">
        <p className="text-sm text-red-600">Booking tidak ditemukan.</p>
        <Link
          to="/admin/bookings"
          className="mt-4 inline-block text-sm font-semibold text-brand-strong hover:underline"
        >
          ← Kembali ke daftar booking
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        to="/admin/bookings"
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
        <DetailRow label="Pelanggan" value={booking.user?.name} />
        <DetailRow label="Telepon" value={booking.user?.phone} />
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
          <Button onClick={() => setModalOpen(true)}>Tanggapi Booking</Button>
        </div>
      )}

      <BookingStatusModal
        booking={modalOpen ? booking : null}
        onClose={() => setModalOpen(false)}
      />
    </div>
  )
}
