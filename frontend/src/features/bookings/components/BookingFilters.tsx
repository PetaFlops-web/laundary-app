import { DropdownSelect } from '../../../components/ui/DropdownSelect'
import type { BookingStatus, QueryBookingsParams } from '../types/booking.dto'
import { BOOKING_STATUS_OPTIONS } from '../types/booking.schema'

interface BookingFiltersProps {
  value: QueryBookingsParams
  onChange: (next: QueryBookingsParams) => void
}

const filterControlClass =
  'h-11 w-full rounded-2xl border border-ed-sky-soft/80 bg-white px-3.5 font-ed-body text-sm text-ed-ink focus:border-ed-sky-deep focus:outline-none'

export function BookingFilters({ value, onChange }: BookingFiltersProps) {
  const isEmpty = !value.status && !value.dateFrom && !value.dateTo

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div className="w-full space-y-1.5 text-left">
        <label htmlFor="booking-status-filter" className="block font-ed-body text-xs font-semibold text-ed-body">
          Status
        </label>
        <DropdownSelect
          id="booking-status-filter"
          value={value.status ?? ''}
          onChange={(next) =>
            onChange({
              ...value,
              status: (next || undefined) as BookingStatus | undefined,
              page: 1,
            })
          }
          triggerClassName="rounded-2xl border-ed-sky-soft/80 bg-white"
          options={[
            { value: '', label: 'Semua status' },
            ...BOOKING_STATUS_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label })),
          ]}
        />
      </div>

      <div className="w-full space-y-1.5 text-left">
        <label htmlFor="filter-date-from" className="block font-ed-body text-xs font-semibold text-ed-body">
          Dari tanggal
        </label>
        <input
          id="filter-date-from"
          type="date"
          value={value.dateFrom ?? ''}
          onChange={(event) =>
            onChange({ ...value, dateFrom: event.target.value || undefined, page: 1 })
          }
          className={filterControlClass}
        />
      </div>

      <div className="w-full space-y-1.5 text-left">
        <label htmlFor="filter-date-to" className="block font-ed-body text-xs font-semibold text-ed-body">
          Sampai tanggal
        </label>
        <input
          id="filter-date-to"
          type="date"
          value={value.dateTo ?? ''}
          onChange={(event) =>
            onChange({ ...value, dateTo: event.target.value || undefined, page: 1 })
          }
          className={filterControlClass}
        />
      </div>

      <div className="flex items-end">
        <button
          type="button"
          disabled={isEmpty}
          onClick={() => onChange({ page: 1, limit: value.limit })}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full border border-ed-sky bg-white px-4 font-ed-body text-sm font-semibold text-ed-ink transition-colors hover:bg-ed-ice disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset Filter
        </button>
      </div>
    </div>
  )
}
