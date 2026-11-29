import { Clock, Hourglass, ShieldCheck, Truck, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import step1Img from '../assets/images/home-step-1.png'
import step2Img from '../assets/images/home-step-2.png'
import step3Img from '../assets/images/home-step-3.png'
import step4Img from '../assets/images/home-step-4.png'
import { Reveal } from '../components/ui/Reveal'
import { CaraKerjaFaq } from '../features/services/components/CaraKerjaFaq'
import { useServices } from '../features/services/hooks/useServices'
import { formatIDR } from '../utils/format'

interface ProcessStep {
  badge: string
  title: string
  description: string
  metaIcon: LucideIcon
  metaLabel: string
  image: string
  alt: string
}

const PROCESS_STEPS: ProcessStep[] = [
  {
    badge: '01',
    title: 'Pesan & Jadwalkan',
    description:
      'Pilih layanan kiloan atau satuan, isi alamat sekitar Malahayati, dan tentukan jam jemput.',
    metaIcon: Clock,
    metaLabel: 'Order < 2 menit',
    image: step1Img,
    alt: 'Pelanggan memilih layanan laundry melalui ponsel',
  },
  {
    badge: '02',
    title: 'Jemput & Timbang',
    description:
      'Kurir menjemput cucian ke kos atau rumah Anda. Berat ditimbang akurat sebelum dicuci.',
    metaIcon: Hourglass,
    metaLabel: 'Tagihan sesuai timbangan',
    image: step2Img,
    alt: 'Kurir menjemput dan menimbang cucian pelanggan',
  },
  {
    badge: '03',
    title: 'Cuci & Bayar Online',
    description:
      'Pakaian dicuci terpisah, disetrika uap, dan Anda bisa bayar praktis via Midtrans.',
    metaIcon: ShieldCheck,
    metaLabel: '1 mesin per pelanggan',
    image: step3Img,
    alt: 'Proses pencucian terpisah dan pembayaran online',
  },
  {
    badge: '04',
    title: 'Diantar atau Ambil',
    description:
      'Pakaian bersih, wangi, dan terlipat rapi diantar kembali ke alamat atau diambil di outlet.',
    metaIcon: Truck,
    metaLabel: 'Antar-Jemput sekitar kampus',
    image: step4Img,
    alt: 'Pakaian bersih diantar kembali ke rumah pelanggan',
  },
]

/** Halaman publik Cara Kerja (/cara-kerja, FigCraft Frame ID 2513). */
export function CaraKerjaPage() {
  const { data: services } = useServices()
  const regularService = services?.find((s) => s.type === 'REGULAR')
  const regularPrice = regularService ? formatIDR(regularService.price) : 'Rp 7.000'

  return (
    <>
      {/* SECTION 1: Page Hero (FigCraft Node 2539) */}
      <section className="bg-ed-bg py-14 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h1 className="animate-ed-fade-up font-ed-heading text-4xl font-bold tracking-[-0.02em] text-ed-ink sm:text-[48px] sm:leading-[56px]">
            Dari Keranjang Kotor ke <br className="hidden sm:inline" />
            <span className="font-ed-serif italic font-bold text-ed-sky-deep">
              Lemari Rapi
            </span>{' '}
            dalam 4 Langkah.
          </h1>

          <p
            style={{ animationDelay: '80ms' }}
            className="animate-ed-fade-up mx-auto mt-4 max-w-2xl font-ed-body text-base leading-[24px] text-ed-body"
          >
            Proses pencucian di Achilla Laundry dirancang transparan sejak awal: ditimbang di depan
            Anda, diproses terpisah per pelanggan, dan dibayar aman lewat Midtrans.
          </p>

          <div
            style={{ animationDelay: '160ms' }}
            className="animate-ed-fade-up mt-6 flex flex-wrap items-center justify-center gap-4"
          >
            <Link
              to="/booking"
              className="inline-flex h-11 items-center justify-center rounded-full bg-ed-coral px-6 font-ed-body text-[14px] font-semibold text-ed-coral-ink transition-[background-color,transform] duration-200 hover:bg-ed-coral-hover active:scale-[0.98]"
            >
              Pesan Jemput
            </Link>
            <Link
              to="/layanan"
              className="inline-flex h-11 items-center justify-center rounded-full border border-ed-sky bg-white px-6 font-ed-body text-[14px] font-semibold text-ed-ink transition-[background-color,transform] duration-200 hover:bg-ed-ice active:scale-[0.98]"
            >
              Lihat Layanan
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 2: 4-Step Process Cards (FigCraft Node 2557) */}
      <section className="border-y border-ed-sky-soft/25 bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-ed-heading text-2xl font-bold tracking-[-0.01em] text-ed-ink sm:text-[32px] sm:leading-[40px]">
              Alur{' '}
              <span className="font-ed-serif italic font-bold text-ed-sky-deep">Penjemputan</span>{' '}
              hingga Pengantaran
            </h2>
            <p className="mt-2 font-ed-body text-sm text-ed-body">
              Setiap tahap dapat dipantau statusnya langsung dari halaman Pesanan Saya.
            </p>
          </Reveal>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step, index) => (
              <Reveal key={step.badge} delayMs={index * 80} className="flex">
                <article className="group flex w-full flex-col rounded-3xl border border-ed-sky-soft/50 bg-ed-bg p-4 transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-md">
                  <div className="relative mb-6">
                    <div className="overflow-hidden rounded-2xl">
                      <img
                        src={step.image}
                        alt={step.alt}
                        className="h-40 w-full rounded-2xl object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <span className="absolute -bottom-4 left-1/2 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full bg-ed-sky-deep font-ed-mono text-xs font-semibold text-white ring-4 ring-ed-bg transition-transform duration-200 group-hover:scale-105">
                      {step.badge}
                    </span>
                  </div>

                  <h3 className="font-ed-heading text-base font-semibold text-ed-ink">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 flex-1 font-ed-body text-sm leading-[20px] text-ed-body">
                    {step.description}
                  </p>

                  <div className="mt-4 flex items-center gap-2 border-t border-ed-sky-soft/40 pt-3 font-ed-body text-xs font-semibold text-ed-sky-deep">
                    <step.metaIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{step.metaLabel}</span>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: FAQ & Ringkasan Paket (FigCraft Node 2632) */}
      <CaraKerjaFaq />

      {/* SECTION 4: Focused CTA Banner (FigCraft Node 2678) */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal
            variant="scale"
            className="mx-auto flex max-w-[848px] flex-col gap-5 rounded-3xl border border-ed-sky-soft/60 bg-ed-bg px-6 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8"
          >
            <div>
              <h2 className="font-ed-heading text-[22px] font-bold leading-7 text-ed-ink">
                Siap Jadwalkan Penjemputan Cucian Anda?
              </h2>
              <p className="mt-1.5 font-ed-body text-sm text-ed-body">
                Mulai dari {regularPrice}/kg, timbang transparan, dan layanan Antar-Jemput sekitar
                Malahayati.
              </p>
            </div>
            <Link
              to="/booking"
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-ed-coral px-5 font-ed-body text-[14px] font-semibold text-ed-coral-ink transition-[background-color,transform] duration-200 hover:bg-ed-coral-hover active:scale-[0.98]"
            >
              Pesan Sekarang
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  )
}
