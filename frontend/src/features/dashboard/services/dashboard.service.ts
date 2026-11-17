import { api } from '../../../services/api'
import type { DashboardStats, QueryDashboardParams } from '../types/dashboard.dto'

export const dashboardService = {
  /** GET /admin/dashboard — ringkasan statistik (FR-36). */
  async getStats(params: QueryDashboardParams): Promise<DashboardStats> {
    const response = await api.get<DashboardStats>('/admin/dashboard', { params })

    return response.data
  },
}
