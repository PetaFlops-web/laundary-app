import { api } from '../../../services/api'
import type { Paginated, Service } from '../types/service.dto'

export const servicesService = {
  /** GET /services — hanya layanan aktif (FR-10). */
  async list(): Promise<Service[]> {
    const response = await api.get<Paginated<Service>>('/services', {
      params: { limit: 100 },
    })

    return response.data.data
  },
}
