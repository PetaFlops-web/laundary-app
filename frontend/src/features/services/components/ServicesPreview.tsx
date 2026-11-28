import { CreditCard, Scale, Truck, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import courierBlob from '../../../assets/images/home-courier-blob.png'
import { Reveal } from '../../../components/ui/Reveal'
import { formatIDR } from '../../../utils/format'
import { useServices } from '../hooks/useServices'

export function ServicesPreview() {
  const { data: services } = useServices()
  const regularService = services?.find((s) => s.type === 'REGULAR')
  const regularPrice = regularService ? formatIDR(regularService.price) : 'Rp 7.000'

  const features = [
    {
      icon: Scale,
      title: 'Harga Transparan',
      description: `Ditimbang dulu sebelum diproses, mulai ${regularPrice}/kg tanpa biaya tersembunyi.`,
    },
    {
      icon: Zap,
      title: 'Reguler & Ekspres ±24 Jam',
      description: 'Tersedia paket kiloan reguler, ekspres kilat, hingga cuci satuan.',
    },
    {
      icon: Truck,
      title: 'Antar-Jemput Sekitar Malahayati',
      description: 'Praktis dari kos atau rumah tanpa perlu repot keluar.',
    },
    {
      icon: CreditCard,
      title: 'Pembayaran Online Midtrans',
      description: 'Bayar aman via QRIS, e-wallet, atau transfer bank.',
    },
  ]

  return (
    <section className="border-y border-ed-sky-soft/25 bg-ed-bg py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Courier Photo in Blob Frame (FigCraft Node 2350) */}
          <div className="flex justify-center lg:col-span-5">
            <img
              src={courierBlob}
              alt="Kurir Achilla Laundry mengendarai motor siap menjemput pakaian"
              className="block h-auto w-full max-w-[441px] select-none pointer-events-none"
            />
          </div>

          {/* Right Column: Keunggulan Header + 4 White Feature Cards + CTA */}
          <div className="lg:col-span-7">
            <Reveal>
              <span className="inline-flex items-center rounded-full border border-ed-sky-soft bg-ed-bg px-3.5 py-1 font-ed-body text-xs font-semibold text-ed-sky-deep">
                Keunggulan
              </span>

              <h2 className="mt-3 font-ed-heading text-2xl font-bold tracking-[-0.01em] text-ed-ink sm:text-[32px] sm:leading-[40px]">
                Kenapa Pelanggan <br />
                <span className="font-ed-serif italic font-bold text-ed-sky-deep">Memilih</span>{' '}
                Achilla Laundry
              </h2>
            </Reveal>

            <div className="mt-5 space-y-2.5">
              {features.map((item, index) => (
                <Reveal key={item.title} delayMs={index * 70}>
                  <div className="flex items-start gap-4 rounded-3xl border border-ed-sky-soft/50 bg-white p-4 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-ed-sky hover:shadow-xs sm:items-center">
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
                </Reveal>
              ))}
            </div>

            <Reveal delayMs={260} className="mt-6">
              <Link
                to="/booking"
                className="inline-flex h-10 items-center justify-center rounded-full bg-ed-coral px-5 font-ed-body text-[14px] font-semibold text-ed-coral-ink transition-[background-color,transform] duration-200 hover:bg-ed-coral-hover active:scale-[0.98]"
              >
                Pesan Sekarang
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
