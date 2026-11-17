import { BookingForm } from '../features/bookings/components/BookingForm'

/** FR-20: halaman pembuatan booking. */
export function BookingFormPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-navy">Buat Booking</h1>
      <p className="mt-1 text-sm text-muted">
        Isi detail pengambilan. Harga final ditetapkan admin setelah penimbangan.
      </p>

      <div className="mt-6">
        <BookingForm />
      </div>
    </div>
  )
}
