/** `DashboardResponseDto` — FR-36. */
export interface DashboardStats {
  pendingBookings: number
  awaitingPaymentOrders: number
  paidNotCompletedOrders: number
  outForDeliveryOrders: number
  completedNotPickedUpOrders: number
  unreadConversations: number
  revenue: string
  revenueFrom?: string | null
  revenueTo?: string | null
}

export interface QueryDashboardParams {
  dateFrom?: string
  dateTo?: string
}
