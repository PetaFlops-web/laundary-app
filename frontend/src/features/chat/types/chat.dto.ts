import type { Paginated, PaginationMeta } from '../../../types/api'

export type { Paginated, PaginationMeta }

/** `ConversationResponseDto` — FR-61/FR-64. */
export interface Conversation {
  id: string
  userId: string
  lastMessageAt: string
  createdAt: string
  user?: { id: string; name: string; phone: string } | null
  unreadCount?: number
}

/** `MessageResponseDto`. */
export interface ChatMessage {
  id: string
  conversationId: string
  senderId: string
  senderRole: string
  orderId: string | null
  body: string
  readAt: string | null
  createdAt: string
}

/** Payload event WebSocket `message:new` (bentuknya sedikit berbeda dari REST). */
export interface IncomingMessage {
  id: string
  conversationId: string
  senderRole: string
  senderId: string
  body: string
  orderId: string | null
  createdAt: string
}

/** Bentuk minimum yang dibutuhkan UI — cocok untuk pesan REST maupun event WebSocket. */
export interface ChatMessageView {
  id: string
  senderId: string
  senderRole: string
  body: string
  orderId: string | null
  createdAt: string
  readAt?: string | null
}

export interface SendMessageInput {
  body: string
  orderId?: string
}

export interface QueryMessagesParams {
  page?: number
  limit?: number
}

export interface ReadReceipt {
  readAt: string
  count: number
}

/** Payload event WebSocket `error` dari gateway. */
export interface ChatSocketError {
  code: string
  message: string
}
