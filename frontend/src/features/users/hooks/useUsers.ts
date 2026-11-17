import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import type { Paginated } from '../../../types/api'
import { usersService } from '../services/users.service'
import type { ManagedUser, QueryUsersParams } from '../types/user.dto'

export const usersQueryKey = ['users'] as const

/** FR-08: daftar pengguna (admin). */
export function useAdminUsers(params: QueryUsersParams): UseQueryResult<Paginated<ManagedUser>> {
  return useQuery<Paginated<ManagedUser>>({
    queryKey: [...usersQueryKey, params],
    queryFn: () => usersService.list(params),
  })
}

/** FR-08: aktif/nonaktifkan akun. */
export function useUpdateUserStatus(): UseMutationResult<
  ManagedUser,
  unknown,
  { id: string; isActive: boolean }
> {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      usersService.updateStatus(id, isActive),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: usersQueryKey })
    },
  })
}
