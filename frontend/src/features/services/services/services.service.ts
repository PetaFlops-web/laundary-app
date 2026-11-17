import { api } from '../../../services/api'
import type { Paginated, Service } from '../types/service.dto'
import type { CreateServiceInput, UpdateServiceInput } from '../types/service.dto'

export const servicesService = {
  /** GET /services — hanya layanan aktif (FR-10). */
  async list(): Promise<Service[]> {
    const response = await api.get<Paginated<Service>>('/services', {
      params: { limit: 100 },
    })

    return response.data.data
  },

  /** GET /admin/services — semua layanan termasuk nonaktif (FR-11). */
  async listAll(): Promise<Service[]> {
    const response = await api.get<Service[]>('/admin/services')
    return response.data
  },

  /** POST /admin/services — FR-11. */
  async create(payload: CreateServiceInput): Promise<Service> {
    const response = await api.post<Service>('/admin/services', payload)
    return response.data
  },

  /** PATCH /admin/services/:id — FR-11. */
  async update(id: string, payload: UpdateServiceInput): Promise<Service> {
    const response = await api.patch<Service>(`/admin/services/${id}`, payload)
    return response.data
  },

  /** DELETE /admin/services/:id — hapus bila belum terpakai, selain itu dinonaktifkan (FR-11). */
  async remove(id: string): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`/admin/services/${id}`)
    return response.data
  },
}
