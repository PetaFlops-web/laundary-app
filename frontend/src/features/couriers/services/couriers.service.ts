import { api } from '../../../services/api'
import type {
  Courier,
  CreateCourierInput,
  QueryCouriersParams,
  UpdateCourierInput,
} from '../types/courier.dto'

export interface PaginatedCouriers {
  data: Courier[]
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export const couriersService = {
  async listAll(params?: QueryCouriersParams): Promise<PaginatedCouriers> {
    const response = await api.get<PaginatedCouriers>('/admin/couriers', { params })
    return response.data
  },

  async listActive(): Promise<Courier[]> {
    const response = await api.get<Courier[]>('/admin/couriers/active')
    return response.data
  },

  async get(id: string): Promise<Courier> {
    const response = await api.get<Courier>(`/admin/couriers/${id}`)
    return response.data
  },

  async create(payload: CreateCourierInput): Promise<Courier> {
    const response = await api.post<Courier>('/admin/couriers', payload)
    return response.data
  },

  async update(id: string, payload: UpdateCourierInput): Promise<Courier> {
    const response = await api.patch<Courier>(`/admin/couriers/${id}`, payload)
    return response.data
  },

  async updateStatus(id: string, isActive: boolean): Promise<Courier> {
    const response = await api.patch<Courier>(`/admin/couriers/${id}/status`, { isActive })
    return response.data
  },

  async remove(id: string): Promise<{ success: boolean; message: string }> {
    const response = await api.delete<{ success: boolean; message: string }>(
      `/admin/couriers/${id}`,
    )
    return response.data
  },
}
