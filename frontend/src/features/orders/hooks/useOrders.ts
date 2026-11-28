import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import type { Paginated } from '../../../types/api'
import { ordersService } from '../services/orders.service'
import type {
  CreateOrderInput,
  Order,
  QueryOrdersParams,
  SetPriceInput,
  UpdateOrderStatusInput,
  WeighOrderInput,
} from '../types/order.dto'

export const ordersQueryKey = ['orders'] as const

interface QueryIntervalOptions {
  refetchInterval?: number | false
  enabled?: boolean
}

/** FR-35: daftar pesanan pelanggan. */
export function useMyOrders(
  params: QueryOrdersParams,
  options?: QueryIntervalOptions,
): UseQueryResult<Paginated<Order>> {
  return useQuery({
    queryKey: [...ordersQueryKey, 'me', params],
    queryFn: () => ordersService.listMine(params),
    ...options,
  })
}

/** FR-35: detail pesanan pelanggan. */
export function useMyOrder(
  id: string | undefined,
  options?: QueryIntervalOptions,
): UseQueryResult<Order> {
  return useQuery({
    queryKey: [...ordersQueryKey, 'me', 'detail', id],
    queryFn: () => ordersService.getMine(id as string),
    enabled: Boolean(id),
    ...options,
  })
}

/** FR-31: daftar pesanan (admin). */
export function useAdminOrders(
  params: QueryOrdersParams,
  options?: QueryIntervalOptions,
): UseQueryResult<Paginated<Order>> {
  return useQuery({
    queryKey: [...ordersQueryKey, 'admin', params],
    queryFn: () => ordersService.listAdmin(params),
    ...options,
  })
}

/** FR-31: detail pesanan (admin) termasuk log status, pembayaran, pengantaran. */
export function useAdminOrder(
  id: string | undefined,
  options?: QueryIntervalOptions,
): UseQueryResult<Order> {
  return useQuery({
    queryKey: [...ordersQueryKey, 'admin', 'detail', id],
    queryFn: () => ordersService.getAdmin(id as string),
    enabled: Boolean(id),
    ...options,
  })
}

function useInvalidateOrders() {
  const queryClient = useQueryClient()

  return () => queryClient.invalidateQueries({ queryKey: ordersQueryKey })
}

/** FR-30: buat pesanan (dari booking CONFIRMED atau walk-in). */
export function useCreateOrder(): UseMutationResult<Order, unknown, CreateOrderInput> {
  const invalidate = useInvalidateOrders()

  return useMutation({
    mutationFn: (payload: CreateOrderInput) => ordersService.create(payload),
    onSuccess: () => {
      void invalidate()
    },
  })
}

/** FR-32: catat berat. */
export function useWeighOrder(): UseMutationResult<
  Order,
  unknown,
  { id: string; payload: WeighOrderInput }
> {
  const invalidate = useInvalidateOrders()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: WeighOrderInput }) =>
      ordersService.weigh(id, payload),
    onSuccess: () => {
      void invalidate()
    },
  })
}

/** FR-33: tetapkan harga. */
export function useSetOrderPrice(): UseMutationResult<
  Order,
  unknown,
  { id: string; payload: SetPriceInput }
> {
  const invalidate = useInvalidateOrders()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: SetPriceInput }) =>
      ordersService.setPrice(id, payload),
    onSuccess: () => {
      void invalidate()
    },
  })
}

/** FR-34: ubah status pesanan. */
export function useUpdateOrderStatus(): UseMutationResult<
  Order,
  unknown,
  { id: string; payload: UpdateOrderStatusInput }
> {
  const invalidate = useInvalidateOrders()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateOrderStatusInput }) =>
      ordersService.updateStatus(id, payload),
    onSuccess: () => {
      void invalidate()
    },
  })
}

export const remindersQueryKey = ['orders', 'reminders'] as const

/** FR-37: pesanan menunggu pembayaran yang melewati batas pengingat. */
export function usePaymentReminders(): UseQueryResult<Order[]> {
  return useQuery<Order[]>({
    queryKey: [...remindersQueryKey, 'payment'],
    queryFn: () => ordersService.listPaymentReminders(),
  })
}

/** FR-38: pesanan selesai yang belum diambil melewati batas hari. */
export function useSelfPickupReminders(): UseQueryResult<Order[]> {
  return useQuery<Order[]>({
    queryKey: [...remindersQueryKey, 'self-pickup'],
    queryFn: () => ordersService.listSelfPickupReminders(),
  })
}
