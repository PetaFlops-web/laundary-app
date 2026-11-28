import { useCallback, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Skeleton } from '../../components/feedback/Skeleton'
import { Button } from '../../components/ui/Button'
import { Pagination } from '../../components/ui/Pagination'
import { BookingCard } from '../../features/bookings/components/BookingCard'
import { BookingFilters } from '../../features/bookings/components/BookingFilters'
import { BookingStatusModal } from '../../features/bookings/components/BookingStatusModal'
import { useAdminBookings } from '../../features/bookings/hooks/useBookings'
import type {
  Booking,
  BookingStatus,
  QueryBookingsParams,
} from '../../features/bookings/types/booking.dto'
import { readUrlFilters, writeUrlFilters } from '../../utils/filters-url'

const PAGE_SIZE = 9
// SEMUA kunci filter wajib didaftarkan (nilai `undefined` tetap terhitung sebagai kunci).
const BOOKING_FILTER_DEFAULTS: QueryBookingsParams = {
  status: undefined,
  dateFrom: undefined,
  dateTo: undefined,
  page: 1,
  limit: PAGE_SIZE,
}
const BOOKING_STATUS_VALUES: BookingStatus[] = ['PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED']

/** FR-24 & FR-25: manajemen booking (admin). */
export function AdminBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [selected, setSelected] = useState<Booking | null>(null)

  // FR-24: filter dari URL supaya tautan dasbor (`?status=PENDING`) langsung menyaring.
  const params = useMemo<QueryBookingsParams>(() => {
    const raw = readUrlFilters(searchParams, BOOKING_FILTER_DEFAULTS)
    const status = raw.status

    return {
      ...raw,
      status: status && BOOKING_STATUS_VALUES.includes(status) ? status : undefined,
    }
  }, [searchParams])

  const setParams = useCallback(
    (next: QueryBookingsParams) => {
      setSearchParams(writeUrlFilters(next, BOOKING_FILTER_DEFAULTS), { replace: true })
    },
    [setSearchParams],
  )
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
              ) : booking.status === 'CONFIRMED' ? (
                <Link to={`/admin/bookings/${booking.id}`}>
                  <Button size="sm" variant="outline">
                    Proses Pesanan →
                  </Button>
                </Link>
              ) : undefined
            }
          />
        ))}
      </div>

      <Pagination
        page={data?.meta.page ?? 1}
        totalPages={data?.meta.totalPages ?? 1}
        total={data?.meta.total ?? 0}
        onChange={(page) => setParams({ ...params, page })}
      />

      <BookingStatusModal booking={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
