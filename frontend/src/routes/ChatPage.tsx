import { useQueryClient } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useToast } from '../components/feedback/toast-context'
import { OrderChatList, OrderChatMobileSwitcher } from '../features/chat/components/OrderChatList'
import { OrderChatRoom } from '../features/chat/components/OrderChatRoom'
import {
  chatQueryKey,
  useMyConversation,
  useMyMessages,
  useSendMyMessage,
} from '../features/chat/hooks/useChat'
import { useChatSocket } from '../features/chat/hooks/useChatSocket'
import { chatService } from '../features/chat/services/chat.service'
import type { ChatMessageView, IncomingMessage } from '../features/chat/types/chat.dto'
import { useMyOrders } from '../features/orders/hooks/useOrders'
import { getApiErrorMessage } from '../utils/api-error'

/** Halaman Chat Admin per Nomor Order (Frame FigCraft 'Chat to admin'). */
export function ChatPage() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchQuery, setSearchQuery] = useState('')
  const [liveMessages, setLiveMessages] = useState<IncomingMessage[]>([])
  const [viewedOrderIds, setViewedOrderIds] = useState<Record<string, boolean>>({})
  const lastMarkedRef = useRef<string | null>(null)

  const { data: ordersPage, isLoading: loadingOrders, isError: errorOrders } = useMyOrders({
    page: 1,
    limit: 100,
  })
  useMyConversation()
  const { data: historyPage, isLoading: loadingMessages } = useMyMessages({
    page: 1,
    limit: 100,
  })
  const sendRest = useSendMyMessage()

  const urlOrderId = searchParams.get('orderId')
  const orders = useMemo(() => ordersPage?.data ?? [], [ordersPage])

  const selectedOrderId = useMemo(() => {
    if (urlOrderId && orders.some((order) => order.id === urlOrderId)) {
      return urlOrderId
    }
    return orders[0]?.id ?? null
  }, [orders, urlOrderId])

  const selectedOrderIdRef = useRef<string | null>(null)
  useEffect(() => {
    selectedOrderIdRef.current = selectedOrderId
  }, [selectedOrderId])

  const handleIncoming = useCallback((message: IncomingMessage) => {
    setLiveMessages((prev) =>
      prev.some((item) => item.id === message.id) ? prev : [...prev, message],
    )
    if (
      message.senderRole === 'ADMIN' &&
      message.orderId &&
      message.orderId !== selectedOrderIdRef.current
    ) {
      const targetOrderId = message.orderId
      setViewedOrderIds((prev) => ({ ...prev, [targetOrderId]: false }))
    }
  }, [])

  const handleSocketError = useCallback(
    (error: { code: string; message: string }) => {
      toast.show({ variant: 'danger', message: error.message })
    },
    [toast],
  )

  const socket = useChatSocket({ onMessage: handleIncoming, onError: handleSocketError })

  const allMessages = useMemo<ChatMessageView[]>(() => {
    const history = (historyPage?.data ?? []) as ChatMessageView[]
    const merged = [...history]

    for (const item of liveMessages) {
      if (!merged.some((message) => message.id === item.id)) {
        merged.push(item)
      }
    }

    return merged.sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    )
  }, [historyPage, liveMessages])

  const { messagesByOrder, lastMessageByOrder, unreadCountByOrder } = useMemo(() => {
    const grouped: Record<string, ChatMessageView[]> = {}
    const latest: Record<string, ChatMessageView | undefined> = {}
    const unread: Record<string, number> = {}

    for (const message of allMessages) {
      if (!message.orderId) {
        continue
      }
      if (!grouped[message.orderId]) {
        grouped[message.orderId] = []
      }
      grouped[message.orderId].push(message)
      latest[message.orderId] = message

      const isActive = message.orderId === selectedOrderId
      const isAlreadyViewed = Boolean(viewedOrderIds[message.orderId])
      const isUnreadAdmin =
        message.senderRole === 'ADMIN' && !isActive && !isAlreadyViewed && !message.readAt

      if (isUnreadAdmin) {
        unread[message.orderId] = (unread[message.orderId] ?? 0) + 1
      }
    }

    return {
      messagesByOrder: grouped,
      lastMessageByOrder: latest,
      unreadCountByOrder: unread,
    }
  }, [allMessages, selectedOrderId, viewedOrderIds])

  const filteredOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) {
      return orders
    }
    return orders.filter((order) => {
      const codeMatch = order.code.toLowerCase().includes(query)
      const serviceMatch = order.service?.name.toLowerCase().includes(query) ?? false
      const addressMatch =
        (order.delivery?.address || order.deliveryAddress || '').toLowerCase().includes(query)
      return codeMatch || serviceMatch || addressMatch
    })
  }, [orders, searchQuery])

  const activeOrder = useMemo(
    () => orders.find((order) => order.id === selectedOrderId) ?? null,
    [orders, selectedOrderId],
  )

  const activeMessages = useMemo(
    () => (selectedOrderId ? (messagesByOrder[selectedOrderId] ?? []) : []),
    [messagesByOrder, selectedOrderId],
  )

  const lastActiveMessageId = activeMessages.at(-1)?.id ?? allMessages.at(-1)?.id

  useEffect(() => {
    if (!lastActiveMessageId || lastMarkedRef.current === lastActiveMessageId) {
      return
    }
    lastMarkedRef.current = lastActiveMessageId
    const sentViaSocket = socket.markRead({ upToMessageId: lastActiveMessageId })
    if (!sentViaSocket) {
      void chatService
        .markMyRead(lastActiveMessageId)
        .then(() => queryClient.invalidateQueries({ queryKey: chatQueryKey }))
        .catch(() => undefined)
      return
    }
    const timer = window.setTimeout(() => {
      void queryClient.invalidateQueries({ queryKey: chatQueryKey })
    }, 300)
    return () => window.clearTimeout(timer)
  }, [lastActiveMessageId, queryClient, socket])

  const handleSelectOrder = (orderId: string) => {
    setViewedOrderIds((prev) => ({ ...prev, [orderId]: true }))
    setSearchParams({ orderId }, { replace: true })
  }

  const handleSend = async (body: string) => {
    if (!selectedOrderId) {
      return
    }

    if (socket.sendMessage({ body, orderId: selectedOrderId })) {
      return
    }

    try {
      const sent = await sendRest.mutateAsync({ body, orderId: selectedOrderId })
      setLiveMessages((prev) =>
        prev.some((item) => item.id === sent.id) ? prev : [...prev, sent],
      )
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal mengirim pesan.'),
      })
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 md:py-10">
      <div className="sr-only md:not-sr-only">
        <Link
          to="/profil?tab=orders"
          className="inline-flex items-center gap-1.5 font-ed-body text-sm font-semibold text-ed-sky-deep transition-colors hover:text-ed-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Pesanan Saya</span>
        </Link>

        <div className="mt-3 flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="font-ed-heading text-[28px] font-bold leading-tight tracking-[-0.01em] text-ed-ink sm:text-[32px]">
            Chat{' '}
            <span className="font-ed-serif italic font-bold text-ed-sky-deep">Admin</span> per
            Nomor Order
          </h1>
          <p className="font-ed-body text-sm text-ed-body">
            Pilih nomor order di sebelah kiri untuk langsung berdiskusi dengan admin outlet.
          </p>
        </div>
      </div>

      {errorOrders && (
        <p className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 font-ed-body text-sm text-red-700 md:mt-6">
          Gagal memuat daftar pesanan Anda. Silakan muat ulang halaman.
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 md:mt-6 lg:grid-cols-[352px_minmax(0,1fr)] lg:gap-6">
        <OrderChatMobileSwitcher
          orders={filteredOrders}
          selectedOrderId={selectedOrderId}
          onSelectOrder={handleSelectOrder}
          unreadCountByOrder={unreadCountByOrder}
        />

        <OrderChatList
          orders={filteredOrders}
          totalCount={orders.length}
          selectedOrderId={selectedOrderId}
          onSelectOrder={handleSelectOrder}
          lastMessageByOrder={lastMessageByOrder}
          unreadCountByOrder={unreadCountByOrder}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          isLoading={loadingOrders}
        />

        <OrderChatRoom
          order={activeOrder}
          ordersCount={orders.length}
          messages={activeMessages}
          isConnected={socket.isConnected}
          isLoading={loadingOrders || loadingMessages}
          onSend={handleSend}
        />
      </div>
    </div>
  )
}
