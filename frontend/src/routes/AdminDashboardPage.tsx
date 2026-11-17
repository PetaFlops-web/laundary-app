import { Card } from '../components/ui/Card'
import { useAuthStore } from '../features/auth/hooks/useAuthStore'

/** Placeholder dasbor admin — statistik lengkap (FR-70) menyusul di Fase 4. */
export function AdminDashboardPage() {
  const user = useAuthStore((state) => state.user)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy">Dasbor Pengelolaan</h1>
        <p className="mt-1 text-sm text-muted">
          Selamat datang di area administrasi Achilla Laundry.
        </p>
      </div>

      <Card>
        <p className="text-sm text-ink">
          Masuk sebagai <strong className="text-navy">{user?.name}</strong> ({user?.email}).
        </p>
        <p className="mt-2 text-sm text-muted">
          Modul statistik, booking, pesanan, pembayaran, dan chat admin akan ditambahkan pada fase
          berikutnya.
        </p>
      </Card>
    </div>
  )
}
