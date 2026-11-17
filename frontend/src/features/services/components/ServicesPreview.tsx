import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Skeleton } from '../../../components/feedback/Skeleton'
import { Button } from '../../../components/ui/Button'
import { useServices } from '../hooks/useServices'
import { ServiceCard } from './ServiceCard'

const PREVIEW_COUNT = 3

export function ServicesPreview() {
  const { data, isLoading, isError } = useServices()
  const services = (data ?? []).slice(0, PREVIEW_COUNT)

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            Layanan &amp; Harga
          </h2>
          <p className="mt-2 max-w-lg text-sm text-muted">
            Harga dasar per satuan. Total akhir ditetapkan admin setelah penimbangan.
          </p>
        </div>
        <Link to="/layanan">
          <Button variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
            Lihat semua layanan
          </Button>
        </Link>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading &&
          Array.from({ length: PREVIEW_COUNT }).map((_, index) => (
            <Skeleton key={index} className="h-56 rounded-3xl" />
          ))}

        {isError && (
          <p className="text-sm text-red-600">
            Gagal memuat layanan. Silakan muat ulang halaman.
          </p>
        )}

        {!isLoading && !isError && services.length === 0 && (
          <p className="text-sm text-muted">Belum ada layanan aktif saat ini.</p>
        )}

        {services.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
    </section>
  )
}
