import { useMemo, useState } from 'react'
import { Skeleton } from '../components/feedback/Skeleton'
import { ServiceCard } from '../features/services/components/ServiceCard'
import { useServices } from '../features/services/hooks/useServices'
import type { ServiceType } from '../features/services/types/service.dto'
import { cn } from '../utils/cn'

type Filter = 'ALL' | ServiceType

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'ALL', label: 'Semua' },
  { value: 'REGULAR', label: 'Reguler' },
  { value: 'EXPRESS', label: 'Ekspres' },
]

export function LayananPage() {
  const { data, isLoading, isError } = useServices()
  const [filter, setFilter] = useState<Filter>('ALL')

  const services = useMemo(() => {
    const all = data ?? []

    return filter === 'ALL' ? all : all.filter((service) => service.type === filter)
  }, [data, filter])

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-navy">Layanan &amp; Harga</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        Harga dasar per satuan. Total akhir ditetapkan admin setelah penimbangan dan dapat
        disesuaikan dengan catatan.
      </p>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter tipe layanan">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={filter === item.value}
            onClick={() => setFilter(item.value)}
            className={cn(
              'rounded-full border px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer',
              filter === item.value
                ? 'border-brand bg-brand text-white'
                : 'border-line-soft bg-surface text-ink hover:border-brand/40',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading &&
          Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-56 rounded-3xl" />
          ))}

        {isError && (
          <p className="text-sm text-red-600">
            Gagal memuat layanan. Silakan muat ulang halaman.
          </p>
        )}

        {!isLoading && !isError && services.length === 0 && (
          <p className="text-sm text-muted">Tidak ada layanan untuk filter ini.</p>
        )}

        {services.map((service) => (
          <ServiceCard key={service.id} service={service} headingLevel={2} />
        ))}
      </div>
    </div>
  )
}
