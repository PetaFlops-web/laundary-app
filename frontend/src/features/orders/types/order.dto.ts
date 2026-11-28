import type { Paginated, PaginationMeta } from '../../../types/api'

export type { Paginated, PaginationMeta }

/** Siklus hidup pesanan (enum `OrderStatus` backend, urut sesuai alur). */
export type OrderStatus =
  | 'PICKED_UP'
  | 'WEIGHED'
  | 'AWAITING_PAYMENT'
  | 'PAID'
  | 'COMPLETED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'

/** Status yang boleh ditetapkan admin lewat `PATCH /admin/orders/:id/status`. */
export type AdminOrderStatus = 'COMPLETED' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED'

export interface OrderServiceBrief {
  id: string
  name: string
  type: string
  unit: string
  price: string
}

export interface OrderUserBrief {
  id: string
  name: string
  phone: string
}

export interface OrderStatusLog {
  id: string
  status: string
  actor: string
  changedByUserId: string | null
  note: string | null
  changedAt: string
}

export interface OrderPayment {
  id: string
  provider: string
  providerOrderId: string
  grossAmount: string
  method: string | null
  status: string
  paymentUrl: string | null
  paidAt: string | null
  createdAt: string
}

export interface OrderDelivery {
  id: string
  address: string
  courierName: string | null
  dispatchedAt: string | null
  deliveredAt: string | null
  note: string | null
}

export interface Order {
  id: string
  code: string
  bookingId: string | null
  userId: string | null
  serviceId: string
  customerName: string
  customerPhone: string
  deliveryAddress: string | null
  status: OrderStatus
  weightKg: string | null
  suggestedPrice: string | null
  totalPrice: string | null
  priceNote: string | null
  pickedUpAt: string
  weighedAt: string | null
  pricedAt: string | null
  paidAt: string | null
  completedAt: string | null
  deliveredAt: string | null
  notes: string | null
  createdAt: string
  updatedAt: string
  service?: OrderServiceBrief | null
  user?: OrderUserBrief | null
  statusLogs?: OrderStatusLog[]
  payments?: OrderPayment[]
  delivery?: OrderDelivery | null
}

export interface QueryOrdersParams {
  status?: string
  dateFrom?: string
  dateTo?: string
  search?: string
  page?: number
  limit?: number
}

/** FR-30: buat pesanan dari booking `CONFIRMED` (isi `bookingId`) atau walk-in. */
export interface CreateOrderInput {
  bookingId?: string
  customerName?: string
  customerPhone?: string
  serviceId?: string
  deliveryAddress?: string
  notes?: string
}

/** FR-32: berat dalam kg, dikirim sebagai string desimal. */
export interface WeighOrderInput {
  weightKg: string
}

/** FR-33: harga total, dikirim sebagai string desimal. */
export interface SetPriceInput {
  totalPrice: string
  priceNote?: string
}

/** FR-34: ubah status alur pesanan. */
export interface UpdateOrderStatusInput {
  status: AdminOrderStatus
  note?: string
  courierId?: string
  courierName?: string
  deliveryAddress?: string
}
