import {
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Map as MapIcon,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  Store,
} from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Skeleton } from '../../../components/feedback/Skeleton'
import { useToast } from '../../../components/feedback/toast-context'
import { Reveal } from '../../../components/ui/Reveal'
import { waLink } from '../../../utils/format'
import { useAuthStore } from '../../auth/hooks/useAuthStore'
import { QuickPickupForm } from '../../bookings/components/QuickPickupForm'
import { usePublicSettings } from '../hooks/usePublicSettings'
import type { DayKey, OpeningHour } from '../types/settings.dto'

const DAY_ORDER: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

/** Format satu entri jam buka menjadi teks ringkas (`07:30 – 21:00` atau `Tutup`). */
function formatHourRange(hour: OpeningHour | undefined, fallback: string): string {
  if (!hour) return fallback
  return hour.isOpen ? `${hour.open} – ${hour.close}` : 'Tutup'
}

interface HomeHoursCard {
  label: string
  value: string
}

/** Bentuk 2 kartu ringkasan jam operasional (sesuai FigCraft Node 2429 & 3143). */
function buildHomeHoursCards(
  openingHours: Partial<Record<DayKey, OpeningHour>> | undefined,
): [HomeHoursCard, HomeHoursCard] {
  if (!openingHours) {
    return [
      { label: 'Senin', value: '07:30 – 21:00' },
      { label: 'Selasa – Minggu', value: 'Konfirmasi WA' },
    ]
  }

  const definedDays = DAY_ORDER.filter((d) => Boolean(openingHours[d]))

  // Bila baru Senin yang diset di database (pola awal backend), tampilkan kartu ringkas sesuai FigCraft
  if (definedDays.length === 1 && definedDays[0] === 'mon') {
    return [
      { label: 'Senin', value: formatHourRange(openingHours.mon, '07:30 – 21:00') },
      { label: 'Selasa – Minggu', value: 'Konfirmasi WA' },
    ]
  }

  const weekdayRange = formatHourRange(openingHours.mon, '07:30 – 21:00')
  const weekendRange = openingHours.sun?.isOpen
    ? formatHourRange(openingHours.sun, 'Tutup')
    : openingHours.sat
      ? `Sabtu ${formatHourRange(openingHours.sat, '07:30 – 21:00')}`
      : 'Konfirmasi WA'

  return [
    { label: 'Senin – Jumat', value: weekdayRange },
    { label: 'Akhir Pekan', value: weekendRange },
  ]
}

/** Parsing area cakupan menjadi chip tag yang rapi. */
function parseAreaTags(pickupArea: string | null | undefined): string[] {
  if (!pickupArea) {
    return ['Universitas Malahayati', 'Kemiling', 'Rajabasa']
  }

  const parts = pickupArea
    .split(',')
    .map((p) => p.trim())
    .filter((p) => p.length > 0 && p.length <= 28)

  return parts.length >= 2 ? parts.slice(0, 4) : ['Universitas Malahayati', 'Kemiling', 'Rajabasa']
}

/** Bentuk URL embed Google Maps tanpa perlu API key dari link/koordinat/nama lokasi. */
function buildGoogleMapsEmbedUrl(
  mapLink: string | null | undefined,
  fallbackQuery: string,
): string {
  if (mapLink) {
    if (mapLink.includes('/maps/embed')) {
      return mapLink
    }

    const coordMatch = mapLink.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)
    if (coordMatch) {
      return `https://maps.google.com/maps?q=${coordMatch[1]},${coordMatch[2]}&t=&z=16&ie=UTF8&iwloc=&output=embed`
    }

    try {
      const parsed = new URL(mapLink)
      const qParam = parsed.searchParams.get('q') || parsed.searchParams.get('query')
      if (qParam) {
        return `https://maps.google.com/maps?q=${encodeURIComponent(qParam)}&t=&z=15&ie=UTF8&iwloc=&output=embed`
      }
    } catch {
      // Abaikan URL tidak valid dan gunakan fallbackQuery
    }
  }

  return `https://maps.google.com/maps?q=${encodeURIComponent(fallbackQuery)}&t=&z=15&ie=UTF8&iwloc=&output=embed`
}

