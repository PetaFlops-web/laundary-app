import {
  ArrowRight,
  CheckCircle2,
  Home,
  PackageCheck,
  Printer,
  RefreshCw,
  Sparkles,
} from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Skeleton } from '../components/feedback/Skeleton'
import { Reveal } from '../components/ui/Reveal'
import { LaundryReceipt } from '../features/orders/components/LaundryReceipt'
import { useMyOrder } from '../features/orders/hooks/useOrders'
import { useMyPayment } from '../features/payments/hooks/usePayments'

/**
 * Halaman Konfirmasi Transaksi Pembayaran Berhasil & Cetak Struk Resmi.
 * Diselaraskan dengan desain editorial 60-30-10 (`#F4F8FB`, `#E5F2FF`, `#20648A`, Coral `#FF6082`).
 */
export function PaymentSuccessPage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()

  const queryOrderId = searchParams.get('orderId') || searchParams.get('order_id')
  const resolvedOrderId = id || queryOrderId || undefined

  const {
    data: payment,
    isLoading: loadingPayment,
    refetch: refetchPayment,
    isFetching: fetchingPayment,
  } = useMyPayment(resolvedOrderId, {
    refetchInterval: 2500,
  })

  const {
    data: order,
    isLoading: loadingOrder,
    refetch: refetchOrder,
  } = useMyOrder(resolvedOrderId, {
    refetchInterval: 2500,
  })

  const isLoading = loadingPayment || loadingOrder
  const isPaid = payment?.status === 'PAID' || order?.status === 'PAID'

  const handlePrint = () => {
    window.print()
  }

  const handleManualSync = async () => {
    await Promise.all([refetchPayment(), refetchOrder()])
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="space-y-6 text-center">
          <Skeleton className="mx-auto h-16 w-16 rounded-full" />
          <Skeleton className="mx-auto h-7 w-56 rounded-xl" />
          <Skeleton className="mx-auto h-4 w-80 rounded-lg" />
          <Skeleton className="h-64 w-full rounded-3xl" />
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center sm:px-6">
        <div className="space-y-4 rounded-3xl border border-ed-sky-soft/75 bg-white p-8">
          <p className="font-ed-heading text-base font-bold text-ed-ink">Pesanan Tidak Ditemukan</p>
          <p className="font-ed-body text-sm text-ed-body">
            Data transaksi atau pesanan tidak dapat dimuat. Pastikan tautan transaksi valid.
          </p>
          <div className="pt-2">
            <Link
              to="/profil?tab=orders"
              className="inline-flex h-10 items-center justify-center rounded-full bg-ed-coral px-5 font-ed-body text-sm font-semibold text-ed-coral-ink transition-colors hover:bg-ed-coral-hover"
            >
              Buka Riwayat Pesanan
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 md:py-12 print:w-full print:max-w-none print:p-0">
      {/* Header status perayaan sukses (Hanya di layar, sembunyikan saat cetak) */}
      <div className="flex flex-col items-center text-center print:hidden">
        <div className="animate-ed-scale-in flex h-12 w-12 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep ring-4 ring-white shadow-xs">
          <CheckCircle2 className="h-6 w-6 stroke-[2.5]" aria-hidden="true" />
        </div>

        <div
          style={{ animationDelay: '70ms' }}
          className="animate-ed-fade-up mt-3 inline-flex items-center gap-1.5 rounded-full border border-ed-sky-soft bg-ed-ice px-3.5 py-1 font-ed-body text-xs font-semibold text-ed-sky-deep"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Transaksi Terverifikasi Sukses</span>
        </div>

        <h1
          style={{ animationDelay: '130ms' }}
          className="animate-ed-fade-up mt-3 font-ed-heading text-[28px] font-bold leading-tight tracking-[-0.01em] text-ed-ink sm:text-[32px]"
        >
          {isPaid ? (
            <>
              Pembayaran{' '}
              <span className="font-ed-serif italic font-bold text-ed-sky-deep">Berhasil!</span>
            </>
          ) : (
            'Memverifikasi Pembayaran…'
          )}
        </h1>
        <p className="mt-2 max-w-md font-ed-body text-sm leading-relaxed text-ed-body">
          {isPaid
            ? 'Terima kasih! Tagihan pesanan cucian Anda telah lunas. Tim Achilla Laundry segera memproses cucian Anda sesuai standar operasional.'
            : 'Sistem sedang menyinkronkan status transaksi pembayaran Anda dengan payment gateway…'}
        </p>

        {!isPaid && (
          <div className="mt-4">
            <button
              type="button"
              disabled={fetchingPayment}
              onClick={handleManualSync}
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-ed-sky bg-white px-4 font-ed-body text-xs font-semibold text-ed-ink transition-colors hover:bg-ed-ice disabled:opacity-60"
            >
              <RefreshCw
                className={fetchingPayment ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'}
                aria-hidden="true"
              />
              <span>Sinkronkan Sekarang</span>
            </button>
          </div>
        )}
      </div>

      {/* ─── NOTA / STRUK RESMI LAUNDRY (Tampil di Layar & Satu-satunya yang Dicetak) ─── */}
      <div className="mt-8 print:mt-0 print:w-full">
        <LaundryReceipt order={order} payment={payment} />
      </div>

      {/* Informasi Alur Langkah Selanjutnya */}
      <Reveal
        delayMs={80}
        className="mt-6 rounded-3xl border border-ed-sky-soft/75 bg-white p-6 text-left print:hidden"
      >
        <h2 className="font-ed-heading text-xs font-bold uppercase tracking-wider text-ed-sky-deep">
          Alur Langkah Selanjutnya
        </h2>
        <ol className="mt-4 space-y-3 font-ed-body text-sm leading-relaxed text-ed-body">
          <li className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ed-sky-deep font-ed-mono text-xs font-bold text-white">
              1
            </span>
            <span>Cucian Anda telah masuk ke dalam antrean pengerjaan outlet.</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ed-sky-deep font-ed-mono text-xs font-bold text-white">
              2
            </span>
            <span>
              Pantau progres cuci kiloan secara asinkron dan real-time di halaman pelacakan pesanan.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ed-sky-deep font-ed-mono text-xs font-bold text-white">
              3
            </span>
            <span>
              Setelah proses cuci &amp; setrika selesai, kurir kami akan mengantarkan cucian ke
              alamat tujuan Anda.
            </span>
          </li>
        </ol>
      </Reveal>

      {/* Aksi Navigasi & Cetak */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={`/orders/${order.id}`}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-ed-coral px-5 font-ed-body text-sm font-semibold text-ed-coral-ink transition-colors hover:bg-ed-coral-hover"
          >
            <PackageCheck className="h-4 w-4" aria-hidden="true" />
            <span>Lacak Pesanan Saya</span>
          </Link>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-ed-sky bg-white px-5 font-ed-body text-sm font-semibold text-ed-ink transition-colors hover:bg-ed-ice"
          >
            <Printer className="h-4 w-4 text-ed-sky-deep" aria-hidden="true" />
            <span>Cetak Struk</span>
          </button>
        </div>

        <div className="flex items-center gap-4">
          <Link
            to="/profil?tab=orders"
            className="inline-flex items-center gap-1.5 font-ed-body text-sm font-semibold text-ed-sky-deep transition-colors hover:text-ed-ink"
          >
            <span>Riwayat di Profil</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-ed-body text-sm font-semibold text-ed-body transition-colors hover:text-ed-ink"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Beranda</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
