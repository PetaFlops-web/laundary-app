import { api } from '../../../services/api'
import type { Paginated } from '../../../types/api'
import type {
  CreateOrderInput,
  Order,
  QueryOrdersParams,
  SetPriceInput,
  UpdateOrderStatusInput,
  WeighOrderInput,
} from '../types/order.dto'

export const ordersService = {
  // ─── Pelanggan (FR-35) ────────────────────────────────────────────
  /** GET /orders/me */
  async listMine(params: QueryOrdersParams): Promise<Paginated<Order>> {
    const response = await api.get<Paginated<Order>>('/orders/me', { params })

    return response.data
  },

  /** GET /orders/me/:id */
  async getMine(id: string): Promise<Order> {
    const response = await api.get<Order>(`/orders/me/${id}`)

    return response.data
  },

  // ─── Admin (FR-30..FR-35) ─────────────────────────────────────────
  /** GET /admin/orders */
  async listAdmin(params: QueryOrdersParams): Promise<Paginated<Order>> {
    const response = await api.get<Paginated<Order>>('/admin/orders', { params })

    return response.data
  },

  /** GET /admin/orders/:id */
  async getAdmin(id: string): Promise<Order> {
    const response = await api.get<Order>(`/admin/orders/${id}`)

    return response.data
  },

  /** POST /admin/orders — FR-30. */
  async create(payload: CreateOrderInput): Promise<Order> {
    const response = await api.post<Order>('/admin/orders', payload)

    return response.data
  },

  /** PATCH /admin/orders/:id/weigh — FR-32. */
  async weigh(id: string, payload: WeighOrderInput): Promise<Order> {
    const response = await api.patch<Order>(`/admin/orders/${id}/weigh`, payload)

    return response.data
  },

  /** PATCH /admin/orders/:id/price — FR-33. */
  async setPrice(id: string, payload: SetPriceInput): Promise<Order> {
    const response = await api.patch<Order>(`/admin/orders/${id}/price`, payload)

    return response.data
  },

  /** PATCH /admin/orders/:id/status — FR-34. */
  async updateStatus(id: string, payload: UpdateOrderStatusInput): Promise<Order> {
    const response = await api.patch<Order>(`/admin/orders/${id}/status`, payload)

    return response.data
  },

  // ─── Pengingat (FR-37, FR-38) ─────────────────────────────────────
  /** GET /admin/orders/reminders — pesanan menunggu bayar melewati batas hari. */
  async listPaymentReminders(): Promise<Order[]> {
    const response = await api.get<Order[]>('/admin/orders/reminders')

    return response.data
  },

  /** GET /admin/orders/self-pickup-reminders — selesai belum diambil. */
  async listSelfPickupReminders(): Promise<Order[]> {
    const response = await api.get<Order[]>('/admin/orders/self-pickup-reminders')

    return response.data
  },

  /** GET /admin/orders/:id/reminder-link — tautan wa.me pengingat pembayaran. */
  async getPaymentReminderLink(id: string): Promise<{ link: string }> {
    const response = await api.get<{ link: string }>(`/admin/orders/${id}/reminder-link`)

    return response.data
  },

  /** GET /admin/orders/:id/self-pickup-reminder-link — tautan wa.me ambil cucian. */
  async getSelfPickupReminderLink(id: string): Promise<{ link: string }> {
    const response = await api.get<{ link: string }>(
      `/admin/orders/${id}/self-pickup-reminder-link`,
    )

    return response.data
  },
}
