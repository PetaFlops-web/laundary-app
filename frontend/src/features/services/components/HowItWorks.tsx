import { CalendarCheck, CreditCard, Scale, Truck, type LucideIcon } from 'lucide-react'
import { Card } from '../../../components/ui/Card'

interface Step {
  icon: LucideIcon
  title: string
  description: string
}

const STEPS: Step[] = [
  {
    icon: CalendarCheck,
    title: '1. Pesan & jadwalkan',
    description: 'Pilih layanan lalu kirim booking pengambilan sesuai alamat Anda.',
  },
  {
    icon: Scale,
    title: '2. Kami jemput & timbang',
    description: 'Cucian diambil, ditimbang, dan harga ditetapkan admin secara transparan.',
  },
  {
    icon: CreditCard,
    title: '3. Bayar online',
    description: 'Bayar lewat Midtrans; status terkonfirmasi otomatis tanpa mencocokkan manual.',
  },
  {
    icon: Truck,
    title: '4. Diantar / ambil sendiri',
    description: 'Pilih cucian diantar ke alamat atau ambil sendiri di laundry.',
  },
]

export function HowItWorks() {
  return (
    <section className="bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
          Cara Kerja
        </h2>
        <p className="mt-2 max-w-lg text-sm text-muted">
          Dari pesan sampai cucian bersih kembali ke tangan Anda.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <Card key={step.title} padding="md" className="h-full">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-tint text-brand-strong">
                <step.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-bold text-navy">{step.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{step.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
