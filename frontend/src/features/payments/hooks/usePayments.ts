import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import type { Paginated } from '../../../types/api'
import { ordersQueryKey } from '../../orders/hooks/useOrders'
import { paymentsService } from '../services/payments.service'
import type { Payment, QueryPaymentsParams } from '../types/payment.dto'

export const paymentsQueryKey = ['payments'] as const

/** FR-40/FR-41: buat transaksi pembayaran Midtrans Snap untuk sebuah pesanan. */
export function useCreatePayment(): UseMutationResult<Payment, unknown, string> {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (orderId: string) => paymentsService.createForOrder(orderId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ordersQueryKey })
      void queryClient.invalidateQueries({ queryKey: paymentsQueryKey })
    },
  })
}

/** FR-42/FR-44: status pembayaran pesanan saya. */
export function useMyPayment(orderId: string | undefined): UseQueryResult<Payment | null> {
  return useQuery({
    queryKey: [...paymentsQueryKey, 'me', orderId],
    queryFn: () => paymentsService.getMyPayment(orderId as string),
    enabled: Boolean(orderId),
  })
}

/** FR-43: riwayat pembayaran (admin). */
export function useAdminPayments(
  params: QueryPaymentsParams,
): UseQueryResult<Paginated<Payment>> {
  return useQuery({
    queryKey: [...paymentsQueryKey, 'admin', params],
    queryFn: () => paymentsService.listAdmin(params),
  })
}

/** FR-43: pembayaran sebuah pesanan (admin). */
export function useOrderPayments(orderId: string | undefined): UseQueryResult<Payment[]> {
  return useQuery({
    queryKey: [...paymentsQueryKey, 'admin', 'order', orderId],
    queryFn: () => paymentsService.listOrderPayments(orderId as string),
    enabled: Boolean(orderId),
  })
}

/** FR-45: tandai terbayar tunai (pesanan walk-in). */
export function useMarkPaidCash(): UseMutationResult<Payment, unknown, string> {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (orderId: string) => paymentsService.markPaidCash(orderId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ordersQueryKey })
      void queryClient.invalidateQueries({ queryKey: paymentsQueryKey })
    },
  })
}
