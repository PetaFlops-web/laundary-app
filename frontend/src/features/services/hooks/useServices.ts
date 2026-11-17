import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import { servicesService } from '../services/services.service'
import type { CreateServiceInput, Service, UpdateServiceInput } from '../types/service.dto'

export const servicesQueryKey = ['services'] as const
export const adminServicesQueryKey = ['services', 'admin'] as const

/** Daftar layanan aktif untuk halaman publik (FR-10). */
export function useServices(): UseQueryResult<Service[]> {
  return useQuery<Service[]>({
    queryKey: servicesQueryKey,
    queryFn: () => servicesService.list(),
  })
}

/** Daftar seluruh layanan untuk admin (FR-11). */
export function useAdminServices(): UseQueryResult<Service[]> {
  return useQuery<Service[]>({
    queryKey: adminServicesQueryKey,
    queryFn: () => servicesService.listAll(),
  })
}

function useInvalidateServices(): () => Promise<void> {
  const queryClient = useQueryClient()

  return async () => {
    await queryClient.invalidateQueries({ queryKey: servicesQueryKey })
  }
}

/** FR-11: buat layanan. */
export function useCreateService(): UseMutationResult<Service, unknown, CreateServiceInput> {
  const invalidate = useInvalidateServices()

  return useMutation({
    mutationFn: (payload: CreateServiceInput) => servicesService.create(payload),
    onSuccess: () => {
      void invalidate()
    },
  })
}

/** FR-11: ubah layanan. */
export function useUpdateService(): UseMutationResult<
  Service,
  unknown,
  { id: string; payload: UpdateServiceInput }
> {
  const invalidate = useInvalidateServices()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateServiceInput }) =>
      servicesService.update(id, payload),
    onSuccess: () => {
      void invalidate()
    },
  })
}

/** FR-11: hapus / nonaktifkan layanan. */
export function useDeleteService(): UseMutationResult<{ message: string }, unknown, string> {
  const invalidate = useInvalidateServices()

  return useMutation({
    mutationFn: (id: string) => servicesService.remove(id),
    onSuccess: () => {
      void invalidate()
    },
  })
}
