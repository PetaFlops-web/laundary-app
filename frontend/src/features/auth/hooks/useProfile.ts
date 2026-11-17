import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import { authService } from '../services/auth.service'
import { useAuthStore } from './useAuthStore'
import type { User } from '../types/auth.dto'
import type { ChangePasswordInput, ProfileInput } from '../types/profile.schema'

export const profileQueryKey = ['auth', 'me'] as const

/** Profil pengguna saat ini (FR-07). Menyinkronkan store dengan data terbaru. */
export function useProfile(): UseQueryResult<User> {
  const updateUser = useAuthStore((state) => state.updateUser)

  return useQuery<User>({
    queryKey: profileQueryKey,
    queryFn: async () => {
      const user = await authService.getMe()
      updateUser(user)
      return user
    },
  })
}

/** Ubah profil (FR-07). */
export function useUpdateProfile(): UseMutationResult<User, unknown, ProfileInput> {
  const queryClient = useQueryClient()
  const updateUser = useAuthStore((state) => state.updateUser)

  return useMutation({
    mutationFn: (payload: ProfileInput) => authService.updateProfile(payload),
    onSuccess: (user) => {
      updateUser(user)
      queryClient.setQueryData(profileQueryKey, user)
    },
  })
}

/** Ganti kata sandi (FR-05). */
export function useChangePassword(): UseMutationResult<
  void,
  unknown,
  ChangePasswordInput
> {
  return useMutation({
    mutationFn: (payload: ChangePasswordInput) =>
      authService.changePassword({
        currentPassword: payload.currentPassword,
        newPassword: payload.newPassword,
      }),
  })
}
