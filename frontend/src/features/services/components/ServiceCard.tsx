import { Clock, Shirt } from 'lucide-react'
import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import { formatDuration, formatIDR, formatUnit } from '../../../utils/format'
import type { Service } from '../types/service.dto'

interface ServiceCardProps {
  service: Service
  /**
   * Tingkat heading kartu. `2` dipakai saat kartu menjadi isi utama halaman katalog
   * (halaman hanya punya satu `h1` sebagai judul), `3` saat berada di dalam section berjudul.
   */
  headingLevel?: 2 | 3
}

export function ServiceCard({ service, headingLevel = 3 }: ServiceCardProps) {
  const isExpress = service.type === 'EXPRESS'
  const Heading = `h${headingLevel}` as 'h2' | 'h3'

  return (
    <Card className="flex h-full flex-col gap-4 transition-colors hover:border-brand/40">
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-tint text-brand-strong">
          <Shirt className="h-5 w-5" />
        </span>
        <Badge variant={isExpress ? 'brand' : 'neutral'}>
          {isExpress ? 'Ekspres' : 'Reguler'}
        </Badge>
      </div>

      <div className="flex-1">
        <Heading className="text-lg font-bold text-navy">{service.name}</Heading>
        {service.description && (
          <p className="mt-1 text-sm leading-relaxed text-muted">{service.description}</p>
        )}
      </div>

      <div className="flex items-end justify-between border-t border-line-soft pt-4">
        <div>
          <p className="text-xl font-extrabold text-navy">{formatIDR(service.price)}</p>
          <p className="text-xs text-muted">{formatUnit(service.unit)}</p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
          <Clock className="h-3.5 w-3.5" />
          {formatDuration(service.estimatedHours)}
        </span>
      </div>
    </Card>
  )
}
