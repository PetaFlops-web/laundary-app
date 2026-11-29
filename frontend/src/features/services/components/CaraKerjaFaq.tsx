import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import faqBlobImg from '../../../assets/images/cara-kerja-faq-blob.png'
import { Reveal } from '../../../components/ui/Reveal'
import { cn } from '../../../utils/cn'
import { formatDuration } from '../../../utils/format'
import { usePublicSettings } from '../../settings/hooks/usePublicSettings'
import { useServices } from '../hooks/useServices'

interface FaqItem {
  id: string
  question: string
  answer: string
}

/** Section FAQ & ringkasan durasi layanan di halaman Cara Kerja (FigCraft Node 2632). */
export function CaraKerjaFaq() {
  const { data: services } = useServices()
  const { data: settings } = usePublicSettings()
  const [openId, setOpenId] = useState<string>('weight')

  const regularService = services?.find((s) => s.type === 'REGULAR')
  const expressService = services?.find((s) => s.type === 'EXPRESS')

  const regularLabel = regularService
    ? regularService.estimatedHours === 72
      ? '1–3 Hari'
      : formatDuration(regularService.estimatedHours)
    : '1–3 Hari'
  const expressLabel = expressService
    ? expressService.estimatedHours === 24
      ? '±24 Jam'
      : formatDuration(expressService.estimatedHours)
    : '±24 Jam'

  const pickupAreaText =
    settings?.pickupArea || 'sekitar Universitas Malahayati, Rajabasa, Bandar Lampung'

  const faqItems: FaqItem[] = [
    {
      id: 'weight',
      question: 'Apakah berat cucian dihitung sebelum atau sesudah dicuci?',
      answer:
        'Penimbangan dilakukan saat pakaian kering di awal penjemputan atau di outlet. Setelah itu admin menetapkan total tagihan final di sistem sebelum pencucian dimulai.',
    },
    {
      id: 'separate',
      question: 'Apakah pakaian saya dicampur dengan pelanggan lain?',
      answer:
        'Tidak. Setiap pesanan dicuci secara terpisah (1 mesin untuk 1 pelanggan) agar pakaian tetap higienis, tidak tertukar, dan terjaga kebersihannya.',
    },
    {
      id: 'area',
      question: 'Area mana saja yang mendapat layanan Antar-Jemput?',
      answer: `Layanan antar-jemput menjangkau area ${pickupAreaText}. Untuk lokasi di luar radius utama, Anda dapat mengonfirmasi langsung dengan admin lewat WhatsApp atau fitur Chat.`,
    },
    {
      id: 'payment',
      question: 'Bagaimana cara melakukan pembayaran?',
      answer:
        'Setelah admin menetapkan berat dan total tagihan, Anda dapat membayar langsung secara online melalui Midtrans (QRIS, e-wallet, atau Virtual Account bank) dari halaman detail pesanan dengan status terkonfirmasi otomatis.',
    },
  ]

  return (
    <section className="bg-ed-bg py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Kolom Kiri: Foto FAQ Blob + Kartu Ringkasan Paket Reguler/Ekspres (Node 2633) */}
          <div className="space-y-4 lg:col-span-5">
            <img
              src={faqBlobImg}
              alt="Staf Achilla Laundry menjawab pertanyaan pelanggan dengan papan informasi"
              className="mx-auto block h-auto w-full max-w-[441px] select-none pointer-events-none"
            />

            <div className="grid grid-cols-2 gap-4 rounded-3xl border border-ed-sky-soft/50 bg-white p-4">
              <div>
                <p className="font-ed-body text-xs font-semibold text-ed-body">Paket Reguler</p>
                <p className="mt-1 font-ed-heading text-[18px] font-bold text-ed-ink">
                  {regularLabel}
                </p>
              </div>
              <div>
                <p className="font-ed-body text-xs font-semibold text-ed-body">Paket Ekspres</p>
                <p className="mt-1 font-ed-heading text-[18px] font-bold text-ed-sky-deep">
                  {expressLabel}
                </p>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Badge Pertanyaan Umum + Accordion (Node 2646) */}
          <Reveal delayMs={80} className="lg:col-span-7">
            <span className="inline-flex items-center rounded-full border border-ed-sky-soft bg-ed-bg px-3.5 py-1 font-ed-body text-xs font-semibold text-ed-sky-deep">
              Pertanyaan Umum
            </span>

            <h2 className="mt-3 font-ed-heading text-2xl font-bold tracking-[-0.01em] text-ed-ink sm:text-[32px] sm:leading-[40px]">
              Hal yang Sering{' '}
              <span className="font-ed-serif italic font-bold text-ed-sky-deep">Ditanyakan</span>{' '}
              Pelanggan
            </h2>

            <div className="mt-6 space-y-3">
              {faqItems.map((item) => {
                const isOpen = openId === item.id
                const panelId = `faq-panel-${item.id}`

                return (
                  <div
                    key={item.id}
                    className={cn(
                      'rounded-3xl border bg-white transition-colors duration-200',
                      isOpen ? 'border-ed-sky-soft shadow-2xs' : 'border-ed-sky-soft/50 hover:border-ed-sky-soft',
                    )}
                  >
                    <h3 className="m-0">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenId(isOpen ? '' : item.id)}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-ed-body text-base font-semibold text-ed-ink focus-visible:rounded-3xl focus-visible:outline-2 focus-visible:outline-ed-sky-deep"
                      >
                        <span>{item.question}</span>
                        <ChevronDown
                          className={cn(
                            'h-5 w-5 shrink-0 text-ed-sky-deep transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                            isOpen && 'rotate-180',
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>

                    <div
                      id={panelId}
                      aria-hidden={!isOpen}
                      className={cn(
                        'grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                        isOpen ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0',
                      )}
                    >
                      <div className="overflow-hidden">
                        <div className="px-5 pb-4 pt-0">
                          <p className="font-ed-body text-sm leading-[20px] text-ed-body">
                            {item.answer}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
