import { ArrowRight, MessageCircle, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Skeleton } from '../../../components/feedback/Skeleton'
import { Button } from '../../../components/ui/Button'
import { waLink } from '../../../utils/format'
import { usePublicSettings } from '../../settings/hooks/usePublicSettings'

const HIGHLIGHTS = [
  'Antar-jemput area Bandar Lampung',
  'Timbang & harga transparan',
  'Pembayaran online (Midtrans)',
  'Lacak status pesanan real-time',
]

export function HeroSection() {
  const { data, isLoading } = usePublicSettings()

  return (
    <section className="bg-navy-deep text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-soft">
            <Sparkles className="h-3.5 w-3.5" />
            Hygienic &amp; Fast Fabric Care
          </span>

          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Cucian bersih, hemat waktu — kami jemput ke rumah Anda
          </h1>

          <p className="mt-4 max-w-lg text-base leading-relaxed text-white/80">
            {isLoading ? (
              <Skeleton className="h-5 w-full bg-white/20" />
            ) : (
              <>
                {data?.businessName ?? 'Achilla Laundry'} melayani cuci kiloan &amp; satuan dengan
                penjemputan dan pengantaran di sekitar Universitas Malahayati, Bandar Lampung.
              </>
            )}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register">
              <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Daftar Sekarang
              </Button>
            </Link>
            {data?.whatsappNumber && (
              <a
                href={waLink(
                  data.whatsappNumber,
                  'Halo Achilla Laundry, saya ingin bertanya tentang layanan.',
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10"
                  leftIcon={<MessageCircle className="h-4 w-4" />}
                >
                  Chat WhatsApp
                </Button>
              </a>
            )}
          </div>
        </div>

        <ul className="grid gap-3 rounded-3xl border border-white/10 bg-white/5 p-6">
          {HIGHLIGHTS.map((item) => (
            <li key={item} className="flex items-center gap-3 text-sm font-medium text-white/90">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                ✓
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
