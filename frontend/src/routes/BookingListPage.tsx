import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Skeleton } from '../components/feedback/Skeleton'
import { Button } from '../components/ui/Button'
import { Pagination } from '../components/ui/Pagination'
import { BookingCard } from '../features/bookings/components/BookingCard'
import { BookingFilters } from '../features/bookings/components/BookingFilters'
import { useMyBookings } from '../features/bookings/hooks/useBookings'
import type { QueryBookingsParams } from '../features/bookings/types/booking.dto'

const PAGE_SIZE = 9

/** FR-22: riwayat booking pelanggan. */
export function BookingListPage() {
  const [params, setParams] = useState<QueryBookingsParams>({ page: 1, limit: PAGE_SIZE })
  const { data, isLoading, isError } = useMyBookings(params)
  const bookings = data?.data ?? []
  const isEmpty = !isLoading && !isError && bookings.length === 0

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy">Booking Saya</h1>
          <p className="mt-1 text-sm text-muted">
            Riwayat dan status booking pengambilan cucian.
          </p>
        </div>
        <Link to="/booking/baru">
          <Button>Buat Booking</Button>
        </Link>
      </div>

      <div className="mt-6">
        <BookingFilters value={params} onChange={setParams} />
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading &&
          Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-64 rounded-3xl" />
          ))}

        {isError && (
          <p className="text-sm text-red-600">
            Gagal memuat booking. Silakan muat ulang halaman.
          </p>
        )}

        {isEmpty && (
          <p className="text-sm text-muted">
            Belum ada booking. Klik &ldquo;Buat Booking&rdquo; untuk memulai.
          </p>
        )}

        {bookings.map((booking) => (
          <BookingCard key={booking.id} booking={booking} to={`/booking/${booking.id}`} />
        ))}
      </div>

      <Pagination
        page={data?.meta.page ?? 1}
        totalPages={data?.meta.totalPages ?? 1}
        total={data?.meta.total ?? 0}
        onChange={(page) => setParams((prev) => ({ ...prev, page }))}
      />
    </div>
  )
}
