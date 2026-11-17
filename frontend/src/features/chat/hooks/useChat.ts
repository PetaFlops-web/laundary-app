import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import type { Paginated } from '../../../types/api'
import { chatService } from '../services/chat.service'
import type {
  ChatMessage,
  Conversation,
  QueryMessagesParams,
  SendMessageInput,
} from '../types/chat.dto'

export const chatQueryKey = ['chat'] as const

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
