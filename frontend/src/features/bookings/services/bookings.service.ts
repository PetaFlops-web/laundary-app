import { api } from '../../../services/api'
import type { Paginated } from '../../../types/api'
import type {
  Booking,
  CreateBookingInput,
  QueryBookingsParams,
  UpdateBookingStatusInput,
} from '../types/booking.dto'

export const bookingsService = {
  /** POST /bookings — FR-20. */
  async create(payload: CreateBookingInput): Promise<Booking> {
    const response = await api.post<Booking>('/bookings', payload)
    return response.data
  },

  /** GET /bookings/me — FR-22. */
  async listMine(params: QueryBookingsParams = {}): Promise<Paginated<Booking>> {
    const response = await api.get<Paginated<Booking>>('/bookings/me', { params })
    return response.data
  },

  /** GET /bookings/me/:id — FR-22. */
  async getMine(id: string): Promise<Booking> {
    const response = await api.get<Booking>(`/bookings/me/${id}`)
    return response.data
  },

  /** PATCH /bookings/me/:id/cancel — FR-23. */
  async cancelMine(id: string): Promise<Booking> {
    const response = await api.patch<Booking>(`/bookings/me/${id}/cancel`)
    return response.data
  },

  /** GET /admin/bookings — FR-24. */
  async listAdmin(params: QueryBookingsParams = {}): Promise<Paginated<Booking>> {
    const response = await api.get<Paginated<Booking>>('/admin/bookings', { params })
    return response.data
  },

  /** GET /admin/bookings/:id — FR-24. */
  async getAdmin(id: string): Promise<Booking> {
    const response = await api.get<Booking>(`/admin/bookings/${id}`)
    return response.data
  },

  /** PATCH /admin/bookings/:id/status — FR-25. */
  async updateStatusAdmin(id: string, payload: UpdateBookingStatusInput): Promise<Booking> {
    const response = await api.patch<Booking>(`/admin/bookings/${id}/status`, payload)
    return response.data
  },
}
