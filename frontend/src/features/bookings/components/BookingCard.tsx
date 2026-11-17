import { CalendarDays, MapPin, Package } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../../components/ui/Card'
import { formatDateTime } from '../../../utils/format'
import type { Booking } from '../types/booking.dto'
import { FULFILLMENT_LABEL, HANDOVER_LABEL } from '../types/booking.schema'
import { BookingStatusBadge } from './BookingStatusBadge'

interface BookingCardProps {
  booking: Booking
  /** Tampilkan nama pelanggan (untuk daftar admin). */
  showCustomer?: boolean
  to: string
  /** Aksi tambahan (mis. tombol "Tanggapi" di sisi admin). */
  action?: ReactNode
  /**
   * Tingkat heading nama layanan. Default `2` karena kartu ini dipakai sebagai isi
   * utama daftar (halaman hanya punya `h1` sebagai judul) — pakai `3` bila kartu
   * diletakkan di dalam section yang sudah berjudul.
   */
  headingLevel?: 2 | 3
}

export function BookingCard({
  booking,
  showCustomer = false,
  to,
  action,
  headingLevel = 2,
}: BookingCardProps) {
  const Heading = `h${headingLevel}` as 'h2' | 'h3'
  const quantityLabel = booking.estimatedQuantity
    ? `${booking.estimatedQuantity} ${booking.service?.unit === 'KG' ? 'kg' : 'item'}`
    : '—'

  return (
    <Card className="flex h-full flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-muted">{booking.code}</p>
          <Heading className="mt-0.5 font-bold text-navy">
            {booking.service?.name ?? 'Layanan'}
          </Heading>
          {showCustomer && booking.user && (
            <p className="text-sm text-muted">
              {booking.user.name} · {booking.user.phone}
            </p>
          )}
        </div>
        <BookingStatusBadge status={booking.status} />
      </div>

      <ul className="space-y-1.5 text-sm text-ink">
        <li className="flex items-center gap-2">
          <Package className="h-4 w-4 shrink-0 text-muted" />
          Estimasi: {quantityLabel}
        </li>
        <li className="flex items-center gap-2">
          <MapPin className="h-4 w-4 shrink-0 text-muted" />
          {HANDOVER_LABEL[booking.handoverType]} · {FULFILLMENT_LABEL[booking.fulfillmentType]}
        </li>
        <li className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 shrink-0 text-muted" />
          {formatDateTime(booking.createdAt)}
        </li>
      </ul>

      {booking.status === 'REJECTED' && booking.rejectionReason && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
          Alasan: {booking.rejectionReason}
        </p>
      )}

      <div className="mt-auto flex items-center justify-between gap-2 pt-2">
        <Link
          to={to}
          className="text-sm font-semibold text-brand-strong hover:underline"
        >
          Lihat detail →
        </Link>
        {action}
      </div>
    </Card>
  )
}
