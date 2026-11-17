import { Button } from '../../../components/ui/Button'
import { Select } from '../../../components/ui/Select'
import type { BookingStatus, QueryBookingsParams } from '../types/booking.dto'
import { BOOKING_STATUS_OPTIONS } from '../types/booking.schema'

interface BookingFiltersProps {
  value: QueryBookingsParams
  onChange: (next: QueryBookingsParams) => void
}

export function BookingFilters({ value, onChange }: BookingFiltersProps) {
  const isEmpty = !value.status && !value.dateFrom && !value.dateTo

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Select
        label="Status"
        placeholder="Semua status"
        value={value.status ?? ''}
        options={BOOKING_STATUS_OPTIONS}
        onChange={(event) =>
          onChange({
            ...value,
            status: (event.target.value || undefined) as BookingStatus | undefined,
            page: 1,
          })
        }
      />

      <div className="w-full space-y-1.5 text-left">
        <label htmlFor="filter-date-from" className="block text-sm font-semibold text-navy">
          Dari tanggal
        </label>
        <input
          id="filter-date-from"
          type="date"
          value={value.dateFrom ?? ''}
          onChange={(event) =>
            onChange({ ...value, dateFrom: event.target.value || undefined, page: 1 })
          }
          className="flex h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-navy focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
        />
      </div>

      <div className="w-full space-y-1.5 text-left">
        <label htmlFor="filter-date-to" className="block text-sm font-semibold text-navy">
          Sampai tanggal
        </label>
        <input
          id="filter-date-to"
          type="date"
          value={value.dateTo ?? ''}
          onChange={(event) =>
            onChange({ ...value, dateTo: event.target.value || undefined, page: 1 })
          }
          className="flex h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-navy focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
        />
      </div>

      <div className="flex items-end">
        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={isEmpty}
          onClick={() => onChange({ page: 1, limit: value.limit })}
        >
          Reset Filter
        </Button>
      </div>
    </div>
  )
}
