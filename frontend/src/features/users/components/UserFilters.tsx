import { Button } from '../../../components/ui/Button'
import { Select } from '../../../components/ui/Select'
import type { QueryUsersParams } from '../types/user.dto'

interface UserFiltersProps {
  value: QueryUsersParams
  onChange: (next: QueryUsersParams) => void
}

const ROLE_OPTIONS = [
  { value: 'CUSTOMER', label: 'Pelanggan' },
  { value: 'ADMIN', label: 'Admin' },
]

const STATUS_OPTIONS = [
  { value: 'true', label: 'Aktif' },
  { value: 'false', label: 'Nonaktif' },
]

/** FR-08: filter daftar pengguna. */
export function UserFilters({ value, onChange }: UserFiltersProps) {
  const isEmpty = !value.search && !value.role && value.isActive === undefined

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div className="w-full space-y-1.5 text-left">
        <label htmlFor="user-search" className="block text-sm font-semibold text-navy">
          Cari nama / email / telepon
        </label>
        <input
          id="user-search"
          type="search"
          value={value.search ?? ''}
          onChange={(event) =>
            onChange({ ...value, search: event.target.value || undefined, page: 1 })
          }
          className="flex h-12 w-full rounded-xl border border-line bg-surface px-4 text-sm text-navy focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
        />
      </div>

      <Select
        label="Peran"
        placeholder="Semua peran"
        value={value.role ?? ''}
        options={ROLE_OPTIONS}
        onChange={(event) =>
          onChange({
            ...value,
            role: (event.target.value || undefined) as QueryUsersParams['role'],
            page: 1,
          })
        }
      />

      <Select
        label="Status"
        placeholder="Semua status"
        value={value.isActive === undefined ? '' : String(value.isActive)}
        options={STATUS_OPTIONS}
        onChange={(event) =>
          onChange({
            ...value,
            isActive: event.target.value === '' ? undefined : event.target.value === 'true',
            page: 1,
          })
        }
      />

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
