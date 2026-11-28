import { ArrowLeft, CheckCircle2, Edit3, MessageSquare, PackagePlus, Truck } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Skeleton } from '../../components/feedback/Skeleton'
import { useToast } from '../../components/feedback/toast-context'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { BookingStatusBadge } from '../../features/bookings/components/BookingStatusBadge'
import { BookingStatusModal } from '../../features/bookings/components/BookingStatusModal'
import { useAdminBooking } from '../../features/bookings/hooks/useBookings'
import { FULFILLMENT_LABEL, HANDOVER_LABEL } from '../../features/bookings/types/booking.schema'
import { useAdminOrders, useCreateOrder } from '../../features/orders/hooks/useOrders'
import { getApiErrorMessage } from '../../utils/api-error'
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

/** FR-24, FR-25, FR-30: detail booking + tanggapi + proses pesanan (admin). */
export function AdminBookingDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const toast = useToast()
  const { data: booking, isLoading, isError } = useAdminBooking(id)
  const createOrder = useCreateOrder()
  const [modalOpen, setModalOpen] = useState(false)

  // Cek apakah booking ini sudah memiliki pesanan aktif
  const { data: relatedOrders } = useAdminOrders({
    search: booking?.code,
    limit: 5,
  })
  const existingOrder = relatedOrders?.data.find((order) => order.bookingId === booking?.id)

  const handleProcessOrder = async () => {
    if (!booking) return

    try {
      const newOrder = await createOrder.mutateAsync({
        bookingId: booking.id,
      })
      toast.show({
        variant: 'success',
        message: `Pesanan ${newOrder.code} berhasil dibuat! Silakan catat berat dan tetapkan harga.`,
      })
      navigate(`/admin/orders/${newOrder.id}`)
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal memproses booking menjadi pesanan.'),
      })
    }
  }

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
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        to="/admin/bookings"
        className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-navy"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke daftar booking
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-muted">{booking.code}</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy">
            {booking.service?.name ?? 'Booking'}
          </h1>
        </div>
        <BookingStatusBadge status={booking.status} />
      </div>

      {booking.status === 'REJECTED' && booking.rejectionReason && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          Alasan penolakan: {booking.rejectionReason}
        </p>
      )}

      {/* Alur Aksi Cepat Konfirmasi -> Proses Pesanan */}
      {booking.status === 'CONFIRMED' && (
        <Card className="border-emerald-200 bg-emerald-50/60 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <p className="font-bold text-navy">Booking Telah Dikonfirmasi</p>
              </div>
              <p className="text-xs text-ink">
                {existingOrder
                  ? `Pesanan telah dibuat dengan nomor ${existingOrder.code}. Lanjutkan proses timbangan dan harga.`
                  : 'Cucian siap/sudah dijemput? Klik tombol di samping untuk mencatat pesanan, menimbang, dan menerbitkan harga.'}
              </p>
            </div>

            {existingOrder ? (
              <Link to={`/admin/orders/${existingOrder.id}`}>
                <Button size="sm" variant="primary">
                  Buka Pesanan ({existingOrder.code}) →
                </Button>
              </Link>
            ) : (
              <Button
                size="sm"
                variant="primary"
                isLoading={createOrder.isPending}
                leftIcon={<PackagePlus className="h-4 w-4" />}
                onClick={handleProcessOrder}
              >
                Proses Menjadi Pesanan (Baju Diambil)
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* Kurir Penjemputan Pakaian Kotor */}
      {booking.handoverType === 'PICKUP' && booking.status === 'CONFIRMED' && (
        <Card className="border-blue-200 bg-blue-50/50 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-brand" />
                <p className="font-bold text-navy">Kurir Penjemput Cucian Kotor</p>
              </div>
              <p className="text-xs text-ink">
                {booking.pickupCourierName
                  ? `Ditugaskan kepada: ${booking.pickupCourierName} (${booking.pickupCourierPhone || 'No. HP belum diisi'})`
                  : 'Belum ada kurir yang ditugaskan untuk menjemput cucian pelanggan ini.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                onClick={() => setModalOpen(true)}
              >
                {booking.pickupCourierName ? 'Ubah Kurir' : 'Tugaskan Kurir'}
              </Button>

              {booking.pickupCourierPhone && (
                <a
                  href={`https://wa.me/${booking.pickupCourierPhone.replace(/^0/, '62').replace(/\D/g, '')}?text=${encodeURIComponent(
                    `Halo ${booking.pickupCourierName || 'Kurir'}, ada tugas penjemputan cucian kotor dari Achilla Laundry:\n\n` +
                    `📌 No. Booking: ${booking.code}\n` +
                    `👤 Pelanggan: ${booking.user?.name ?? 'Pelanggan'}\n` +
                    `📞 Kontak: ${booking.user?.phone ?? '—'}\n` +
                    `📍 Alamat Jemput: ${booking.pickupAddress ?? '—'}\n` +
                    `📦 Estimasi: ${booking.estimatedQuantity ? `${booking.estimatedQuantity} ${booking.service?.unit ?? 'kg'}` : '—'}\n` +
                    `📝 Catatan: ${booking.notes ?? '—'}\n\n` +
                    `Mohon segera menuju lokasi penjemputan. Terima kasih!`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Kirim Tugas ke WA Kurir
                </a>
              )}
            </div>
          </div>
        </Card>
      )}

      <Card>
        <DetailRow label="Pelanggan" value={booking.user?.name} />
        <DetailRow label="Telepon" value={booking.user?.phone} />
        <DetailRow label="Dibuat" value={formatDateTime(booking.createdAt)} />
        <DetailRow label="Estimasi berat/jumlah" value={booking.estimatedQuantity} />
        <DetailRow label="Penyerahan cucian" value={HANDOVER_LABEL[booking.handoverType]} />
        <DetailRow label="Penerimaan cucian" value={FULFILLMENT_LABEL[booking.fulfillmentType]} />
        <DetailRow label="Alamat jemput" value={booking.pickupAddress} />
        {booking.handoverType === 'PICKUP' && (
          <DetailRow
            label="Kurir Penjemput"
            value={
              booking.pickupCourierName
                ? `${booking.pickupCourierName} (${booking.pickupCourierPhone || 'Tanpa No. HP'})`
                : 'Belum ditugaskan'
            }
          />
        )}
        <DetailRow label="Alamat antar" value={booking.deliveryAddress} />
        <DetailRow label="Catatan" value={booking.notes} />
      </Card>

      {booking.status === 'PENDING' && (
        <div className="flex justify-end">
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
