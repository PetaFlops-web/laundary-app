import { ArrowLeft, MessageSquare, Truck } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Skeleton } from '../components/feedback/Skeleton'
import { useToast } from '../components/feedback/toast-context'
import { Button } from '../components/ui/Button'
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
    <div className="flex flex-col gap-0.5 border-b border-ed-sky-soft/40 py-3 last:border-0 sm:flex-row sm:justify-between sm:gap-6">
      <span className="font-ed-body text-sm text-ed-muted">{label}</span>
      <span className="font-ed-body text-sm font-semibold text-ed-ink sm:text-right">
        {value || '—'}
      </span>
    </div>
  )
}

/** FR-22 & FR-23: detail booking pelanggan + pembatalan (diselaraskan palet 60-30-10). */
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
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-8 w-1/3 rounded-xl" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    )
  }

  if (isError || !booking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-ed-sky-soft/75 bg-white p-8 text-center">
          <p className="font-ed-body text-sm font-medium text-red-600">Booking tidak ditemukan.</p>
          <Link
            to="/profil?tab=bookings"
            className="mt-4 inline-flex h-10 items-center justify-center rounded-full border border-ed-sky bg-white px-5 font-ed-body text-sm font-semibold text-ed-sky-deep hover:bg-ed-ice"
          >
            ← Kembali ke riwayat booking
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-6 sm:px-6 md:py-10 lg:px-8">
      <Link
        to="/profil?tab=bookings"
        className="hidden items-center gap-1.5 font-ed-body text-sm font-semibold text-ed-sky-deep transition-colors hover:text-ed-ink md:inline-flex"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali ke Riwayat Booking</span>
      </Link>

      <header className="animate-ed-fade-up flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-ed-sky-soft/75 bg-white p-5 sm:p-6">
        <div>
          <p className="font-ed-mono text-xs font-semibold text-ed-muted">{booking.code}</p>
          <h1 className="mt-0.5 font-ed-heading text-2xl font-bold tracking-tight text-ed-ink">
            {booking.service?.name ?? 'Booking'}
          </h1>
        </div>
        <BookingStatusBadge status={booking.status} />
      </header>

      {booking.status === 'REJECTED' && booking.rejectionReason && (
        <div className="rounded-3xl border border-ed-rose-ink/20 bg-ed-rose-bg px-5 py-4 font-ed-body text-sm text-ed-rose-ink">
          Alasan penolakan: {booking.rejectionReason}
        </div>
      )}

      {booking.status === 'CONFIRMED' && (
        <div className="space-y-4">
          {booking.handoverType === 'PICKUP' &&
            (booking.pickupCourierName ? (
              <div className="rounded-3xl border border-[#16C79E]/40 bg-[#E6F8F3] p-5">
                <div className="flex items-center gap-2">
                  <Truck className="h-5 w-5 text-[#087A5C]" aria-hidden="true" />
                  <p className="font-ed-heading text-sm font-bold text-[#10302A]">
                    Kurir Penjemput Ditugaskan
                  </p>
                </div>
                <p className="mt-1.5 font-ed-body text-xs leading-relaxed text-[#10302A]/85 sm:text-sm">
                  Kurir <strong>{booking.pickupCourierName}</strong> akan menjemput cucian kotor ke
                  alamat Anda. Kurir akan menghubungi Anda saat menuju lokasi.
                </p>
                {booking.pickupCourierPhone && (
                  <div className="mt-3">
                    <a
                      href={`https://wa.me/${booking.pickupCourierPhone.replace(/^0/, '62').replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#16C79E] px-4 font-ed-body text-xs font-semibold text-[#10302A] transition-colors hover:bg-[#14b690]"
                    >
                      <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hubungi Kurir via WhatsApp ({booking.pickupCourierPhone})</span>
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-3xl border border-ed-sky-soft bg-ed-ice p-5">
                <div className="flex items-center gap-2">
                  <Truck className="h-5 w-5 text-ed-sky-deep" aria-hidden="true" />
                  <p className="font-ed-heading text-sm font-bold text-ed-ink">
                    Penjemputan Sedang Dijadwalkan
                  </p>
                </div>
                <p className="mt-1.5 font-ed-body text-xs leading-relaxed text-ed-body sm:text-sm">
                  Booking Anda telah dikonfirmasi. Tim operasional kami sedang menugaskan kurir untuk
                  menjemput cucian Anda ke alamat penjemputan.
                </p>
              </div>
            ))}

          <div className="rounded-3xl border border-ed-sky-soft/75 bg-white p-5">
            <p className="font-ed-heading text-sm font-bold text-ed-ink">
              Alur Penimbangan &amp; Pembayaran
            </p>
            <p className="mt-1.5 font-ed-body text-xs leading-relaxed text-ed-body sm:text-sm">
              Cucian Anda sedang dijadwalkan untuk penjemputan/penerimaan. Sesuai ketentuan cuci
              kiloan, harga final dihitung resmi setelah cucian ditimbang di outlet. Setelah
              ditimbang dan harga diterbitkan oleh admin, tagihan pembayaran akan langsung muncul di
              halaman <strong>Pesanan &amp; Transaksi</strong>.
            </p>
            <div className="mt-4">
              <Link
                to="/profil?tab=orders"
                className="inline-flex h-9 items-center justify-center rounded-full border border-ed-sky bg-white px-4 font-ed-body text-xs font-semibold text-ed-sky-deep transition-colors hover:bg-ed-ice sm:text-sm"
              >
                Cek Pesanan &amp; Transaksi →
              </Link>
            </div>
          </div>
        </div>
      )}

      <section
        style={{ animationDelay: '90ms' }}
        className="animate-ed-fade-up rounded-3xl border border-ed-sky-soft/75 bg-white px-5 py-2 sm:px-6"
      >
        <DetailRow label="Dibuat" value={formatDateTime(booking.createdAt)} />
        <DetailRow label="Estimasi berat/jumlah" value={booking.estimatedQuantity} />
        <DetailRow label="Penyerahan cucian" value={HANDOVER_LABEL[booking.handoverType]} />
        <DetailRow label="Penerimaan cucian" value={FULFILLMENT_LABEL[booking.fulfillmentType]} />
        <DetailRow label="Alamat jemput" value={booking.pickupAddress} />
        {booking.handoverType === 'PICKUP' && (
          <DetailRow
            label="Kurir penjemput"
            value={
              booking.pickupCourierName
                ? `${booking.pickupCourierName} ${booking.pickupCourierPhone ? `(${booking.pickupCourierPhone})` : ''}`
                : booking.status === 'CONFIRMED'
                  ? 'Sedang dijadwalkan'
                  : 'Belum ditugaskan'
            }
          />
        )}
        <DetailRow label="Alamat antar" value={booking.deliveryAddress} />
        <DetailRow label="Catatan" value={booking.notes} />
      </section>

      {booking.status === 'PENDING' && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-red-200 bg-white px-5 font-ed-body text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
          >
            Batalkan Booking
          </button>
        </div>
      )}

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Batalkan booking?"
        description="Booking yang dibatalkan tidak dapat dikembalikan."
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmOpen(false)} className="rounded-full">
              Tidak
            </Button>
            <Button
              variant="danger"
              isLoading={cancelBooking.isPending}
              onClick={handleCancel}
              className="rounded-full"
            >
              Ya, Batalkan
            </Button>
          </>
        }
      />
    </div>
  )
}
