import { Shirt, Star, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import ropeImg from '../../../assets/images/mobile-cara-kerja-rope.png'
import step1Img from '../../../assets/images/mobile-step-1.webp'
import step2Img from '../../../assets/images/mobile-step-2.webp'
import step3Img from '../../../assets/images/mobile-step-3.webp'
import step4Img from '../../../assets/images/mobile-step-4.webp'
import { Skeleton } from '../../../components/feedback/Skeleton'
import { cn } from '../../../utils/cn'
import { formatDuration, formatIDR } from '../../../utils/format'
import { useAuthStore } from '../../auth/hooks/useAuthStore'
import { useMyOrders } from '../../orders/hooks/useOrders'
import { ORDER_STATUS_LABEL } from '../../orders/types/order.schema'
import { useServices } from '../hooks/useServices'

const MOBILE_STEPS = [
  { num: '01', title: 'Pesan Jemput', image: step1Img },
  { num: '02', title: 'Timbang Rapi', image: step2Img },
  { num: '03', title: 'Cuci & Bayar', image: step3Img },
  { num: '04', title: 'Diantar Bersih', image: step4Img },
] as const

/** Tampilan Beranda khusus mobile (`< md`) sesuai FigCraft `Mobile Beranda` (4099). */
export function MobileHomeView() {
  const { isAuthenticated, user } = useAuthStore()
  const isCustomer = isAuthenticated && user?.role === 'CUSTOMER'

  const { data: services, isLoading: loadingServices } = useServices()
  const { data: ordersPage } = useMyOrders(
    { page: 1, limit: 5 },
    { enabled: isCustomer },
  )

  const orders = isCustomer ? (ordersPage?.data ?? []) : []
  const activeOrder =
    orders.find((order) => order.status !== 'DELIVERED' && order.status !== 'CANCELLED') ??
    orders[0] ??
    null

  const topServices = (services ?? []).slice(0, 4)

  return (
    <div className="space-y-6 bg-ed-bg px-4 py-4 md:hidden">
      {/* 1. Compact Mobile Hero Card */}
      <section className="animate-ed-fade-up rounded-3xl border border-ed-sky-soft/75 bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-ed-rose-bg px-3 py-0.5 font-ed-body text-xs font-semibold text-ed-rose-ink">
            Antar-Jemput
          </span>
          <span className="inline-flex items-center gap-1 font-ed-mono text-xs font-bold text-ed-ink">
            <Star className="h-3.5 w-3.5 fill-ed-sky-deep text-ed-sky-deep" aria-hidden="true" />
            4.9 / 5
          </span>
        </div>

        <h1 className="mt-4 text-center font-ed-heading text-[26px] font-bold leading-tight text-ed-ink">
          Cucian Bersih{' '}
          <span className="font-ed-serif italic font-bold text-ed-sky-deep">Dijemput</span> dari
          Kos
        </h1>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Link
            to="/booking"
            className="inline-flex h-10 items-center justify-center rounded-full bg-ed-coral px-4 font-ed-body text-sm font-semibold text-ed-coral-ink transition-[background-color,transform] duration-200 hover:bg-ed-coral-hover active:scale-[0.98]"
          >
            Pesan Jemput
          </Link>
          <Link
            to="/layanan"
            className="inline-flex h-10 items-center justify-center rounded-full border border-ed-sky bg-white px-4 font-ed-body text-sm font-semibold text-ed-ink transition-[background-color,transform] duration-200 hover:bg-ed-ice active:scale-[0.98]"
          >
            Cek Harga
          </Link>
        </div>
      </section>

      {/* 2. Dark Navy Active Order Status Card */}
      <section
        aria-label="Status order aktif"
        style={{ animationDelay: '70ms' }}
        className="animate-ed-fade-up rounded-3xl bg-ed-navy p-3.5 text-white transition-transform duration-150 active:scale-[0.99]"
      >
        {activeOrder ? (
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ed-sky-deep text-ed-ice">
                <Zap className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="whitespace-nowrap font-ed-mono text-xs font-bold text-white">
                    {activeOrder.code}
                  </span>
                  <span className="truncate rounded-full bg-white/15 px-2 py-0.5 font-ed-body text-[10px] font-semibold text-ed-sky-soft">
                    {ORDER_STATUS_LABEL[activeOrder.status]}
                  </span>
                </div>
                <p className="mt-0.5 truncate font-ed-body text-[11px] text-ed-sky-soft">
                  {activeOrder.service?.name ?? 'Layanan'} ·{' '}
                  {activeOrder.weightKg
                    ? `${activeOrder.weightKg} ${activeOrder.service?.unit === 'ITEM' ? 'item' : 'kg'}`
                    : 'Menunggu timbang'}
                </p>
              </div>
            </div>

            <Link
              to={`/chat?orderId=${activeOrder.id}`}
              className="inline-flex h-8 shrink-0 items-center justify-center rounded-full bg-white px-3 font-ed-body text-[11px] font-bold text-ed-navy transition-colors hover:bg-ed-ice"
            >
              Chat Admin
            </Link>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ed-sky-deep text-ed-ice">
                <Zap className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-ed-heading text-xs font-bold text-white">
                  {isCustomer ? 'Belum Ada Order Aktif' : 'Pantau Status & Chat Outlet'}
                </p>
                <p className="mt-0.5 truncate font-ed-body text-[11px] text-ed-sky-soft">
                  {isCustomer
                    ? 'Jadwalkan jemput pertama Anda sekarang'
                    : 'Masuk untuk melacak order & chat admin'}
                </p>
              </div>
            </div>

            <Link
              to={isCustomer ? '/booking' : '/login'}
              className="inline-flex h-8 shrink-0 items-center justify-center rounded-full bg-white px-3 font-ed-body text-[11px] font-bold text-ed-navy transition-colors hover:bg-ed-ice"
            >
              {isCustomer ? 'Booking' : 'Masuk'}
            </Link>
          </div>
        )}
      </section>

      {/* 3. Pilih Layanan (2-Column Mobile Grid) */}
      <section aria-label="Layanan populer">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-ed-heading text-base font-bold text-ed-ink">Pilih Layanan</h2>
          <Link
            to="/layanan"
            className="font-ed-body text-xs font-semibold text-ed-sky-deep hover:underline"
          >
            Lihat semua
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          {loadingServices ? (
            <>
              <Skeleton className="h-36 rounded-3xl" />
              <Skeleton className="h-36 rounded-3xl" />
              <Skeleton className="h-36 rounded-3xl" />
              <Skeleton className="h-36 rounded-3xl" />
            </>
          ) : (
            topServices.map((service, index) => {
              const isExpress = service.type === 'EXPRESS'
              const unitShort = service.unit === 'ITEM' ? '/pcs' : '/kg'

              return (
                <Link
                  key={service.id}
                  to={`/booking?serviceId=${service.id}`}
                  style={{ animationDelay: `${index * 60}ms` }}
                  className="animate-ed-fade-up flex flex-col justify-between rounded-3xl border border-ed-sky-soft/75 bg-white p-4 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-ed-sky hover:shadow-xs active:scale-[0.97]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={cn(
                          'flex h-9 w-9 items-center justify-center rounded-full',
                          isExpress
                            ? 'bg-ed-rose-bg text-ed-rose-ink'
                            : 'bg-ed-ice text-ed-sky-deep',
                        )}
                      >
                        {isExpress ? (
                          <Zap className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Shirt className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                      {isExpress && (
                        <span className="rounded-full bg-ed-rose-bg px-2 py-0.5 font-ed-body text-[10px] font-semibold text-ed-rose-ink">
                          Kilat
                        </span>
                      )}
                    </div>

                    <p className="mt-2.5 font-ed-heading text-sm font-bold leading-snug text-ed-ink">
                      {service.name}
                    </p>
                    <p className="mt-0.5 font-ed-body text-[11px] text-ed-muted">
                      Selesai {formatDuration(service.estimatedHours)}
                    </p>
                  </div>

                  <div className="mt-3 flex items-baseline justify-between gap-1 border-t border-ed-sky-soft/35 pt-2.5">
                    <span className="font-ed-mono text-sm font-bold text-ed-sky-deep">
                      {formatIDR(service.price)}
                    </span>
                    <span className="font-ed-body text-[11px] text-ed-muted">{unitShort}</span>
                  </div>
                </Link>
              )
            })
          )}
        </div>
      </section>

      {/* 4. Compact Cara Kerja (2x2 Vertical Blob Timeline) */}
      <section aria-label="Cara kerja layanan">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-ed-heading text-base font-bold text-ed-ink">Cara Kerja</h2>
          <Link
            to="/cara-kerja"
            className="font-ed-body text-xs font-semibold text-ed-sky-deep hover:underline"
          >
            4 Langkah Mudah
          </Link>
        </div>

        <div className="relative mt-5 flex flex-col items-center gap-14 py-2">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-16 top-14 left-1/2 w-9 -translate-x-1/2"
            style={{
              backgroundImage: `url(${ropeImg})`,
              backgroundRepeat: 'repeat-y',
              backgroundPosition: 'center top',
              backgroundSize: '100% auto',
            }}
          />

          {MOBILE_STEPS.map((step) => (
            <div key={step.num} className="relative z-10 flex w-full flex-col items-center text-center">
              <img
                src={step.image}
                alt={`${step.num} ${step.title}`}
                className="h-auto w-60 object-contain sm:w-64"
              />
              <p className="mt-1.5 rounded-full bg-ed-bg/90 px-3 py-0.5 font-ed-heading text-[15px] font-bold text-ed-ink">
                {step.title}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
