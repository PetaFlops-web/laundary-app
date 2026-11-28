import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import { useCallback } from 'react'
import type { Paginated } from '../../../types/api'
import { useAuthStore } from '../../auth/hooks/useAuthStore'
import { chatService } from '../services/chat.service'
import type {
  ChatMessage,
  Conversation,
  IncomingMessage,
  QueryMessagesParams,
  SendMessageInput,
} from '../types/chat.dto'
import { useChatSocket } from './useChatSocket'

export const chatQueryKey = ['chat'] as const

/**
 * Hitung jumlah pesan belum dibaca:
 * - CUSTOMER: pesan dari ADMIN yang belum berstatus readAt
 * - ADMIN: akumulasi unreadCount dari seluruh percakapan pelanggan
 */
export function useUnreadChatCount(): number {
  const { isAuthenticated, user } = useAuthStore()
  const isCustomer = isAuthenticated && user?.role === 'CUSTOMER'
  const isAdmin = isAuthenticated && user?.role === 'ADMIN'

  const { data: customerMessages } = useQuery<Paginated<ChatMessage>>({
    queryKey: [...chatQueryKey, 'me', 'unread-check'],
    queryFn: () => chatService.getMyMessages({ page: 1, limit: 100 }),
    enabled: isCustomer,
    refetchInterval: 15_000,
    staleTime: 5_000,
  })

  const { data: adminConversations } = useQuery<Paginated<Conversation>>({
    queryKey: [...chatQueryKey, 'admin', 'unread-check'],
    queryFn: () => chatService.listConversations({ page: 1, limit: 50 }),
    enabled: isAdmin,
    refetchInterval: 15_000,
    staleTime: 5_000,
  })

  if (isCustomer) {
    return (customerMessages?.data ?? []).filter(
      (message) => message.senderRole === 'ADMIN' && !message.readAt,
    ).length
  }

  if (isAdmin) {
    return (adminConversations?.data ?? []).reduce(
      (total, conv) => total + (conv.unreadCount ?? 0),
      0,
    )
  }

  return 0
}

/** Sinkronkan cache unread chat secara real-time saat event socket masuk di layout utama. */
export function useChatUnreadLiveSync(): void {
  const queryClient = useQueryClient()
  const { user } = useAuthStore()
  const role = user?.role

  const handleMessage = useCallback(
    (payload: IncomingMessage) => {
      const isIncomingForViewer =
        (role === 'CUSTOMER' && payload.senderRole === 'ADMIN') ||
        (role === 'ADMIN' && payload.senderRole === 'CUSTOMER')

      if (isIncomingForViewer) {
        void queryClient.invalidateQueries({ queryKey: chatQueryKey })
      }
    },
    [queryClient, role],
  )

  const handleRead = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: chatQueryKey })
  }, [queryClient])

  useChatSocket({ onMessage: handleMessage, onRead: handleRead })
}

/** FR-61: percakapan milik pelanggan. */
export function useMyConversation(): UseQueryResult<Conversation> {
  return useQuery<Conversation>({
    queryKey: [...chatQueryKey, 'me', 'conversation'],
    queryFn: () => chatService.getMyConversation(),
  })
}

/** FR-61: riwayat pesan pelanggan. */
export function useMyMessages(params: QueryMessagesParams): UseQueryResult<Paginated<ChatMessage>> {
  return useQuery<Paginated<ChatMessage>>({
    queryKey: [...chatQueryKey, 'me', 'messages', params],
    queryFn: () => chatService.getMyMessages(params),
  })
}

/** FR-63: kirim pesan via REST (fallback WebSocket). */
export function useSendMyMessage(): UseMutationResult<ChatMessage, unknown, SendMessageInput> {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: SendMessageInput) => chatService.sendMyMessage(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: chatQueryKey })
    },
  })
}

/** FR-64: daftar percakapan untuk admin. */
export function useAdminConversations(
  params: QueryMessagesParams,
): UseQueryResult<Paginated<Conversation>> {
  return useQuery<Paginated<Conversation>>({
    queryKey: [...chatQueryKey, 'admin', 'conversations', params],
    queryFn: () => chatService.listConversations(params),
  })
}

/** FR-64: riwayat pesan satu percakapan (admin). */
export function useAdminConversationMessages(
  conversationId: string | undefined,
  params: QueryMessagesParams,
): UseQueryResult<Paginated<ChatMessage>> {
  return useQuery<Paginated<ChatMessage>>({
    queryKey: [...chatQueryKey, 'admin', 'messages', conversationId, params],
    queryFn: () => chatService.listConversationMessages(conversationId as string, params),
    enabled: Boolean(conversationId),
  })
}

/** FR-64: admin kirim pesan (fallback REST). */
export function useAdminSendMessage(): UseMutationResult<
  ChatMessage,
  unknown,
  { conversationId: string; payload: SendMessageInput }
> {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ conversationId, payload }: { conversationId: string; payload: SendMessageInput }) =>
      chatService.adminSendMessage(conversationId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: chatQueryKey })
    },
  })
}
