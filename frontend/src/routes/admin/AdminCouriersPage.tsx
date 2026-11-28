import {
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Trash2,
  Truck,
} from 'lucide-react'
import { useState } from 'react'
import { Skeleton } from '../../components/feedback/Skeleton'
import { useToast } from '../../components/feedback/toast-context'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { CourierModal } from '../../features/couriers/components/CourierModal'
import {
  useAdminCouriers,
  useRemoveCourier,
  useUpdateCourierStatus,
} from '../../features/couriers/hooks/useCouriers'
import type { Courier } from '../../features/couriers/types/courier.dto'
import { getApiErrorMessage } from '../../utils/api-error'

export function AdminCouriersPage() {
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCourier, setEditingCourier] = useState<Courier | null>(null)
  const [deletingCourier, setDeletingCourier] = useState<Courier | null>(null)

  const { data, isLoading, isError } = useAdminCouriers({
    search: search || undefined,
    isActive: statusFilter === 'ACTIVE' ? true : statusFilter === 'INACTIVE' ? false : undefined,
    limit: 100,
  })

  const updateStatus = useUpdateCourierStatus()
  const removeCourier = useRemoveCourier()

  const couriers = data?.data ?? []

  const openCreate = () => {
    setEditingCourier(null)
    setModalOpen(true)
  }

  const openEdit = (courier: Courier) => {
    setEditingCourier(courier)
    setModalOpen(true)
  }

  const handleToggleStatus = async (courier: Courier) => {
    try {
      await updateStatus.mutateAsync({
        id: courier.id,
        isActive: !courier.isActive,
      })
      toast.show({
        variant: 'success',
        message: `Status kurir ${courier.name} berhasil diubah menjadi ${
          !courier.isActive ? 'Aktif' : 'Nonaktif'
        }.`,
      })
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal mengubah status kurir.'),
      })
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingCourier) return

    try {
      const res = await removeCourier.mutateAsync(deletingCourier.id)
      toast.show({
        variant: 'success',
        message: res.message,
      })
      setDeletingCourier(null)
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal menghapus kurir.'),
      })
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy">Manajemen Kurir</h1>
          <p className="mt-1 text-sm text-muted">
            Kelola data kurir reusable untuk penjemputan pakaian kotor dan pengantaran cucian bersih.
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Tambah Kurir
        </Button>
      </div>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="w-full sm:w-72">
            <Input
              placeholder="Cari nama, no. HP, atau plat..."
              leftIcon={<Search className="h-4 w-4" />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-line-soft bg-surface-muted p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setStatusFilter('ALL')}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                statusFilter === 'ALL'
                  ? 'bg-white text-navy shadow-sm'
                  : 'text-muted hover:text-navy'
              }`}
            >
              Semua
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('ACTIVE')}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                statusFilter === 'ACTIVE'
                  ? 'bg-white text-navy shadow-sm'
                  : 'text-muted hover:text-navy'
              }`}
            >
              Aktif
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('INACTIVE')}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                statusFilter === 'INACTIVE'
                  ? 'bg-white text-navy shadow-sm'
                  : 'text-muted hover:text-navy'
              }`}
            >
              Nonaktif
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-2 py-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : isError ? (
          <p className="py-6 text-center text-sm text-red-600">Gagal memuat data kurir.</p>
        ) : couriers.length === 0 ? (
          <div className="py-12 text-center text-muted">
            <Truck className="mx-auto h-10 w-10 text-muted/40 mb-2" />
            <p className="text-sm font-medium">Belum ada data kurir.</p>
            <p className="text-xs mt-1">
              Klik tombol &quot;Tambah Kurir&quot; untuk menambahkan kurir pertama Anda.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line-soft text-xs font-bold uppercase tracking-wider text-muted">
                <tr>
                  <th className="py-3 px-3">Kurir</th>
                  <th className="py-3 px-3">No. WhatsApp</th>
                  <th className="py-3 px-3">Plat Kendaraan</th>
                  <th className="py-3 px-3">Tugas</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {couriers.map((courier) => (
                  <tr key={courier.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-3">
                      <p className="font-semibold text-navy">{courier.name}</p>
                    </td>
                    <td className="py-3.5 px-3">
                      <a
                        href={`https://wa.me/${courier.phone.replace(/^0/, '62').replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-brand hover:underline"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        {courier.phone}
                      </a>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="font-mono text-xs text-muted">
                        {courier.vehiclePlate || '—'}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-xs text-muted">
                      <span className="font-semibold text-navy">
                        {courier._count?.bookings ?? 0}
                      </span>{' '}
                      Jemput ·{' '}
                      <span className="font-semibold text-navy">
                        {courier._count?.deliveries ?? 0}
                      </span>{' '}
                      Antar
                    </td>
                    <td className="py-3.5 px-3">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(courier)}
                        className="cursor-pointer"
                        title="Klik untuk mengubah status"
                      >
                        <Badge variant={courier.isActive ? 'success' : 'neutral'}>
                          {courier.isActive ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      </button>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEdit(courier)}
                          title="Ubah data"
                        >
                          <Pencil className="h-4 w-4 text-muted hover:text-navy" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeletingCourier(courier)}
                          title="Hapus / Nonaktifkan"
                        >
                          <Trash2 className="h-4 w-4 text-red-500 hover:text-red-700" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <CourierModal
        open={modalOpen}
        courier={editingCourier}
        onClose={() => setModalOpen(false)}
      />

      <Modal
        open={Boolean(deletingCourier)}
        onClose={() => setDeletingCourier(null)}
        title="Hapus Kurir?"
        description={
          deletingCourier
            ? `Apakah Anda yakin ingin menghapus kurir "${deletingCourier.name}"? Jika kurir sudah memiliki riwayat tugas, kurir hanya akan dinonaktifkan.`
            : undefined
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setDeletingCourier(null)}>
              Batal
            </Button>
            <Button
              variant="danger"
              isLoading={removeCourier.isPending}
              onClick={handleConfirmDelete}
            >
              Ya, Hapus
            </Button>
          </>
        }
      />
    </div>
  )
}
