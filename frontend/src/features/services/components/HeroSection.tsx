import { ArrowRight, Sparkles, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import heroBlob from '../../../assets/images/home-hero-blob.png'
import { formatIDR } from '../../../utils/format'
import { useServices } from '../hooks/useServices'

const TRUST_HIGHLIGHTS = [
  'Timbang Transparan',
  'Bersih & Wangi',
  'Selesai ±1–3 Hari',
  'Antar-Jemput Malahayati',
  'Bayar via Midtrans',
]

export function HeroSection() {
  const { data: services } = useServices()
  const regularService = services?.find((s) => s.type === 'REGULAR')
  const regularPrice = regularService ? formatIDR(regularService.price) : 'Rp 7.000'

  const handleScrollToBooking = () => {
    const el = document.getElementById('booking-cepat')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <>
      <section className="bg-ed-bg text-ed-ink">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Editorial Headline, Subtext, Dual Pill CTAs & Trust Strip */}
            <div className="lg:col-span-6">
              <div className="animate-ed-fade-up relative inline-flex items-center">
                <span
                  className="inline-flex items-center rounded-full bg-ed-rose-bg px-3.5 py-1 font-ed-body text-xs font-semibold text-ed-rose-ink"
                >
                  Gratis Antar-Jemput
                </span>
              </div>

              <h1
                style={{ animationDelay: '70ms' }}
                className="animate-ed-fade-up mt-4 font-ed-heading text-4xl font-bold tracking-[-0.02em] text-ed-ink sm:text-[48px] sm:leading-[56px]"
              >
                Cucian Bersih, <br />
                <span className="font-ed-serif italic font-bold text-ed-sky-deep">
                  Dijemput
                </span>{' '}
                Langsung <br />
                dari Rumah.
              </h1>

              <p
                style={{ animationDelay: '140ms' }}
                className="animate-ed-fade-up mt-4 max-w-xl font-ed-body text-base leading-[24px] text-ed-body"
              >
                Laundry kiloan dan satuan dengan harga transparan di sekitar Universitas Malahayati,
                Bandar Lampung. Kami jemput, timbang, cuci rapi, dan antar kembali.
              </p>

              <div
                style={{ animationDelay: '210ms' }}
                className="animate-ed-fade-up mt-6 flex flex-wrap items-center gap-4"
              >
                <button
                  type="button"
                  onClick={handleScrollToBooking}
                  className="group inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-ed-coral px-6 font-ed-body text-[14px] font-semibold text-ed-coral-ink transition-[background-color,transform] duration-200 hover:bg-ed-coral-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-coral"
                >
                  <span>Pesan Jemput</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
                <Link
                  to="/layanan"
                  className="inline-flex h-11 items-center justify-center rounded-full border border-ed-sky bg-white px-6 font-ed-body text-[14px] font-semibold text-ed-ink transition-[background-color,transform] duration-200 hover:bg-ed-ice active:scale-[0.98]"
                >
                  Lihat Layanan
                </Link>
              </div>

              <div
                style={{ animationDelay: '280ms' }}
                className="animate-ed-fade-up mt-5 flex flex-wrap items-center gap-3 font-ed-body text-[14px] text-ed-body"
              >
                <span className="inline-flex items-center gap-1.5 font-semibold text-ed-ink">
                  <Star
                    className="h-4 w-4 fill-ed-sky-deep text-ed-sky-deep"
                    aria-hidden="true"
                  />
                  4.9 / 5
                </span>
                <span className="hidden h-4 w-px bg-ed-sky-soft sm:inline-block" aria-hidden="true" />
                <span>Mulai {regularPrice}/kg · Dipercaya 120+ pelanggan</span>
              </div>
            </div>

            {/* Right Column: Hero Photo in Blob Frame (FigCraft Node 2262) */}
            <div className="flex justify-center lg:col-span-6 lg:justify-end">
              <img
                src={heroBlob}
                alt="Staf Achilla Laundry tersenyum membawa keranjang pakaian bersih"
                className="block h-auto w-full max-w-[536px] select-none pointer-events-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Dark Brand Marquee Strip (FigCraft Node 2265) */}
      <div className="border-y border-ed-sky/10 bg-ed-navy py-3.5 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-2.5 px-4 sm:px-6 lg:justify-between">
          {TRUST_HIGHLIGHTS.map((item) => (
            <div
              key={item}
              className="inline-flex items-center gap-2 font-ed-body text-[14px] font-semibold text-white"
            >
              <Sparkles className="h-4 w-4 shrink-0 text-ed-sky-soft" aria-hidden="true" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