interface ContactSectionProps {
  /** true → tampilkan halaman Kontak lengkap (FigCraft ID 3011); false → mode ringkas Beranda (ID 2400). */
  detailed?: boolean
  /** `1` saat section menjadi judul halaman (`/kontak`), `2` saat menjadi bagian halaman beranda. */
  headingLevel?: 1 | 2
}

export function ContactSection({ detailed = false, headingLevel = 2 }: ContactSectionProps) {
  const Heading = `h${headingLevel}` as 'h1' | 'h2'
  const navigate = useNavigate()
  const toast = useToast()
  const { isAuthenticated, user } = useAuthStore()
  const { data, isLoading, isError } = usePublicSettings()
  const [copied, setCopied] = useState(false)

  const businessName = data?.businessName || 'Achilla Laundry'
  const defaultAddress =
    data?.businessAddress && data.businessAddress !== 'Belum diatur'
      ? data.businessAddress
      : 'Jl. Pramuka No. 60, Depan Universitas Malahayati, Bandar Lampung'
  const defaultPhone = data?.whatsappNumber || data?.businessPhone || '6282375123393'
  const defaultArea = data?.pickupEnabled
    ? data.pickupArea || 'Sekitar Universitas Malahayati & Rajabasa'
    : 'Antar-jemput tidak tersedia saat ini'

  const mapsQuery =
    data?.businessAddress && data.businessAddress !== 'Belum diatur'
      ? `${data.businessName || 'Achilla Laundry'}, ${data.businessAddress}`
      : 'Universitas Malahayati Bandar Lampung'

  const mapsHref =
    data?.mapLink ||
    `https://maps.google.com/?q=${encodeURIComponent(mapsQuery)}`

  const mapsEmbedSrc = buildGoogleMapsEmbedUrl(data?.mapLink, mapsQuery)

  const [leftHour, rightHour] = buildHomeHoursCards(data?.openingHours)

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(defaultPhone)
      setCopied(true)
      toast.show({ variant: 'success', message: 'Nomor WhatsApp berhasil disalin.' })
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.show({ variant: 'danger', message: 'Tidak dapat menyalin nomor secara otomatis.' })
    }
  }

  const handleScrollToMap = () => {
    const mapEl = document.getElementById('peta-lokasi')
    if (mapEl) {
      mapEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleDirectChat = () => {
    if (user?.role === 'ADMIN') {
      navigate('/admin/chat')
      return
    }
    if (user) {
      navigate('/chat')
      return
    }
    navigate('/login')
  }

  // Mode ringkas untuk Beranda (FigCraft Node 2400)
  if (!detailed) {
    return (
      <section id="booking-cepat" className="scroll-mt-16 bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-ed-sky-soft bg-ed-bg px-3.5 py-1 font-ed-body text-xs font-semibold text-ed-sky-deep">
              Booking Cepat
            </span>
            <Heading className="mt-2.5 font-ed-heading text-2xl font-bold tracking-[-0.01em] text-ed-ink sm:text-[32px] sm:leading-[40px]">
              Jadwalkan{' '}
              <span className="font-ed-serif italic font-bold text-ed-sky-deep">Penjemputan</span>{' '}
              Cucian Anda
            </Heading>
          </Reveal>

          {isError && (
            <p className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-center font-ed-body text-sm text-red-700">
              Gagal memuat informasi kontak. Silakan muat ulang halaman.
            </p>
          )}

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Kolom Kiri: Info Kontak & Jam Operasional */}
            <Reveal delayMs={60} className="space-y-4 lg:col-span-5">
              <h3 className="font-ed-heading text-[18px] font-bold leading-6 text-ed-ink">
                Info Kontak
              </h3>

              <div className="flex items-center gap-4 rounded-3xl border border-ed-sky-soft/50 bg-ed-bg p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep">
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="font-ed-body text-xs font-semibold text-ed-body">
                    WhatsApp / Telepon
                  </p>
                  {isLoading ? (
                    <Skeleton className="mt-1 h-5 w-36" />
                  ) : (
                    <a
                      href={waLink(defaultPhone, 'Halo Achilla Laundry, saya ingin pesan jemput.')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 block truncate font-ed-mono text-sm font-semibold text-ed-ink hover:text-ed-sky-deep"
                    >
                      {defaultPhone}
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-3xl border border-ed-sky-soft/50 bg-ed-bg p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="font-ed-body text-xs font-semibold text-ed-body">
                    Area Antar-Jemput
                  </p>
                  {isLoading ? (
                    <Skeleton className="mt-1 h-5 w-52" />
                  ) : (
                    <p className="mt-0.5 font-ed-body text-sm text-ed-ink">{defaultArea}</p>
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-ed-sky-soft/50 bg-ed-bg p-4">
                <p className="font-ed-body text-base font-semibold text-ed-ink">Jam Operasional</p>
                {isLoading ? (
                  <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                    <Skeleton className="h-16 w-full rounded-2xl" />
                    <Skeleton className="h-16 w-full rounded-2xl" />
                  </div>
                ) : (
                  <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                    <div className="rounded-2xl border border-ed-sky-soft/50 bg-white px-3.5 py-2.5">
                      <p className="font-ed-body text-xs font-semibold text-ed-ink">
                        {leftHour.label}
                      </p>
                      <p className="mt-1 font-ed-mono text-sm font-semibold text-ed-body">
                        {leftHour.value}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-ed-sky-soft/50 bg-white px-3.5 py-2.5">
                      <p className="font-ed-body text-xs font-semibold text-ed-ink">
                        {rightHour.label}
                      </p>
                      <p className="mt-1 font-ed-body text-sm font-medium text-ed-body">
                        {rightHour.value}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </Reveal>

            {/* Kolom Kanan: Form Penjemputan Cepat */}
            <Reveal delayMs={120} className="lg:col-span-7">
              <QuickPickupForm />
            </Reveal>
          </div>
        </div>
      </section>
    )
  }

  // Mode halaman Kontak penuh (/kontak, FigCraft ID 3011)
  const areaTags = parseAreaTags(data?.pickupArea)

  return (
    <>
      {/* SECTION 1: Focused Contact Information Hero + Outlet Summary Card (Node 3037) */}
      <section className="bg-ed-bg py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column */}
            <div className="animate-ed-fade-up lg:col-span-7">
              <Heading className="font-ed-heading text-4xl font-bold tracking-[-0.02em] text-ed-ink sm:text-[48px] sm:leading-[56px]">
                Informasi{' '}
                <span className="font-ed-serif italic font-bold text-ed-sky-deep">Kontak</span>{' '}
                <br />
                &amp; Lokasi Outlet.
              </Heading>

              <p className="mt-4 max-w-xl font-ed-body text-base leading-[24px] text-ed-body">
                Alamat outlet, jam operasional, dan jangkauan antar-jemput sekitar Universitas
                Malahayati. Butuh bantuan cepat? Gunakan fitur chat langsung di aplikasi atau
                hubungi nomor resmi kami.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3.5">
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={handleDirectChat}
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-ed-coral px-5 font-ed-body text-sm font-semibold text-ed-coral-ink transition-colors hover:bg-ed-coral-hover"
                  >
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                    <span>Chat Langsung</span>
                  </button>
                ) : (
                  <a
                    href={waLink(
                      defaultPhone,
                      'Halo Achilla Laundry, saya ingin bertanya tentang layanan.',
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-ed-coral px-5 font-ed-body text-sm font-semibold text-ed-coral-ink transition-colors hover:bg-ed-coral-hover"
                  >
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                    <span>Chat Langsung</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleScrollToMap}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-ed-sky bg-white px-5 font-ed-body text-sm font-semibold text-ed-ink transition-colors hover:bg-ed-ice"
                >
                  <MapIcon className="h-4 w-4 text-ed-sky-deep" aria-hidden="true" />
                  <span>Lihat Peta Lokasi</span>
                </button>
              </div>
            </div>

            {/* Right Column: Ringkasan Outlet Card (Node 3058) */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-ed-sky-soft bg-white p-6">
                <div className="flex items-start justify-between gap-4 border-b border-ed-sky-soft/40 pb-4">
                  <div>
                    <h2 className="font-ed-heading text-[18px] font-bold leading-6 text-ed-ink">
                      Ringkasan Outlet
                    </h2>
                    <p className="mt-0.5 font-ed-body text-sm text-ed-body">
                      {businessName} · Bandar Lampung
                    </p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep">
                    <Store className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
                  <div className="flex items-center gap-3 rounded-2xl border border-ed-sky-soft/45 bg-ed-bg px-3.5 py-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-ed-body text-xs font-semibold text-ed-body">
                        WhatsApp / Telepon
                      </p>
                      {isLoading ? (
                        <Skeleton className="mt-1 h-4 w-32" />
                      ) : (
                        <p className="truncate font-ed-mono text-sm font-semibold text-ed-ink">
                          {defaultPhone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl border border-ed-sky-soft/45 bg-ed-bg px-3.5 py-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-ed-body text-xs font-semibold text-ed-body">
                        Alamat Outlet
                      </p>
                      {isLoading ? (
                        <Skeleton className="mt-1 h-4 w-44" />
                      ) : (
                        <p className="truncate font-ed-body text-sm text-ed-ink">
                          {defaultAddress}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl border border-ed-sky-soft/45 bg-ed-bg px-3.5 py-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep">
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-ed-body text-xs font-semibold text-ed-body">
                        Jam Operasional
                      </p>
                      {isLoading ? (
                        <Skeleton className="mt-1 h-4 w-36" />
                      ) : (
                        <p className="truncate font-ed-body text-sm text-ed-ink">
                          {leftHour.label}, {leftHour.value} WIB
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: 3-Column Contact Channels & Schedule (Node 3096) */}
      <section className="border-y border-ed-sky-soft/30 bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-ed-sky-soft bg-ed-bg px-3.5 py-1 font-ed-body text-xs font-semibold text-ed-sky-deep">
              Saluran Resmi
            </span>
            <h2 className="mt-2.5 font-ed-heading text-2xl font-bold tracking-[-0.01em] text-ed-ink sm:text-[32px] sm:leading-[40px]">
              Informasi{' '}
              <span className="font-ed-serif italic font-bold text-ed-sky-deep">Outlet</span> &amp;
              Jam Layanan
            </h2>
          </div>

          {isError && (
            <p className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-center font-ed-body text-sm text-red-700">
              Gagal memuat informasi kontak. Silakan muat ulang halaman.
            </p>
          )}

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Card 1: WhatsApp / Telepon */}
            <Reveal delayMs={0} className="flex">
              <article className="flex w-full flex-col justify-between rounded-3xl border border-ed-sky-soft/50 bg-ed-bg p-6 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-sm">
                <div>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep">
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-ed-heading text-[18px] font-bold text-ed-ink">
                  WhatsApp / Telepon
                </h3>
                {isLoading ? (
                  <Skeleton className="mt-2 h-6 w-40" />
                ) : (
                  <p className="mt-2 font-ed-mono text-[18px] font-bold text-ed-sky-deep">
                    {defaultPhone}
                  </p>
                )}
                <p className="mt-2 font-ed-body text-sm leading-[20px] text-ed-body">
                  Respon cepat untuk pemesanan jemput, konfirmasi berat timbangan, dan status
                  cucian.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyPhone}
                className="mt-5 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-ed-sky bg-white px-4 font-ed-body text-sm font-semibold text-ed-ink transition-colors hover:bg-ed-ice"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>Nomor Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-ed-sky-deep" aria-hidden="true" />
                    <span>Salin Nomor WA</span>
                  </>
                )}
              </button>
              </article>
            </Reveal>

            {/* Card 2: Alamat Outlet */}
            <Reveal delayMs={80} className="flex">
              <article className="flex w-full flex-col justify-between rounded-3xl border border-ed-sky-soft/50 bg-ed-bg p-6 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-sm">
                <div>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-ed-heading text-[18px] font-bold text-ed-ink">
                  Alamat Outlet
                </h3>
                {isLoading ? (
                  <Skeleton className="mt-2 h-5 w-48" />
                ) : (
                  <p className="mt-2 font-ed-body text-base font-semibold text-ed-ink">
                    {defaultAddress}
                  </p>
                )}
                <p className="mt-2 font-ed-body text-sm leading-[20px] text-ed-body">
                  Dekat Universitas Malahayati, Bandar Lampung. Bisa antar langsung atau minta jemput
                  ke kos.
                </p>
              </div>

              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-ed-sky bg-white px-4 font-ed-body text-sm font-semibold text-ed-ink transition-colors hover:bg-ed-ice"
              >
                <Navigation className="h-4 w-4 text-ed-sky-deep" aria-hidden="true" />
                <span>Petunjuk Arah</span>
              </a>
              </article>
            </Reveal>

            {/* Card 3: Jam Operasional */}
            <Reveal delayMs={160} className="flex">
              <article className="flex w-full flex-col justify-between rounded-3xl border border-ed-sky-soft/50 bg-ed-bg p-6 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-sm">
                <div>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep">
                  <Calendar className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-ed-heading text-[18px] font-bold text-ed-ink">
                  Jam Operasional
                </h3>

                {isLoading ? (
                  <div className="mt-3 space-y-2.5">
                    <Skeleton className="h-10 w-full rounded-2xl" />
                    <Skeleton className="h-10 w-full rounded-2xl" />
                  </div>
                ) : (
                  <div className="mt-3 space-y-2.5">
                    <div className="flex items-center justify-between rounded-2xl border border-ed-sky-soft/50 bg-white px-4 py-2.5 font-ed-body text-sm">
                      <span className="font-semibold text-ed-ink">{leftHour.label}</span>
                      <span className="font-ed-mono font-semibold text-ed-sky-deep">
                        {leftHour.value}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-2xl border border-ed-sky-soft/50 bg-white px-4 py-2.5 font-ed-body text-sm">
                      <span className="font-semibold text-ed-ink">{rightHour.label}</span>
                      <span className="text-ed-body">{rightHour.value}</span>
                    </div>
                  </div>
                )}
              </div>

              <p className="mt-5 font-ed-body text-xs font-semibold text-ed-body">
                Penjemputan terakhir pukul 19:30 WIB
              </p>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SECTION 3: Map & Coverage Area (Node 3156) */}
      <section id="peta-lokasi" className="scroll-mt-16 bg-ed-bg py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal
            variant="scale"
            className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-ed-sky-soft/60 bg-white p-6 sm:p-8 lg:grid-cols-12"
          >
            {/* Left: Coverage Area Info */}
            <div className="lg:col-span-5">
              <span className="inline-flex items-center rounded-full border border-ed-sky-soft bg-ed-bg px-3.5 py-1 font-ed-body text-xs font-semibold text-ed-sky-deep">
                Area Layanan
              </span>
              <h2 className="mt-3 font-ed-heading text-[22px] font-bold leading-7 text-ed-ink">
                Jangkauan Antar-Jemput Sekitar Kampus
              </h2>
              <p className="mt-3 font-ed-body text-sm leading-[20px] text-ed-body">
                Lokasi outlet kami berada di jalur utama dekat Universitas Malahayati sehingga kurir
                dapat menjemput dan mengantar cucian dengan cepat.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {areaTags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-full bg-ed-ice px-3 py-1 font-ed-body text-xs font-semibold text-ed-sky-deep"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Right: Embedded Real Google Maps + Buka di Google Maps */}
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-3xl border border-ed-sky-soft/60 bg-ed-bg">
                <iframe
                  title={`Peta Lokasi ${businessName}`}
                  src={mapsEmbedSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="block h-[290px] w-full border-0 sm:h-[340px]"
                />
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ed-sky-soft/50 bg-ed-bg px-5 py-3.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-ed-heading text-sm font-bold text-ed-ink">
                        {businessName} — Outlet Utama
                      </p>
                      <p className="truncate font-ed-body text-xs text-ed-body">
                        {defaultAddress} · Bandar Lampung
                      </p>
                    </div>
                  </div>

                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-ed-sky bg-white px-4 font-ed-body text-xs font-semibold text-ed-ink transition-[background-color,transform] duration-150 hover:bg-ed-ice active:scale-[0.98]"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-ed-sky-deep" aria-hidden="true" />
                    <span>Buka di Google Maps</span>
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
