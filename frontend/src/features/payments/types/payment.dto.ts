export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'EXPIRED' | 'CANCELLED'

/** `PaymentResponseDto` backend. */
export interface Payment {
  id: string
  orderId: string
  provider: string
  providerOrderId: string
  providerTransactionId: string | null
  grossAmount: string
  method: string | null
  status: PaymentStatus
  paymentToken: string | null
  paymentUrl: string | null
  expiresAt: string | null
  paidAt: string | null
  createdAt: string
  updatedAt: string
}

export interface QueryPaymentsParams {
  status?: string
  dateFrom?: string
  dateTo?: string
  page?: number
  limit?: number
}
