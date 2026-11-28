import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Skeleton } from '../../components/feedback/Skeleton'
import { useToast } from '../../components/feedback/toast-context'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { AdminChatThread } from '../../features/chat/components/AdminChatThread'
import { getInitials } from '../../features/chat/types/chat.schema'
import {
  chatQueryKey,
  useAdminConversationMessages,
  useAdminConversations,
  useAdminSendMessage,
} from '../../features/chat/hooks/useChat'
import { useChatSocket } from '../../features/chat/hooks/useChatSocket'
import { chatService } from '../../features/chat/services/chat.service'
import type { ChatMessageView, IncomingMessage } from '../../features/chat/types/chat.dto'
import { useAdminOrders } from '../../features/orders/hooks/useOrders'
import { cn } from '../../utils/cn'

function formatConversationDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  const now = new Date()
  const sameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()

  if (sameDay) {
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  }
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

/** FR-64: panel chat multi-percakapan untuk admin (FigCraft `admin-05-chat 1`). */
export function AdminChatPage() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [orderChoiceByConv, setOrderChoiceByConv] = useState<Record<string, string>>({})
  const [live, setLive] = useState<IncomingMessage[]>([])

  const { data: conversationsPage, isLoading } = useAdminConversations({ page: 1, limit: 50 })

  const conversations = conversationsPage?.data ?? []
  const activeId = selectedId ?? conversations[0]?.id ?? null
  const active = conversations.find((item) => item.id === activeId) ?? null

  const { data: messagesPage } = useAdminConversationMessages(activeId ?? undefined, {
    page: 1,
    limit: 100,
  })
  const activeUserId = active?.userId
  const activeUserPhone = active?.user?.phone
  const activeUserName = active?.user?.name

  const { data: adminOrdersPage } = useAdminOrders(
    { search: activeUserPhone || activeUserName || undefined, limit: 100 },
    { enabled: Boolean(activeUserId) },
  )
  const sendRest = useAdminSendMessage()

  const customerOrders = useMemo(
    () => (adminOrdersPage?.data ?? []).filter((order) => order.userId === activeUserId),
    [adminOrdersPage, activeUserId],
  )

  const orderCodeById = useMemo(
    () => Object.fromEntries(customerOrders.map((order) => [order.id, order.code])),
    [customerOrders],
  )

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

  const latestMessageOrderId = useMemo(
    () => [...messages].reverse().find((message) => message.orderId)?.orderId ?? '',
    [messages],
  )
  const targetOrderId = activeId ? (orderChoiceByConv[activeId] ?? latestMessageOrderId) : ''

  const lastMessageId = messages.at(-1)?.id

  useEffect(() => {
    if (!activeId || !lastMessageId) {
      return
    }

    const sentViaSocket = socket.markRead({ upToMessageId: lastMessageId, conversationId: activeId })
    if (!sentViaSocket) {
      void chatService
        .adminMarkRead(activeId, lastMessageId)
        .then(() => queryClient.invalidateQueries({ queryKey: chatQueryKey }))
        .catch(() => undefined)
      return
    }
    const timer = window.setTimeout(() => {
      void queryClient.invalidateQueries({ queryKey: chatQueryKey })
    }, 300)
    return () => window.clearTimeout(timer)
  }, [activeId, lastMessageId, queryClient, socket])

  const handleSend = async (body: string) => {
    if (!activeId) {
      return
    }

    const orderId = targetOrderId || undefined

    if (socket.sendMessage({ body, conversationId: activeId, orderId })) {
      return
    }

    try {
      const sent = await sendRest.mutateAsync({
        conversationId: activeId,
        payload: { body, orderId },
      })
      setLive((prev) => (prev.some((item) => item.id === sent.id) ? prev : [...prev, sent]))
    } catch {
      toast.show({ variant: 'danger', message: 'Gagal mengirim pesan.' })
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#10302A] sm:text-[28px]">
            Chat Pelanggan
          </h1>
          <p className="mt-1 text-sm text-[#6B7F7A]">
            Terhubung real-time. Balas pertanyaan pelanggan di sini.
          </p>
        </div>
        <span
          className={cn(
            'text-xs font-semibold sm:text-sm',
            socket.isConnected ? 'text-[#087A5C]' : 'text-[#6B7F7A]',
          )}
        >
          {socket.isConnected ? 'Terhubung' : 'Menyambungkan…'}
        </span>
      </div>

      {isLoading && <Skeleton className="h-96 w-full rounded-3xl" />}

      {!isLoading && conversations.length === 0 && (
        <Card className="rounded-3xl border border-[#E3ECE9]">
          <p className="text-sm text-[#6B7F7A]">Belum ada percakapan dari pelanggan.</p>
        </Card>
      )}

      {conversations.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
          {/* Panel Kiri: Daftar Percakapan */}
          <aside className="flex flex-col overflow-hidden rounded-3xl border border-[#E3ECE9] bg-white lg:h-[600px]">
            <div className="flex items-center justify-between border-b border-[#E3ECE9] px-5 py-4">
              <h2 className="text-sm font-bold text-[#10302A]">Percakapan</h2>
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#F5F8F7] px-2 text-xs font-semibold text-[#6B7F7A]">
                {conversations.length}
              </span>
            </div>

            <ul className="flex-1 divide-y divide-[#E3ECE9] overflow-y-auto">
              {conversations.map((conversation) => {
                const unread = conversation.unreadCount ?? 0
                const isActive = conversation.id === activeId
                const previewText =
                  isActive && messages.at(-1)?.body
                    ? messages.at(-1)!.body
                    : (conversation.user?.phone ?? 'Pelanggan terdaftar')

                return (
                  <li key={conversation.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(conversation.id)}
                      className={cn(
                        'flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left transition-colors',
                        isActive
                          ? 'border-l-[3px] border-l-[#16C79E] bg-[#E6F8F3]'
                          : 'border-l-[3px] border-l-transparent hover:bg-[#F5F8F7]',
                      )}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E6F8F3] text-xs font-bold text-[#087A5C]">
                        {getInitials(conversation.user?.name)}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-bold text-[#10302A]">
                            {conversation.user?.name ?? 'Pelanggan'}
                          </span>
                          <span className="shrink-0 text-[11px] text-[#6B7F7A]">
                            {formatConversationDate(conversation.lastMessageAt)}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center justify-between gap-2">
                          <span className="truncate text-xs text-[#6B7F7A]">{previewText}</span>
                          {unread > 0 && (
                            <Badge variant="success" className="shrink-0">
                              {unread}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          </aside>

          {/* Panel Kanan: Percakapan Aktif */}
          <AdminChatThread
            conversation={active}
            messages={messages}
            customerOrders={customerOrders}
            orderCodeById={orderCodeById}
            targetOrderId={targetOrderId}
            onSelectOrderId={(nextOrderId) => {
              if (activeId) {
                setOrderChoiceByConv((prev) => ({ ...prev, [activeId]: nextOrderId }))
              }
            }}
            onSend={handleSend}
            isConnected={socket.isConnected}
          />
        </div>
      )}
    </div>
  )
}
