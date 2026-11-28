import { CheckCircle2, CreditCard, MapPin, MessageCircle, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Skeleton } from '../components/feedback/Skeleton'
import { Reveal } from '../components/ui/Reveal'
import { ServiceCard } from '../features/services/components/ServiceCard'
import { ServiceEstimatorBar } from '../features/services/components/ServiceEstimatorBar'
import { useServices } from '../features/services/hooks/useServices'
import type { ServiceType } from '../features/services/types/service.dto'
import { usePublicSettings } from '../features/settings/hooks/usePublicSettings'
import { cn } from '../utils/cn'
import { waLink } from '../utils/format'

type Filter = 'ALL' | ServiceType | 'ITEM'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'ALL', label: 'Semua Layanan' },
  { value: 'REGULAR', label: 'Reguler' },
  { value: 'EXPRESS', label: 'Ekspres' },
  { value: 'ITEM', label: 'Satuan' },
]

/** Halaman publik Layanan & Harga (/layanan, FigCraft Frame ID 2716). */
export function LayananPage() {
  const { data, isLoading, isError } = useServices()
  const { data: settings } = usePublicSettings()
  const [filter, setFilter] = useState<Filter>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedServiceId, setSelectedServiceId] = useState('')
  const [quantity, setQuantity] = useState(3)

  const allServices = useMemo(() => data ?? [], [data])

  const effectiveEstimatorServiceId = useMemo(() => {
    if (selectedServiceId && allServices.some((s) => s.id === selectedServiceId)) {
      return selectedServiceId
    }
    return allServices[0]?.id ?? ''
  }, [allServices, selectedServiceId])

  const filteredServices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return allServices.filter((service) => {
      const matchesTab =
        filter === 'ALL'
          ? true
          : filter === 'ITEM'
            ? service.unit === 'ITEM'
            : service.type === filter

      if (!matchesTab) return false
      if (!query) return true

      return (
        service.name.toLowerCase().includes(query) ||
        (service.description ?? '').toLowerCase().includes(query)
      )
    })
  }, [allServices, filter, searchQuery])

  const handleCalculateService = (serviceId: string) => {
    setSelectedServiceId(serviceId)
    const bar = document.getElementById('estimator-bar')
    if (bar) {
      bar.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  const areaSubtext = settings?.pickupArea || 'Jangkauan kos & asrama sekitar kampus'

  const trustGuarantees = [
    {
      icon: CheckCircle2,
      title: 'Ditimbang dulu, harga jelas',
      description: 'Total akhir sesuai berat riil cucian',
    },
    {
      icon: CreditCard,
      title: 'Bayar online lewat Midtrans',
      description: 'QRIS, e-wallet, dan transfer bank',
    },
    {
      icon: MapPin,
      title: 'Area antar-jemput Malahayati',
      description: areaSubtext,
    },
  ]

  return (
    <>
      {/* SECTION 1: Editorial Hero + Dynamic Estimator Bar (FigCraft Node 2742 & Mobile 4522) */}
      <section className="bg-ed-bg pb-4 pt-5 md:border-b md:border-ed-sky-soft/35 md:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="sr-only max-w-3xl md:not-sr-only">
            <h1 className="font-ed-heading text-4xl font-bold tracking-[-0.02em] text-ed-ink sm:text-[48px] sm:leading-[56px]">
              Harga{' '}
              <span className="font-ed-serif italic font-bold text-ed-sky-deep">Transparan</span>{' '}
              untuk <br className="hidden sm:inline" />
              Setiap Cucian Anda.
            </h1>
            <p className="mt-4 max-w-2xl font-ed-body text-base leading-[24px] text-ed-body">
              Pilih paket kiloan atau satuan sesuai kebutuhan Anda. Harga dasar jelas sejak awal,
              total akhir ditetapkan admin setelah penimbangan.
            </p>
          </div>

          <div className="md:mt-8">
            <ServiceEstimatorBar
              services={allServices}
              isLoading={isLoading}
              selectedServiceId={effectiveEstimatorServiceId}
              onSelectService={setSelectedServiceId}
              quantity={quantity}
              onChangeQuantity={setQuantity}
            />
          </div>
        </div>
      </section>

      {/* SECTION 2: Dynamic Filterable Service Catalog (FigCraft Node 2783 & Mobile 4522) */}
      <section className="bg-ed-bg pb-10 pt-3 md:bg-white md:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* Filter & Search Toolbar */}
          <div className="flex flex-col gap-3 md:gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex flex-wrap gap-1.5 md:gap-2"
              role="tablist"
              aria-label="Filter kategori layanan"
            >
              {FILTERS.map((item) => {
                const labelText =
                  item.value === 'ALL'
                    ? `Semua (${allServices.length})`
                    : item.label
                return (
                  <button
                    key={item.value}
                    type="button"
                    role="tab"
                    aria-selected={filter === item.value}
                    onClick={() => setFilter(item.value)}
                    className={cn(
                      'shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 font-ed-body text-xs font-semibold transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.96] md:px-5 md:py-2 md:text-sm',
                      filter === item.value
                        ? 'bg-ed-sky-deep text-white shadow-xs'
                        : 'border border-ed-sky-soft bg-white text-ed-body hover:border-ed-sky hover:text-ed-ink md:bg-ed-bg',
                    )}
                  >
                    {labelText}
                  </button>
                )
              })}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ed-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari layanan..."
                  aria-label="Cari layanan laundry"
                  className="h-10 w-full rounded-xl border border-ed-sky-soft bg-ed-bg pl-10 pr-4 font-ed-body text-sm text-ed-ink placeholder:text-ed-muted focus:border-ed-sky-deep focus:bg-white focus:outline-none focus:ring-2 focus:ring-ed-sky-soft/40 sm:w-56"
                />
              </div>

              <p className="font-ed-body text-sm text-ed-body">
                Menampilkan{' '}
                <strong className="font-semibold text-ed-ink">{filteredServices.length}</strong>{' '}
                layanan aktif
              </p>
            </div>
          </div>

          {/* 2-Column Service Cards Grid */}
          <div className="mt-7">
            {isLoading && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {Array.from({ length: 2 }).map((_, index) => (
                  <Skeleton key={index} className="h-52 w-full rounded-3xl" />
                ))}
              </div>
            )}

            {isError && (
              <div className="rounded-3xl border border-red-200 bg-red-50 p-6 font-ed-body text-sm font-medium text-red-700">
                Gagal memuat layanan. Silakan pastikan koneksi internet atau muat ulang halaman.
              </div>
            )}

            {!isLoading && !isError && filteredServices.length === 0 && (
              <div className="rounded-3xl border border-ed-sky-soft/60 bg-ed-bg p-8 text-center font-ed-body text-sm text-ed-body">
                Tidak ada layanan yang sesuai dengan filter atau pencarian Anda saat ini.
              </div>
            )}

            {!isLoading && !isError && filteredServices.length > 0 && (
              <div key={filter} className="animate-ed-fade-in grid grid-cols-1 gap-6 md:grid-cols-2">
                {filteredServices.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    headingLevel={2}
                    onCalculate={handleCalculateService}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 3: Trust Guarantees & WhatsApp Notes (FigCraft Node 2944) */}
      <section className="border-t border-ed-sky-soft/30 bg-ed-bg py-12 sm:py-14">
        <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
          <h2 className="sr-only">Jaminan Layanan Achilla Laundry</h2>

          <Reveal className="grid grid-cols-1 gap-6 rounded-3xl border border-ed-sky-soft/50 bg-white p-6 md:grid-cols-3">
            {trustGuarantees.map((item) => (
              <div key={item.title} className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep">
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-ed-body text-base font-semibold text-ed-ink">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 font-ed-body text-sm text-ed-body">{item.description}</p>
                </div>
              </div>
            ))}
          </Reveal>

          <Reveal
            variant="scale"
            delayMs={80}
            className="flex flex-col gap-5 rounded-3xl border border-ed-sky-soft/50 bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8"
          >
            <div className="max-w-2xl">
              <h2 className="font-ed-heading text-[22px] font-bold leading-7 text-ed-ink">
                Ada catatan khusus untuk cucian Anda?
              </h2>
              <p className="mt-2 font-ed-body text-sm leading-[20px] text-ed-body">
                Tulis di catatan saat booking, atau tanyakan dulu lewat WhatsApp. Admin akan
                menyesuaikan total akhirnya setelah penimbangan.
              </p>
            </div>

            {settings?.whatsappNumber && (
              <a
                href={waLink(
                  settings.whatsappNumber,
                  'Halo Achilla Laundry, saya ingin bertanya tentang catatan khusus cucian saya.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-ed-sky bg-white px-6 font-ed-body text-sm font-semibold text-ed-ink transition-[background-color,transform] duration-200 hover:bg-ed-ice active:scale-[0.98]"
              >
                <MessageCircle className="h-4 w-4 text-ed-sky-deep" aria-hidden="true" />
                <span>Chat WhatsApp</span>
              </a>
            )}
          </Reveal>
        </div>
      </section>
    </>
  )
}
