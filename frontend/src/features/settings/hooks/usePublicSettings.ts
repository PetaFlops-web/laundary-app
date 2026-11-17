import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { settingsService } from '../services/settings.service'
import type { PublicSettings } from '../types/settings.dto'

export const publicSettingsQueryKey = ['settings', 'public'] as const

/** Pengaturan usaha publik untuk halaman tanpa login (FR-14). */
export function usePublicSettings(): UseQueryResult<PublicSettings> {
  return useQuery<PublicSettings>({
    queryKey: publicSettingsQueryKey,
    queryFn: () => settingsService.getPublic(),
    staleTime: 1000 * 60 * 30,
  })
}
