import { ArrowRight, Shirt, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../../utils/cn'
import { formatDuration, formatIDR, formatUnit } from '../../../utils/format'
import type { Service } from '../types/service.dto'

interface ServiceCardProps {
  service: Service
  /** Callback saat tombol "Hitung" diklik untuk mengisi kalkulator estimasi di atas. */
  onCalculate?: (serviceId: string) => void
  /**
   * Tingkat heading kartu. `2` dipakai saat kartu menjadi isi utama halaman katalog,
   * `3` saat berada di dalam section berjudul.
   */
  headingLevel?: 2 | 3
}

export function ServiceCard({ service, onCalculate, headingLevel = 2 }: ServiceCardProps) {
  const isExpress = service.type === 'EXPRESS'
  const Heading = `h${headingLevel}` as 'h2' | 'h3'

  const badgeLabel =
    service.unit === 'ITEM' ? 'Satuan' : isExpress ? 'Lebih cepat' : 'Reguler'

  const footerNote =
    service.unit === 'ITEM'
      ? 'Perawatan khusus per item'
      : isExpress
        ? 'Prioritas antrean & antar-jemput'
        : 'Cocok untuk cucian harian'

  return (
    <article className="flex flex-col justify-between rounded-3xl border border-ed-sky-soft/75 bg-white p-4 transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-ed-sky hover:shadow-md md:border-ed-sky-soft/50 md:bg-ed-bg md:p-6">
      <div>
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl md:h-12 md:w-12',
                isExpress ? 'bg-ed-rose-bg text-ed-rose-ink' : 'bg-ed-ice text-ed-sky-deep',
              )}
            >
              {isExpress ? (
                <Zap className="h-4 w-4 md:h-5 md:w-5" aria-hidden="true" />
              ) : (
                <Shirt className="h-4 w-4 md:h-5 md:w-5" aria-hidden="true" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <Heading className="font-ed-heading text-[15px] font-bold text-ed-ink sm:text-[18px]">
                  {service.name}
                </Heading>
                <span
                  className={cn(
                    'inline-flex items-center rounded-full px-2 py-0.5 font-ed-body text-[11px] font-semibold',
                    isExpress
                      ? 'bg-ed-rose-bg text-ed-rose-ink'
                      : 'bg-ed-ice text-ed-sky-deep',
                  )}
                >
                  {badgeLabel}
                </span>
              </div>

              <p className="mt-0.5 font-ed-body text-xs text-ed-body">
                Selesai{' '}
                <strong className="font-semibold text-ed-ink">
                  {formatDuration(service.estimatedHours)}
                </strong>
              </p>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <p className="font-ed-mono text-base font-bold tracking-tight text-ed-ink sm:font-ed-heading sm:text-[22px]">
              {formatIDR(service.price)}
            </p>
            <p className="font-ed-body text-[11px] text-ed-muted md:text-xs md:text-ed-body">
              {formatUnit(service.unit)}
            </p>
          </div>
        </div>

        {service.description && (
          <p className="mt-3 font-ed-body text-xs leading-relaxed text-ed-body md:mt-4 md:text-sm md:leading-[20px]">
            {service.description}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-ed-sky-soft/40 pt-3.5 md:mt-5 md:pt-4">
        <p className="min-w-0 truncate font-ed-body text-[11px] font-semibold text-ed-muted md:text-xs md:text-ed-body">
          {footerNote}
        </p>

        <div className="flex shrink-0 items-center gap-2">
          {onCalculate && (
            <button
              type="button"
              onClick={() => onCalculate(service.id)}
              className="inline-flex h-8 cursor-pointer items-center justify-center rounded-full border border-ed-sky bg-white px-3.5 font-ed-body text-xs font-semibold text-ed-ink transition-[background-color,transform] duration-200 hover:bg-ed-ice active:scale-[0.98] md:h-9 md:px-4 md:text-sm"
            >
              Hitung
            </button>
          )}
          <Link
            to={`/booking?serviceId=${service.id}`}
            className="group inline-flex h-8 items-center justify-center gap-1 rounded-full bg-ed-coral px-3.5 font-ed-body text-xs font-semibold text-ed-coral-ink transition-[background-color,transform] duration-200 hover:bg-ed-coral-hover active:scale-[0.98] md:h-9 md:gap-1.5 md:px-4 md:text-sm"
          >
            <span>Pesan</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  )
}
