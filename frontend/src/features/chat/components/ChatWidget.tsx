import { MessageCircle, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useToast } from '../../../components/feedback/toast-context'
import { Button } from '../../../components/ui/Button'
import { getApiErrorMessage } from '../../../utils/api-error'
import { useMyConversation, useMyMessages, useSendMyMessage } from '../hooks/useChat'
import { useChatSocket } from '../hooks/useChatSocket'
import { chatService } from '../services/chat.service'
import type { ChatMessageView, IncomingMessage } from '../types/chat.dto'
import { MessageComposer } from './MessageComposer'
import { MessageList } from './MessageList'

/** FR-61/FR-62/FR-63: widget chat mengambang untuk pelanggan. */
export function ChatWidget() {
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [live, setLive] = useState<IncomingMessage[]>([])

  const { data: conversation } = useMyConversation()
  const { data: historyPage } = useMyMessages({ page: 1, limit: 50 })
  const sendRest = useSendMyMessage()

  const handleIncoming = useCallback(
    (message: IncomingMessage) => {
      setLive((prev) => (prev.some((item) => item.id === message.id) ? prev : [...prev, message]))
    },
    [],
  )

  const handleSocketError = useCallback(
    (error: { code: string; message: string }) => {
      toast.show({ variant: 'danger', message: error.message })
    },
    [toast],
  )

  const socket = useChatSocket({ onMessage: handleIncoming, onError: handleSocketError })

  useEffect(() => {
    const handleOpenChat = () => setOpen(true)
    window.addEventListener('achilla:open-chat', handleOpenChat)
    return () => window.removeEventListener('achilla:open-chat', handleOpenChat)
  }, [])

  const messages = useMemo<ChatMessageView[]>(() => {
    const history = (historyPage?.data ?? []) as ChatMessageView[]
    const merged = [...history]

    for (const item of live) {
      if (!merged.some((message) => message.id === item.id)) {
        merged.push(item)
      }
    }

    return merged.sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    )
  }, [historyPage, live])

  const lastMessageId = messages.at(-1)?.id

  // FR-65: tandai sudah dibaca saat panel dibuka.
  useEffect(() => {
    if (!open || !lastMessageId) {
      return
    }

    if (!socket.markRead({ upToMessageId: lastMessageId })) {
      void chatService.markMyRead(lastMessageId).catch(() => undefined)
    }
  }, [open, lastMessageId, socket])

  const handleSend = async (body: string) => {
    // FR-60: jalur utama WebSocket; FR-63: fallback REST bila socket terputus.
    if (socket.sendMessage({ body })) {
      return
    }

    try {
      await sendRest.mutateAsync({ body })
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal mengirim pesan.'),
      })
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
      {open && (
        <section
          aria-label="Live chat dengan admin"
          className="flex h-[28rem] w-[min(22rem,calc(100vw-2rem))] flex-col rounded-3xl border border-line-soft bg-canvas shadow-xl"
        >
          <header className="flex items-center justify-between gap-2 border-b border-line-soft bg-surface px-4 py-3 rounded-t-3xl">
            <div>
              <p className="font-bold text-navy">Live Chat</p>
              <p className="text-xs text-muted">
                {socket.isConnected ? 'Terhubung' : 'Menghubungkan…'}
                {conversation ? ` · ${conversation.unreadCount ?? 0} belum dibaca` : ''}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Tutup chat"
              onClick={() => setOpen(false)}
              leftIcon={<X className="h-4 w-4" />}
            >
              Tutup
            </Button>
          </header>

          <MessageList
            messages={messages}
            ownRole="CUSTOMER"
            emptyLabel="Belum ada pesan. Tanyakan apa saja tentang cucian Anda."
            className="flex-1 px-4 py-4"
          />

          <div className="border-t border-line-soft px-4 py-3">
            <MessageComposer
              fieldId="chat-widget-pesan"
              onSend={handleSend}
              placeholder="Tulis pesan untuk admin…"
            />
          </div>
        </section>
      )}

      <Button
        aria-label={open ? 'Tutup live chat' : 'Buka live chat'}
        className="h-14 w-14 rounded-full p-0"
        onClick={() => setOpen((value) => !value)}
        leftIcon={<MessageCircle className="h-6 w-6" />}
      >
        {null}
      </Button>
    </div>
  )
}
