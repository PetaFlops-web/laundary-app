import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react'
import { Skeleton } from '../../../components/feedback/Skeleton'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { waLink } from '../../../utils/format'
import { usePublicSettings } from '../hooks/usePublicSettings'
import type { DayKey, OpeningHour } from '../types/settings.dto'

const DAY_ORDER: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

const DAY_LABEL: Record<DayKey, string> = {
  mon: 'Senin',
  tue: 'Selasa',
  wed: 'Rabu',
  thu: 'Kamis',
  fri: 'Jumat',
  sat: 'Sabtu',
  sun: 'Minggu',
}

/** Hari ini dalam bentuk DayKey (Date.getDay: 0 = Minggu). */
function todayKey(): DayKey {
  const jsDay = new Date().getDay()
  const map: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']

  return map[jsDay]
}

interface HoursRowProps {
  hour: OpeningHour | undefined
  label: string
  isToday: boolean
}

function HoursRow({ hour, label, isToday }: HoursRowProps) {
  const closed = !hour || !hour.isOpen

  return (
    <li
      className={
        'flex items-center justify-between rounded-lg px-3 py-2 text-sm ' +
        (isToday ? 'bg-tint font-semibold text-navy' : 'text-ink')
      }
    >
      <span>
        {label}
        {isToday && <span className="ml-2 text-xs font-medium text-brand-strong">Hari ini</span>}
      </span>
      <span className={closed ? 'text-muted' : ''}>
        {closed ? 'Tutup' : `${hour.open}–${hour.close}`}
      </span>
    </li>
  )
}

interface ContactSectionProps {
  /** true → tampilkan ringkasan jam buka penuh (halaman kontak). */
  detailed?: boolean
  /** `1` saat section menjadi judul halaman (`/kontak`), `2` saat menjadi bagian halaman beranda. */
  headingLevel?: 1 | 2
}

export function ContactSection({ detailed = false, headingLevel = 2 }: ContactSectionProps) {
  const Heading = `h${headingLevel}` as 'h1' | 'h2'
  const { data, isLoading, isError } = usePublicSettings()
  const today = todayKey()

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <Heading className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
        Hubungi Kami
      </Heading>
      <p className="mt-2 max-w-lg text-sm text-muted">
        Alamat, jam operasional, dan area antar-jemput layanan.
      </p>

      {isError && (
        <p className="mt-6 text-sm text-red-600">
          Gagal memuat informasi kontak. Silakan muat ulang halaman.
        </p>
      )}

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <Card className="space-y-4">
          {isLoading ? (
            <>
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-11 w-40" />
            </>
          ) : (
            <>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-strong" />
                <div>
                  <p className="font-semibold text-navy">Alamat</p>
                  <p className="text-sm text-muted">
                    {data?.businessAddress ?? 'Belum diatur'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-brand-strong" />
                <div>
                  <p className="font-semibold text-navy">Telepon / WhatsApp</p>
                  <p className="text-sm text-muted">{data?.businessPhone ?? '—'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-strong" />
                <div>
                  <p className="font-semibold text-navy">Area antar-jemput</p>
                  <p className="text-sm text-muted">
                    {data?.pickupEnabled
                      ? data.pickupArea ?? 'Area menyesuaikan lokasi (hubungi kami untuk konfirmasi)'
                      : 'Antar-jemput tidak tersedia'}
                  </p>
                </div>
              </div>

              {data?.whatsappNumber && (
                <a
                  href={waLink(
                    data.whatsappNumber,
                    'Halo Achilla Laundry, saya ingin bertanya.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block"
                >
                  <Button leftIcon={<MessageCircle className="h-4 w-4" />}>Chat WhatsApp</Button>
                </a>
              )}
            </>
          )}
        </Card>

        <Card>
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-brand-strong" />
            <p className="font-semibold text-navy">Jam Operasional</p>
          </div>

          <ul className="mt-3 space-y-0.5">
            {isLoading
              ? Array.from({ length: 7 }).map((_, index) => (
                  <li key={index} className="px-3 py-2">
                    <Skeleton className="h-4 w-full" />
                  </li>
                ))
              : DAY_ORDER.map((day) => (
                  <HoursRow
                    key={day}
                    label={DAY_LABEL[day]}
                    hour={data?.openingHours?.[day]}
                    isToday={detailed && day === today}
                  />
                ))}
          </ul>
        </Card>

        {detailed && data?.mapLink && (
          <Card padding="none" className="overflow-hidden lg:col-span-2">
            <iframe
              title="Lokasi Achilla Laundry"
              src={data.mapLink}
              className="h-80 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </Card>
        )}
      </div>
    </section>
  )
}
