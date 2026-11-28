import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import {
  couriersService,
  type PaginatedCouriers,
} from '../services/couriers.service'
import type {
  Courier,
  CreateCourierInput,
  QueryCouriersParams,
  UpdateCourierInput,
} from '../types/courier.dto'

export const couriersQueryKey = ['couriers', 'admin'] as const
export const activeCouriersQueryKey = ['couriers', 'active'] as const

export function useAdminCouriers(
  params?: QueryCouriersParams,
): UseQueryResult<PaginatedCouriers> {
  return useQuery<PaginatedCouriers>({
    queryKey: [...couriersQueryKey, params],
    queryFn: () => couriersService.listAll(params),
  })
}

export function useActiveCouriers(): UseQueryResult<Courier[]> {
  return useQuery<Courier[]>({
    queryKey: activeCouriersQueryKey,
    queryFn: () => couriersService.listActive(),
  })
}

function useInvalidateCouriers(): () => Promise<void> {
  const queryClient = useQueryClient()

  return async () => {
    await queryClient.invalidateQueries({ queryKey: couriersQueryKey })
    await queryClient.invalidateQueries({ queryKey: activeCouriersQueryKey })
  }
}

export function useCreateCourier(): UseMutationResult<
  Courier,
  unknown,
  CreateCourierInput
> {
  const invalidate = useInvalidateCouriers()

  return useMutation({
    mutationFn: (payload: CreateCourierInput) => couriersService.create(payload),
    onSuccess: () => invalidate(),
  })
}

export function useUpdateCourier(): UseMutationResult<
  Courier,
  unknown,
  { id: string; payload: UpdateCourierInput }
> {
  const invalidate = useInvalidateCouriers()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateCourierInput }) =>
      couriersService.update(id, payload),
    onSuccess: () => invalidate(),
  })
}

export function useUpdateCourierStatus(): UseMutationResult<
  Courier,
  unknown,
  { id: string; isActive: boolean }
> {
  const invalidate = useInvalidateCouriers()

  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      couriersService.updateStatus(id, isActive),
    onSuccess: () => invalidate(),
  })
}

export function useRemoveCourier(): UseMutationResult<
  { success: boolean; message: string },
  unknown,
  string
> {
  const invalidate = useInvalidateCouriers()

  return useMutation({
    mutationFn: (id: string) => couriersService.remove(id),
    onSuccess: () => invalidate(),
  })
}
