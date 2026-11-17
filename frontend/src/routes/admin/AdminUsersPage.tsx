import { useState } from 'react'
import { Skeleton } from '../../components/feedback/Skeleton'
import { useToast } from '../../components/feedback/toast-context'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Modal } from '../../components/ui/Modal'
import { Pagination } from '../../components/ui/Pagination'
import { UserFilters } from '../../features/users/components/UserFilters'
import { useAdminUsers, useUpdateUserStatus } from '../../features/users/hooks/useUsers'
import type { ManagedUser, QueryUsersParams } from '../../features/users/types/user.dto'
import { getApiErrorMessage } from '../../utils/api-error'
import { formatDateTime } from '../../utils/format'

/** FR-08: manajemen pengguna (admin). */
export function AdminUsersPage() {
  const toast = useToast()
  const [params, setParams] = useState<QueryUsersParams>({ page: 1, limit: 20 })
  const [target, setTarget] = useState<ManagedUser | null>(null)
  const { data, isLoading, isError } = useAdminUsers(params)
  const updateStatus = useUpdateUserStatus()

  const users = data?.data ?? []
  const meta = data?.meta

  const confirmToggle = async () => {
    if (!target) {
      return
    }

    try {
      const updated = await updateStatus.mutateAsync({ id: target.id, isActive: !target.isActive })
      toast.show({
        variant: 'success',
        message: updated.isActive
          ? `Akun ${updated.name} diaktifkan.`
          : `Akun ${updated.name} dinonaktifkan.`,
      })
      setTarget(null)
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal mengubah status akun.'),
      })
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy">Pengguna</h1>
        <p className="mt-1 text-sm text-muted">
          Kelola akun pelanggan dan admin, termasuk menonaktifkan akun.
        </p>
      </div>

      <Card>
        <UserFilters value={params} onChange={setParams} />
      </Card>

      {isLoading && <Skeleton className="h-64 w-full rounded-3xl" />}

      {isError && (
        <p className="text-sm text-red-600">Gagal memuat pengguna. Silakan muat ulang halaman.</p>
      )}

      {!isLoading && !isError && users.length === 0 && (
        <p className="text-sm text-muted">Tidak ada pengguna yang cocok dengan filter.</p>
      )}

      {users.length > 0 && (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead>
                <tr className="border-b border-line-soft bg-tint text-left text-xs font-semibold text-muted">
                  <th className="px-4 py-3">Nama</th>
                  <th className="px-4 py-3">Kontak</th>
                  <th className="px-4 py-3">Peran</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Login Terakhir</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-line-soft last:border-0">
                    <td className="px-4 py-3 font-semibold text-navy">{user.name}</td>
                    <td className="px-4 py-3">
                      <span className="text-ink">{user.email}</span>
                      <span className="mt-0.5 block text-xs text-muted">{user.phone}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={user.role === 'ADMIN' ? 'brand' : 'neutral'}>
                        {user.role === 'ADMIN' ? 'Admin' : 'Pelanggan'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={user.isActive ? 'success' : 'danger'}>
                        {user.isActive ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {user.lastLoginAt ? formatDateTime(user.lastLoginAt) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant={user.isActive ? 'danger' : 'outline'}
                        onClick={() => setTarget(user)}
                      >
                        {user.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {meta && (
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          onChange={(page) => setParams((prev) => ({ ...prev, page }))}
        />
      )}

      <Modal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title={target?.isActive ? 'Nonaktifkan akun?' : 'Aktifkan akun?'}
        description={
          target
            ? `${target.name} (${target.email}) akan ${target.isActive ? 'dinonaktifkan sehingga tidak bisa masuk' : 'diaktifkan kembali'}.`
            : undefined
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setTarget(null)}>
              Batal
            </Button>
            <Button
              type="button"
              variant={target?.isActive ? 'danger' : 'primary'}
              isLoading={updateStatus.isPending}
              onClick={confirmToggle}
            >
              Konfirmasi
            </Button>
          </>
        }
      />
    </div>
  )
}
