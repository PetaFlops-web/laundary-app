import { api } from '../../../services/api'
import type { Paginated } from '../../../types/api'
import type { Payment, QueryPaymentsParams } from '../types/payment.dto'

export const paymentsService = {
  // ─── Pelanggan (FR-40..FR-42, FR-44) ──────────────────────────────
  /** POST /orders/me/:id/payments — buat transaksi pembayaran. */
  async createForOrder(orderId: string): Promise<Payment> {
    const response = await api.post<Payment>(`/orders/me/${orderId}/payments`)

    return response.data
  },

  /** GET /orders/me/:id/payment — status pembayaran (bisa `null` bila belum ada). */
  async getMyPayment(orderId: string): Promise<Payment | null> {
    const response = await api.get<Payment | null>(`/orders/me/${orderId}/payment`)

    return response.data
  },

  // ─── Admin (FR-43, FR-45) ─────────────────────────────────────────
  /** GET /admin/payments */
  async listAdmin(params: QueryPaymentsParams): Promise<Paginated<Payment>> {
    const response = await api.get<Paginated<Payment>>('/admin/payments', { params })

    return response.data
  },

  /** GET /admin/orders/:id/payments */
  async listOrderPayments(orderId: string): Promise<Payment[]> {
    const response = await api.get<Payment[]>(`/admin/orders/${orderId}/payments`)

    return response.data
  },

  /** POST /admin/orders/:id/mark-paid-cash — FR-45 (khusus pesanan walk-in). */
  async markPaidCash(orderId: string): Promise<Payment> {
    const response = await api.post<Payment>(`/admin/orders/${orderId}/mark-paid-cash`)

    return response.data
  },

  /** POST /admin/orders/:id/payments/sync — sinkronkan status pembayaran pesanan dengan Midtrans. */
  async syncOrderPayments(orderId: string): Promise<Payment[]> {
    const response = await api.post<Payment[]>(`/admin/orders/${orderId}/payments/sync`)

    return response.data
  },
}
