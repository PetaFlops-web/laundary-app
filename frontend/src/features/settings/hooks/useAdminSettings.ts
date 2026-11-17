import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import { settingsService } from '../services/settings.service'
import type { AdminSettings, UpdateSettingsInput } from '../types/settings.dto'

export const adminSettingsQueryKey = ['settings', 'admin'] as const
export const publicSettingsQueryKey = ['settings', 'public'] as const

/** FR-15: pengaturan lengkap untuk admin. */
export function useAdminSettings(): UseQueryResult<AdminSettings> {
  return useQuery<AdminSettings>({
    queryKey: adminSettingsQueryKey,
    queryFn: () => settingsService.getAdmin(),
  })
}

/** FR-15: ubah pengaturan usaha. */
export function useUpdateSettings(): UseMutationResult<
  AdminSettings,
  unknown,
  UpdateSettingsInput
> {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpdateSettingsInput) => settingsService.updateAdmin(payload),
    onSuccess: (settings) => {
      queryClient.setQueryData(adminSettingsQueryKey, settings)
      // Halaman publik memakai data ini — segarkan agar perubahan langsung terlihat.
      void queryClient.invalidateQueries({ queryKey: publicSettingsQueryKey })
    },
  })
}
