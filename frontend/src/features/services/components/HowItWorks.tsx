import { Reveal } from '../../../components/ui/Reveal'
import step1Img from '../../../assets/images/home-step-1.png'
import step2Img from '../../../assets/images/home-step-2.png'
import step3Img from '../../../assets/images/home-step-3.png'
import step4Img from '../../../assets/images/home-step-4.png'
import { cn } from '../../../utils/cn'

interface StepItem {
  badge: string
  title: string
  description: string
  image: string
  alt: string
  featured?: boolean
}

const STEPS: StepItem[] = [
  {
    badge: '01',
    title: 'Pesan dan Jadwalkan',
    description: 'Pilih layanan, kirim booking pengambilan sesuai alamat Anda.',
    image: step1Img,
    alt: 'Pelanggan memesan penjemputan laundry lewat ponsel',
    featured: true,
  },
  {
    badge: '02',
    title: 'Jemput dan Timbang',
    description: 'Cucian diambil dan ditimbang, harga final ditetapkan admin.',
    image: step2Img,
    alt: 'Petugas menjemput dan menimbang cucian pelanggan',
  },
  {
    badge: '03',
    title: 'Cuci & Bayar Online',
    description: 'Pembayaran lewat Midtrans dengan konfirmasi otomatis.',
    image: step3Img,
    alt: 'Proses cuci higienis di outlet dan konfirmasi pembayaran online',
  },
  {
    badge: '04',
    title: 'Diantar atau Ambil',
    description: 'Cucian bersih diantar ke alamat atau siap diambil di outlet.',
    image: step4Img,
    alt: 'Kurir mengantar cucian bersih kembali ke pelanggan',
  },
]

export function HowItWorks() {
  return (
    <section id="cara-kerja" className="scroll-mt-16 bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-ed-sky-soft bg-ed-bg px-3.5 py-1 font-ed-body text-xs font-semibold text-ed-sky-deep">
            Cara Kerja
          </span>
          <h2 className="mt-2.5 font-ed-heading text-2xl font-bold tracking-[-0.01em] text-ed-ink sm:text-[32px] sm:leading-[40px]">
            Bagaimana Layanan{' '}
            <span className="font-ed-serif italic font-bold text-ed-sky-deep">Jemput</span> Kami
            Bekerja
          </h2>
        </Reveal>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <Reveal key={step.badge} delayMs={index * 80} className="relative flex">
              {step.featured && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-1.5 hidden -rotate-3 rounded-[26px] bg-ed-sky-deep/60 lg:block"
                />
              )}

              <article
                className={cn(
                  'group relative flex w-full flex-col rounded-3xl border border-ed-sky-soft/50 p-4 transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-md',
                  step.featured ? 'bg-ed-ice' : 'bg-ed-bg',
                )}
              >
                <div className="relative mb-6">
                  <div className="overflow-hidden rounded-2xl">
                    <img
                      src={step.image}
                      alt={step.alt}
                      className="h-40 w-full rounded-2xl object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <span
                    className={cn(
                      'absolute -bottom-4 left-1/2 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full bg-ed-sky-deep font-ed-mono text-xs font-semibold text-white ring-4 transition-transform duration-200 group-hover:scale-105',
                      step.featured ? 'ring-ed-ice' : 'ring-ed-bg',
                    )}
                  >
                    {step.badge}
                  </span>
                </div>

                <h3 className="font-ed-heading text-base font-semibold text-ed-ink">
                  {step.title}
                </h3>
                <p className="mt-1.5 font-ed-body text-sm leading-[20px] text-ed-body">
                  {step.description}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
