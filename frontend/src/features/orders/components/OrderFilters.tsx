import { Button } from '../../../components/ui/Button'
import { Select } from '../../../components/ui/Select'
import type { QueryOrdersParams } from '../types/order.dto'
import { ORDER_STATUS_OPTIONS } from '../types/order.schema'

interface OrderFiltersProps {
  value: QueryOrdersParams
  onChange: (next: QueryOrdersParams) => void
  /** Tampilkan kolom pencarian kode/nama (khusus admin). */
  withSearch?: boolean
}

export function OrderFilters({ value, onChange, withSearch = false }: OrderFiltersProps) {
  const isEmpty = !value.status && !value.dateFrom && !value.dateTo && !value.search

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Select
        label="Status"
        placeholder="Semua status"
        value={value.status ?? ''}
        options={ORDER_STATUS_OPTIONS}
        onChange={(event) =>
          onChange({ ...value, status: event.target.value || undefined, page: 1 })
        }
      />

      <div className="w-full space-y-1.5 text-left">
        <label htmlFor="order-date-from" className="block text-sm font-semibold text-navy">
          Dari tanggal
        </label>
        <input
          id="order-date-from"
          type="date"
          value={value.dateFrom ?? ''}
          onChange={(event) =>
            onChange({ ...value, dateFrom: event.target.value || undefined, page: 1 })
          }
          className="flex h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-navy focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
        />
      </div>

      <div className="w-full space-y-1.5 text-left">
        <label htmlFor="order-date-to" className="block text-sm font-semibold text-navy">
          Sampai tanggal
        </label>
        <input
          id="order-date-to"
          type="date"
          value={value.dateTo ?? ''}
          onChange={(event) =>
            onChange({ ...value, dateTo: event.target.value || undefined, page: 1 })
          }
          className="flex h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-navy focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
        />
      </div>

      {withSearch ? (
        <div className="w-full space-y-1.5 text-left">
          <label htmlFor="order-search" className="block text-sm font-semibold text-navy">
            Cari kode / nama
          </label>
          <input
            id="order-search"
            type="search"
            placeholder="mis. ORD-XXXX"
            value={value.search ?? ''}
            onChange={(event) =>
              onChange({ ...value, search: event.target.value || undefined, page: 1 })
            }
            className="flex h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-navy focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
          />
        </div>
      ) : (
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
      )}

      {withSearch && (
        <div className="flex items-end lg:col-span-4">
          <Button
            type="button"
            variant="outline"
            disabled={isEmpty}
            onClick={() => onChange({ page: 1, limit: value.limit })}
          >
            Reset Filter
          </Button>
        </div>
      )}
    </div>
  )
}
