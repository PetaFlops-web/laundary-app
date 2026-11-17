import { useState } from 'react'
import { Skeleton } from '../../components/feedback/Skeleton'
import { Button } from '../../components/ui/Button'
import { Pagination } from '../../components/ui/Pagination'
import { BookingCard } from '../../features/bookings/components/BookingCard'
import { BookingFilters } from '../../features/bookings/components/BookingFilters'
import { BookingStatusModal } from '../../features/bookings/components/BookingStatusModal'
import { useAdminBookings } from '../../features/bookings/hooks/useBookings'
import type { Booking, QueryBookingsParams } from '../../features/bookings/types/booking.dto'

const PAGE_SIZE = 9

/** FR-24 & FR-25: manajemen booking (admin). */
export function AdminBookingsPage() {
  const [params, setParams] = useState<QueryBookingsParams>({ page: 1, limit: PAGE_SIZE })
  const [selected, setSelected] = useState<Booking | null>(null)
  const { data, isLoading, isError } = useAdminBookings(params)
  const bookings = data?.data ?? []
  const isEmpty = !isLoading && !isError && bookings.length === 0

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy">Manajemen Booking</h1>
        <p className="mt-1 text-sm text-muted">
          Konfirmasi atau tolak booking yang masuk dari pelanggan.
        </p>
      </div>

      <BookingFilters value={params} onChange={setParams} />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {isLoading &&
          Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-64 rounded-3xl" />
          ))}

        {isError && (
          <p className="text-sm text-red-600">Gagal memuat booking. Silakan muat ulang halaman.</p>
        )}

        {isEmpty && <p className="text-sm text-muted">Tidak ada booking untuk filter ini.</p>}

        {bookings.map((booking) => (
          <BookingCard
            key={booking.id}
            booking={booking}
            showCustomer
            to={`/admin/bookings/${booking.id}`}
            action={
              booking.status === 'PENDING' ? (
                <Button size="sm" onClick={() => setSelected(booking)}>
                  Tanggapi
                </Button>
              ) : undefined
            }
          />
        ))}
      </div>

      <Pagination
        page={data?.meta.page ?? 1}
        totalPages={data?.meta.totalPages ?? 1}
        total={data?.meta.total ?? 0}
        onChange={(page) => setParams((prev) => ({ ...prev, page }))}
      />

      <BookingStatusModal booking={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
