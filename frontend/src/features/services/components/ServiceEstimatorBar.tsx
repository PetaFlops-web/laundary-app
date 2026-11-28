import { Minus, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Skeleton } from '../../../components/feedback/Skeleton'
import { DropdownSelect } from '../../../components/ui/DropdownSelect'
import { formatDuration, formatIDR, formatUnit } from '../../../utils/format'
import type { Service } from '../types/service.dto'

interface ServiceEstimatorBarProps {
  services: Service[]
  isLoading: boolean
  selectedServiceId: string
  onSelectService: (serviceId: string) => void
  quantity: number
  onChangeQuantity: (quantity: number) => void
}

/** Kalkulator estimasi biaya layanan dinamis di hero halaman Layanan & Harga (FigCraft Node 2752). */
export function ServiceEstimatorBar({
  services,
  isLoading,
  selectedServiceId,
  onSelectService,
  quantity,
  onChangeQuantity,
}: ServiceEstimatorBarProps) {
  const selectedService =
    services.find((s) => s.id === selectedServiceId) ?? services[0] ?? null

  const unitShort = selectedService?.unit === 'ITEM' ? 'item' : 'kg'
  const unitPrice = selectedService ? Number(selectedService.price) : 0
  const estimatedTotal = Number.isFinite(unitPrice) ? unitPrice * quantity : 0

  return (
    <div
      id="estimator-bar"
      className="animate-ed-scale-in scroll-mt-24 rounded-3xl border border-ed-sky-soft/75 bg-white p-4 shadow-2xs sm:p-6"
    >
      <div className="mb-3 flex items-center justify-between gap-2 md:hidden">
        <h2 className="font-ed-heading text-base font-bold text-ed-ink">Hitung Estimasi</h2>
        {selectedService && (
          <span className="inline-flex items-center rounded-full bg-ed-ice px-2.5 py-0.5 font-ed-mono text-xs font-semibold text-ed-sky-deep">
            {formatDuration(selectedService.estimatedHours)}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center md:gap-5">
        {/* 1. Pilih jenis layanan */}
        <div className="md:col-span-4">
          <label
            htmlFor="estimator-service"
            className="block font-ed-body text-xs font-semibold text-ed-body"
          >
            1. Pilih jenis layanan
          </label>
          {isLoading ? (
            <Skeleton className="mt-1.5 h-11 w-full rounded-xl" />
          ) : (
            <div className="mt-1.5">
              <DropdownSelect
                id="estimator-service"
                value={selectedService?.id ?? ''}
                onChange={onSelectService}
                disabled={services.length === 0}
                placeholder="Belum ada layanan tersedia"
                options={services.map((service) => ({
                  value: service.id,
                  label: `${service.name} (${formatIDR(service.price)}/${formatUnit(service.unit).replace('per ', '')})`,
                  hint: `Estimasi selesai ${formatDuration(service.estimatedHours)}`,
                }))}
              />
            </div>
          )}
        </div>

        {/* 2. Perkiraan jumlah stepper & Output mobile */}
        <div className="flex items-center justify-between gap-3 md:contents">
          <div className="md:col-span-3">
            <span
              id="estimator-qty-label"
              className="hidden font-ed-body text-xs font-semibold text-ed-body md:block"
            >
              2. Perkiraan jumlah
            </span>
            <div
              className="flex h-10 items-center justify-between gap-2 rounded-full border border-ed-sky-soft bg-ed-bg px-1.5 md:mt-1.5 md:h-11 md:rounded-xl md:px-2"
              role="group"
              aria-labelledby="estimator-qty-label"
            >
              <button
                type="button"
                onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
                aria-label="Kurangi jumlah"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep transition-[background-color,transform] duration-150 hover:bg-ed-sky-soft/40 active:scale-[0.94] disabled:cursor-not-allowed disabled:opacity-45 md:h-8 md:w-8"
              >
                <Minus className="h-3.5 w-3.5 md:h-4 md:w-4" aria-hidden="true" />
              </button>

              <span className="px-1 font-ed-mono text-sm font-semibold text-ed-ink md:text-base">
                {quantity} {unitShort}
              </span>

              <button
                type="button"
                onClick={() => onChangeQuantity(Math.min(100, quantity + 1))}
                disabled={quantity >= 100}
                aria-label="Tambah jumlah"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep transition-[background-color,transform] duration-150 hover:bg-ed-sky-soft/40 active:scale-[0.94] disabled:cursor-not-allowed disabled:opacity-45 md:h-8 md:w-8"
              >
                <Plus className="h-3.5 w-3.5 md:h-4 md:w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 3. Live Estimate Output */}
          <div className="text-right md:col-span-3 md:border-l md:border-ed-sky-soft/50 md:pl-5 md:text-left">
            <p className="font-ed-body text-[11px] font-semibold text-ed-muted md:text-xs md:text-ed-body">
              <span className="md:hidden">Estimasi total</span>
              <span className="hidden md:inline">Estimasi biaya</span>
            </p>
            {isLoading ? (
              <Skeleton className="mt-1 h-7 w-28 md:h-8 md:w-32" />
            ) : (
              <p className="mt-0.5 font-ed-mono text-lg font-bold tracking-tight text-ed-sky-deep md:text-2xl">
                {formatIDR(estimatedTotal)}
              </p>
            )}
            <p className="mt-0.5 hidden font-ed-body text-sm text-ed-body md:block">
              {selectedService
                ? `Selesai ${formatDuration(selectedService.estimatedHours)}`
                : 'Pilih layanan untuk menghitung'}
            </p>
          </div>
        </div>

        {/* 4. Primary Coral CTA (Desktop bar, mobile cards have per-card Pesan) */}
        <div className="hidden md:col-span-2 md:flex md:justify-end">
          {selectedService ? (
            <Link
              to={`/booking?serviceId=${selectedService.id}&estimatedQuantity=${quantity}`}
              className="inline-flex h-10 w-full items-center justify-center rounded-full bg-ed-coral px-6 font-ed-body text-sm font-semibold text-ed-coral-ink transition-colors hover:bg-ed-coral-hover md:w-auto md:min-w-[140px]"
            >
              Pesan
            </Link>
          ) : (
            <span className="inline-flex h-10 w-full items-center justify-center rounded-full bg-ed-coral/60 px-6 font-ed-body text-sm font-semibold text-ed-coral-ink/70 md:w-auto md:min-w-[140px]">
              Pesan
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
