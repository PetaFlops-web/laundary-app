import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { servicesService } from '../services/services.service'
import type { Service } from '../types/service.dto'

export const servicesQueryKey = ['services'] as const

/** Daftar layanan aktif untuk halaman publik (FR-10). */
export function useServices(): UseQueryResult<Service[]> {
  return useQuery<Service[]>({
    queryKey: servicesQueryKey,
    queryFn: () => servicesService.list(),
  })
}
