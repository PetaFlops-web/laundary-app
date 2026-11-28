import { CalendarDays, PackageCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BookingForm } from '../features/bookings/components/BookingForm'

/**
 * FR-20: Halaman Pemesanan / Buat Booking Cucian
 * Responsif selaras FigCraft `Booking (Logged in)` (3221) & `Mobile pesan` (4315).
 */
export function BookingFormPage() {
  return (
    <div className="bg-ed-bg">
      {/* Desktop Editorial White Header Strip (FigCraft 3221) */}
      <section className="sr-only border-b border-ed-sky-soft/45 bg-white md:not-sr-only">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="font-ed-heading text-[28px] font-bold tracking-[-0.01em] text-ed-ink sm:text-[32px]">
              Jadwalkan{' '}
              <span className="font-ed-serif italic font-bold text-ed-sky-deep">Penjemputan</span>{' '}
              Cucian Anda
            </h1>
            <p className="mt-1.5 max-w-xl font-ed-body text-sm leading-relaxed text-ed-body">
              Detail akun dan alamat profil Anda sudah terisi otomatis. Berat dan harga final akan
              ditetapkan admin setelah penimbangan resmi.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 self-start rounded-full border border-ed-sky-soft/75 bg-ed-bg px-4 py-2 font-ed-body text-xs sm:text-sm lg:self-center">
            <span className="flex items-center gap-1.5 text-ed-muted">
              <PackageCheck className="h-4 w-4 text-ed-sky-deep" aria-hidden="true" />
              Cek status atau transaksi?
            </span>
            <Link to="/profil?tab=orders" className="font-semibold text-ed-sky-deep hover:underline">
              Pesanan Saya →
            </Link>
            <span className="text-ed-sky-soft">|</span>
            <Link
              to="/profil?tab=bookings"
              className="flex items-center gap-1 font-semibold text-ed-sky-deep hover:underline"
            >
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              Riwayat
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 md:py-8">
        <BookingForm />
      </div>
    </div>
  )
}
