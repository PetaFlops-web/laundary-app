import { useCallback, useEffect, useMemo, useState } from 'react'
import { Skeleton } from '../../components/feedback/Skeleton'
import { useToast } from '../../components/feedback/toast-context'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { MessageComposer } from '../../features/chat/components/MessageComposer'
import { MessageList } from '../../features/chat/components/MessageList'
import {
  useAdminConversationMessages,
  useAdminConversations,
  useAdminSendMessage,
} from '../../features/chat/hooks/useChat'
import { useChatSocket } from '../../features/chat/hooks/useChatSocket'
import { chatService } from '../../features/chat/services/chat.service'
import type { ChatMessageView, IncomingMessage } from '../../features/chat/types/chat.dto'
import { cn } from '../../utils/cn'
import { formatDateTime } from '../../utils/format'

/** FR-64: panel chat multi-percakapan untuk admin. */
export function AdminChatPage() {
  const toast = useToast()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [live, setLive] = useState<IncomingMessage[]>([])

  const { data: conversationsPage, isLoading } = useAdminConversations({ page: 1, limit: 50 })

  const conversations = conversationsPage?.data ?? []
  // Percakapan aktif: pilihan admin, atau percakapan pertama bila belum memilih.
  // Dihitung SEBELUM query riwayat supaya percakapan pertama ikut dimuat.
  const activeId = selectedId ?? conversations[0]?.id ?? null
  const active = conversations.find((item) => item.id === activeId) ?? null

  const { data: messagesPage } = useAdminConversationMessages(activeId ?? undefined, {
    page: 1,
    limit: 100,
  })
  const sendRest = useAdminSendMessage()

  const handleIncoming = useCallback((message: IncomingMessage) => {
    setLive((prev) => (prev.some((item) => item.id === message.id) ? prev : [...prev, message]))
  }, [])

  const handleSocketError = useCallback(
    (error: { code: string; message: string }) => {
      toast.show({ variant: 'danger', message: error.message })
    },
    [toast],
  )

  const socket = useChatSocket({ onMessage: handleIncoming, onError: handleSocketError })

  const messages = useMemo<ChatMessageView[]>(() => {
    const history = (messagesPage?.data ?? []) as ChatMessageView[]
    const merged = [...history]

    for (const item of live) {
      if (item.conversationId !== activeId) {
        continue
      }
      if (!merged.some((message) => message.id === item.id)) {
        merged.push(item)
      }
    }

    return merged.sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    )
  }, [messagesPage, live, activeId])

  const lastMessageId = messages.at(-1)?.id

  // Tandai dibaca saat percakapan dibuka (FR-65 di sisi admin).
  useEffect(() => {
    if (!activeId || !lastMessageId) {
      return
    }

    if (!socket.markRead({ upToMessageId: lastMessageId, conversationId: activeId })) {
      void chatService.adminMarkRead(activeId, lastMessageId).catch(() => undefined)
    }
  }, [activeId, lastMessageId, socket])

  const handleSend = async (body: string) => {
    if (!activeId) {
      return
    }

    if (socket.sendMessage({ body, conversationId: activeId })) {
      return
    }

    try {
      await sendRest.mutateAsync({ conversationId: activeId, payload: { body } })
    } catch {
      toast.show({ variant: 'danger', message: 'Gagal mengirim pesan.' })
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy">Chat Pelanggan</h1>
        <p className="mt-1 text-sm text-muted">
          {socket.isConnected ? 'Terhubung real-time.' : 'Menyambungkan…'} Balas pertanyaan
          pelanggan di sini.
        </p>
      </div>

      {isLoading && <Skeleton className="h-96 w-full rounded-3xl" />}

      {!isLoading && conversations.length === 0 && (
        <Card>
          <p className="text-sm text-muted">Belum ada percakapan dari pelanggan.</p>
        </Card>
      )}

      {conversations.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
          <Card padding="none" className="overflow-hidden">
            <ul className="max-h-[32rem] divide-y divide-line-soft overflow-y-auto">
              {conversations.map((conversation) => {
                const unread = conversation.unreadCount ?? 0
                const isActive = conversation.id === activeId

                return (
                  <li key={conversation.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(conversation.id)}
                      className={cn(
                        'flex w-full flex-col gap-1 px-4 py-3 text-left transition-colors',
                        isActive ? 'bg-tint' : 'hover:bg-tint/60',
                      )}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-navy">
                          {conversation.user?.name ?? 'Pelanggan'}
                        </span>
                        {unread > 0 && <Badge variant="danger">{unread}</Badge>}
                      </span>
                      <span className="text-xs text-muted">
                        {conversation.user?.phone ?? '—'} ·{' '}
                        {formatDateTime(conversation.lastMessageAt)}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </Card>

          <Card padding="none" className="flex min-h-[32rem] flex-col overflow-hidden">
            <header className="border-b border-line-soft px-4 py-3">
              <p className="font-bold text-navy">{active?.user?.name ?? 'Pilih percakapan'}</p>
              <p className="text-xs text-muted">{active?.user?.phone ?? '—'}</p>
            </header>

            <MessageList
              messages={messages}
              ownRole="ADMIN"
              emptyLabel="Belum ada pesan pada percakapan ini."
              className="flex-1 px-4 py-4"
            />

            <div className="border-t border-line-soft px-4 py-3">
              <MessageComposer
                fieldId="admin-chat-pesan"
                onSend={handleSend}
                disabled={!activeId}
                placeholder="Balas pelanggan…"
              />
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
