import { api } from '../../../services/api'
import type { Paginated } from '../../../types/api'
import type { ManagedUser, QueryUsersParams } from '../types/user.dto'

export const usersService = {
  /** GET /admin/users — FR-08. */
  async list(params: QueryUsersParams): Promise<Paginated<ManagedUser>> {
    const response = await api.get<Paginated<ManagedUser>>('/admin/users', { params })

    return response.data
  },

  /** PATCH /admin/users/:id/status — aktif/nonaktifkan akun (FR-08). */
  async updateStatus(id: string, isActive: boolean): Promise<ManagedUser> {
    const response = await api.patch<ManagedUser>(`/admin/users/${id}/status`, { isActive })

    return response.data
  },
}
