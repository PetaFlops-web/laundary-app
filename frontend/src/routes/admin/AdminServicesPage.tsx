import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Skeleton } from '../../components/feedback/Skeleton'
import { useToast } from '../../components/feedback/toast-context'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Modal } from '../../components/ui/Modal'
import { ServiceFormModal } from '../../features/services/components/ServiceFormModal'
import { useAdminServices, useDeleteService } from '../../features/services/hooks/useServices'
import { SERVICE_TYPE_LABEL, SERVICE_UNIT_LABEL } from '../../features/services/types/service.schema'
import type { Service } from '../../features/services/types/service.dto'
import { getApiErrorMessage } from '../../utils/api-error'
import { formatDuration, formatIDR } from '../../utils/format'

/** FR-11: kelola layanan (admin). */
export function AdminServicesPage() {
  const toast = useToast()
  const { data, isLoading, isError } = useAdminServices()
  const deleteService = useDeleteService()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Service | null>(null)
  const [deleting, setDeleting] = useState<Service | null>(null)

  const services = data ?? []

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (service: Service) => {
    setEditing(service)
    setFormOpen(true)
  }

  const confirmDelete = async () => {
    if (!deleting) {
      return
    }

    try {
      const result = await deleteService.mutateAsync(deleting.id)
      toast.show({ variant: 'success', message: result.message })
      setDeleting(null)
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal menghapus layanan.'),
      })
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy">Kelola Layanan</h1>
          <p className="mt-1 text-sm text-muted">
            Layanan aktif tampil di katalog publik. Layanan yang sudah dipakai hanya dapat
            dinonaktifkan.
          </p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          Tambah Layanan
        </Button>
      </div>

      {isLoading && <Skeleton className="h-64 w-full rounded-3xl" />}

      {isError && (
        <p className="text-sm text-red-600">Gagal memuat layanan. Silakan muat ulang halaman.</p>
      )}

      {!isLoading && !isError && services.length === 0 && (
        <p className="text-sm text-muted">Belum ada layanan.</p>
      )}

      {services.length > 0 && (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-line-soft bg-tint text-left text-xs font-semibold text-muted">
                  <th className="px-4 py-3">Nama</th>
                  <th className="px-4 py-3">Tipe</th>
                  <th className="px-4 py-3">Harga</th>
                  <th className="px-4 py-3">Estimasi</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service.id} className="border-b border-line-soft last:border-0">
                    <td className="px-4 py-3">
                      <span className="font-semibold text-navy">{service.name}</span>
                      {service.description && (
                        <span className="mt-0.5 block text-xs text-muted">
                          {service.description}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={service.type === 'EXPRESS' ? 'brand' : 'neutral'}>
                        {SERVICE_TYPE_LABEL[service.type]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-ink">
                      {formatIDR(service.price)}{' '}
                      <span className="text-xs text-muted">
                        {SERVICE_UNIT_LABEL[service.unit]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-ink">{formatDuration(service.estimatedHours)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={service.isActive ? 'success' : 'neutral'}>
                        {service.isActive ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEdit(service)}
                          leftIcon={<Pencil className="h-3.5 w-3.5" />}
                        >
                          Ubah
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setDeleting(service)}
                          leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                        >
                          Hapus
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ServiceFormModal open={formOpen} service={editing} onClose={() => setFormOpen(false)} />

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Hapus layanan?"
        description={
          deleting
            ? `"${deleting.name}" akan dihapus bila belum pernah dipakai; jika sudah dipakai, layanan hanya dinonaktifkan.`
            : undefined
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Batal
            </Button>
            <Button variant="danger" isLoading={deleteService.isPending} onClick={confirmDelete}>
              Ya, Hapus
            </Button>
          </>
        }
      />
    </div>
  )
}
