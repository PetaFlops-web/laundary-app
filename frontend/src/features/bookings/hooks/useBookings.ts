import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import type { Paginated } from '../../../types/api'
import { bookingsService } from '../services/bookings.service'
import type {
  Booking,
  CreateBookingInput,
  QueryBookingsParams,
  UpdateBookingStatusInput,
} from '../types/booking.dto'

export const bookingsQueryKey = ['bookings'] as const

/** FR-22: riwayat booking pelanggan. */
export function useMyBookings(params: QueryBookingsParams): UseQueryResult<Paginated<Booking>> {
  return useQuery({
    queryKey: [...bookingsQueryKey, 'me', params],
    queryFn: () => bookingsService.listMine(params),
  })
}

/** FR-22: detail booking pelanggan. */
export function useMyBooking(id: string | undefined): UseQueryResult<Booking> {
  return useQuery({
    queryKey: [...bookingsQueryKey, 'me', 'detail', id],
    queryFn: () => bookingsService.getMine(id as string),
    enabled: Boolean(id),
  })
}

/** FR-20: buat booking. */
export function useCreateBooking(): UseMutationResult<Booking, unknown, CreateBookingInput> {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateBookingInput) => bookingsService.create(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookingsQueryKey }),
  })
}

/** FR-23: batalkan booking. */
export function useCancelBooking(): UseMutationResult<Booking, unknown, string> {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => bookingsService.cancelMine(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookingsQueryKey }),
  })
}

/** FR-24: daftar booking untuk admin. */
export function useAdminBookings(params: QueryBookingsParams): UseQueryResult<Paginated<Booking>> {
  return useQuery({
    queryKey: [...bookingsQueryKey, 'admin', params],
    queryFn: () => bookingsService.listAdmin(params),
  })
}

/** FR-24: detail booking (admin). */
export function useAdminBooking(id: string | undefined): UseQueryResult<Booking> {
  return useQuery({
    queryKey: [...bookingsQueryKey, 'admin', 'detail', id],
    queryFn: () => bookingsService.getAdmin(id as string),
    enabled: Boolean(id),
  })
}

/** FR-25: konfirmasi / tolak booking. */
export function useUpdateBookingStatus(): UseMutationResult<
  Booking,
  unknown,
  { id: string; payload: UpdateBookingStatusInput }
> {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateBookingStatusInput }) =>
      bookingsService.updateStatusAdmin(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookingsQueryKey }),
  })
}
