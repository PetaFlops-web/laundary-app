import { api } from '../../../services/api'
import type { Paginated } from '../../../types/api'
import type {
  ChatMessage,
  Conversation,
  QueryMessagesParams,
  ReadReceipt,
  SendMessageInput,
} from '../types/chat.dto'

export const chatService = {
  // ─── Pelanggan (FR-61, FR-63, FR-65) ──────────────────────────────
  /** GET /chat/me — percakapan milik pelanggan (dibuat bila belum ada). */
  async getMyConversation(): Promise<Conversation> {
    const response = await api.get<Conversation>('/chat/me')

    return response.data
  },

  /** GET /chat/me/messages */
  async getMyMessages(params: QueryMessagesParams): Promise<Paginated<ChatMessage>> {
    const response = await api.get<Paginated<ChatMessage>>('/chat/me/messages', { params })

    return response.data
  },

  /** POST /chat/me/messages — fallback REST bila WebSocket tidak tersedia (FR-63). */
  async sendMyMessage(payload: SendMessageInput): Promise<ChatMessage> {
    const response = await api.post<ChatMessage>('/chat/me/messages', payload)

    return response.data
  },

  /** POST /chat/me/read — FR-65. */
  async markMyRead(upToMessageId: string): Promise<ReadReceipt> {
    const response = await api.post<ReadReceipt>('/chat/me/read', { upToMessageId })

    return response.data
  },

  // ─── Admin (FR-64) ────────────────────────────────────────────────
  /** GET /admin/chat/conversations */
  async listConversations(params: QueryMessagesParams): Promise<Paginated<Conversation>> {
    const response = await api.get<Paginated<Conversation>>('/admin/chat/conversations', {
      params,
    })

    return response.data
  },

  /** GET /admin/chat/conversations/:id/messages */
  async listConversationMessages(
    conversationId: string,
    params: QueryMessagesParams,
  ): Promise<Paginated<ChatMessage>> {
    const response = await api.get<Paginated<ChatMessage>>(
      `/admin/chat/conversations/${conversationId}/messages`,
      { params },
    )

    return response.data
  },

  /** POST /admin/chat/conversations/:id/messages */
  async adminSendMessage(conversationId: string, payload: SendMessageInput): Promise<ChatMessage> {
    const response = await api.post<ChatMessage>(
      `/admin/chat/conversations/${conversationId}/messages`,
      payload,
    )

    return response.data
  },

  /** POST /admin/chat/conversations/:id/read */
  async adminMarkRead(conversationId: string, upToMessageId: string): Promise<ReadReceipt> {
    const response = await api.post<ReadReceipt>(
      `/admin/chat/conversations/${conversationId}/read`,
      { upToMessageId },
    )

    return response.data
  },
}
