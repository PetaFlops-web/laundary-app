import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { dashboardService } from '../services/dashboard.service'
import type { DashboardStats, QueryDashboardParams } from '../types/dashboard.dto'

export const dashboardQueryKey = ['dashboard'] as const

interface QueryIntervalOptions {
  refetchInterval?: number | false
}

/** FR-36: ringkasan statistik dasbor admin. */
export function useDashboardStats(
  params: QueryDashboardParams,
  options?: QueryIntervalOptions,
): UseQueryResult<DashboardStats> {
  return useQuery<DashboardStats>({
    queryKey: [...dashboardQueryKey, params],
    queryFn: () => dashboardService.getStats(params),
    ...options,
  })
}
