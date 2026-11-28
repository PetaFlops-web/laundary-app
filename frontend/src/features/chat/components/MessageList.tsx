import { useEffect, useRef } from 'react'
import { cn } from '../../../utils/cn'
import { formatDateTime } from '../../../utils/format'
import type { ChatMessageView } from '../types/chat.dto'

interface MessageListProps {
  messages: ChatMessageView[]
  /** Role pengguna yang sedang melihat — pesan dengan role ini dianggap milik sendiri. */
  ownRole: 'CUSTOMER' | 'ADMIN'
  emptyLabel?: string
  className?: string
  /** Peta opsional `orderId -> order.code` untuk menandai pesan terkait order. */
  orderCodeById?: Record<string, string>
}

/** Daftar gelembung pesan (FR-61, FR-64). */
export function MessageList({
  messages,
  ownRole,
  emptyLabel = 'Belum ada pesan.',
  className,
  orderCodeById,
}: MessageListProps) {
  const endRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages.length])

  if (messages.length === 0) {
    return <p className={cn('py-8 text-center text-sm text-muted', className)}>{emptyLabel}</p>
  }

  return (
    <div className={cn('flex flex-col gap-3 overflow-y-auto', className)}>
      {messages.map((message) => {
        const isOwn = message.senderRole === ownRole
        const orderLabel = message.orderId
          ? (orderCodeById?.[message.orderId] ?? `Order #${message.orderId.slice(-6).toUpperCase()}`)
          : null

        return (
          <div
            key={message.id}
            className={cn('flex flex-col', isOwn ? 'items-end' : 'items-start')}
          >
            {orderLabel && (
              <span className="mb-1 inline-flex items-center rounded-full bg-tint px-2 py-0.5 font-mono text-[10px] font-semibold text-navy">
                {orderLabel}
              </span>
            )}
            <div
              className={cn(
                'max-w-[85%] rounded-2xl px-3.5 py-2 text-sm',
                isOwn
                  ? 'bg-brand text-white'
                  : 'border border-line-soft bg-surface text-ink',
              )}
            >
              <p className="whitespace-pre-wrap break-words">{message.body}</p>
            </div>
            <span className="mt-1 text-[11px] text-muted">{formatDateTime(message.createdAt)}</span>
          </div>
        )
      })}
      <div ref={endRef} />
    </div>
  )
}
