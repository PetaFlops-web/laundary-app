import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronDown, Send } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { cn } from '../../../utils/cn'
import type { Order } from '../../orders/types/order.dto'
import type { ChatMessageView, Conversation } from '../types/chat.dto'
import { getInitials, messageSchema, type MessageFormInput } from '../types/chat.schema'

interface AdminChatThreadProps {
  conversation: Conversation | null
  messages: ChatMessageView[]
  customerOrders: Order[]
  orderCodeById: Record<string, string>
  targetOrderId: string
  onSelectOrderId: (orderId: string) => void
  onSend: (body: string) => Promise<void>
  isConnected: boolean
}

function formatDayPill(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatBubbleTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

/** Thread percakapan aktif & composer pill gaya `admin-05-chat 1` FigCraft. */
export function AdminChatThread({
  conversation,
  messages,
  customerOrders,
  orderCodeById,
  targetOrderId,
  onSelectOrderId,
  onSend,
  isConnected,
}: AdminChatThreadProps) {
  const endRef = useRef<HTMLDivElement>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MessageFormInput>({
    resolver: zodResolver(messageSchema),
    defaultValues: { body: '' },
  })

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages.length, conversation?.id])

  const submitReply = async (values: MessageFormInput) => {
    await onSend(values.body)
    reset({ body: '' })
  }

  const ordersSearchHref = conversation?.user?.phone
    ? `/admin/orders?search=${encodeURIComponent(conversation.user.phone)}`
    : '/admin/orders'

  return (
    <section
      aria-label="Percakapan pelanggan aktif"
      className="flex min-h-[34rem] flex-col overflow-hidden rounded-3xl border border-[#E3ECE9] bg-white lg:h-[600px]"
    >
      {/* Header Percakapan Aktif */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3ECE9] bg-white px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E6F8F3] text-xs font-bold text-[#087A5C]">
            {getInitials(conversation?.user?.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#10302A]">
              {conversation?.user?.name ?? 'Pilih percakapan'}
            </p>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#6B7F7A]">
              <span>{conversation?.user?.phone ?? '—'}</span>
              {conversation && (
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#087A5C]">
                  <span
                    className={cn(
                      'h-2 w-2 rounded-full',
                      isConnected ? 'bg-[#16C79E]' : 'bg-amber-400',
                    )}
                    aria-hidden="true"
                  />
                  {isConnected ? 'Terhubung' : 'Mode REST'}
                </span>
              )}
            </div>
          </div>
        </div>

        {conversation && (
          <Link
            to={ordersSearchHref}
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-full border border-[#D8E4E0] bg-white px-4 text-xs font-semibold text-[#10302A] transition-colors hover:bg-[#F5F8F7]"
          >
            Lihat pesanan
          </Link>
        )}
      </header>

      {/* Messages Stream */}
      <div className="flex-1 space-y-3 overflow-y-auto bg-[#F9FBFA] px-5 py-4">
        {messages.length === 0 ? (
          <div className="flex h-full min-h-40 items-center justify-center text-center text-sm text-[#6B7F7A]">
            Belum ada pesan pada percakapan ini.
          </div>
        ) : (
          messages.map((message, index) => {
            const isOwn = message.senderRole === 'ADMIN'
            const dayLabel = formatDayPill(message.createdAt)
            const prevDayLabel = index > 0 ? formatDayPill(messages[index - 1].createdAt) : ''
            const showDayDivider = dayLabel && dayLabel !== prevDayLabel
            const orderLabel = message.orderId
              ? (orderCodeById[message.orderId] ??
                `Order #${message.orderId.slice(-6).toUpperCase()}`)
              : null
            const timeLabel = formatBubbleTime(message.createdAt)

            return (
              <div key={message.id} className="space-y-3">
                {showDayDivider && (
                  <div className="flex justify-center py-1">
                    <span className="rounded-full border border-[#E3ECE9] bg-white px-3 py-1 text-[11px] font-medium text-[#6B7F7A]">
                      {dayLabel}
                    </span>
                  </div>
                )}

                <div
                  className={cn(
                    'animate-ed-bubble flex flex-col',
                    isOwn ? 'items-end' : 'items-start',
                  )}
                >
                  {orderLabel && (
                    <span className="mb-1 inline-flex items-center rounded-full bg-[#E6F8F3] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#087A5C]">
                      {orderLabel}
                    </span>
                  )}

                  <div
                    className={cn(
                      'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed sm:max-w-[75%]',
                      isOwn
                        ? 'bg-[#16C79E] font-medium text-[#10302A]'
                        : 'border border-[#E3ECE9] bg-white text-[#10302A]',
                    )}
                  >
                    <p className="whitespace-pre-wrap break-words">{message.body}</p>
                  </div>

                  <span className="mt-1 px-1 text-[11px] text-[#6B7F7A]">
                    {timeLabel}
                    {isOwn ? ' · Terkirim' : ''}
                  </span>
                </div>
              </div>
            )
          })
        )}
        <div ref={endRef} />
      </div>

      {/* Composer & Tautkan Order */}
      <div className="space-y-2.5 border-t border-[#E3ECE9] bg-white px-5 py-3.5">
        {conversation && (
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="admin-chat-order-target" className="text-xs font-semibold text-[#6B7F7A]">
              Tautkan Order:
            </label>
            <div className="relative">
              <select
                id="admin-chat-order-target"
                value={targetOrderId}
                onChange={(event) => onSelectOrderId(event.target.value)}
                className="h-8 cursor-pointer appearance-none rounded-full border border-[#D8E4E0] bg-[#F5F8F7] pl-3.5 pr-8 text-xs font-semibold text-[#10302A] transition-colors hover:border-[#16C79E] focus:border-[#16C79E] focus:bg-white focus:outline-none"
              >
                <option value="">Umum (Tanpa Nomor Order)</option>
                {customerOrders.map((order) => (
                  <option key={order.id} value={order.id}>
                    {order.code} — {order.service?.name ?? 'Layanan'}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#087A5C]"
                aria-hidden="true"
              />
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(submitReply)} noValidate>
          <div className="flex items-center gap-2.5">
            <label htmlFor="admin-chat-pesan" className="sr-only">
              Balas pelanggan
            </label>
            <input
              id="admin-chat-pesan"
              type="text"
              disabled={!conversation}
              placeholder="Balas pelanggan…"
              aria-invalid={errors.body ? 'true' : undefined}
              className="h-11 min-w-0 flex-1 rounded-full border border-[#D8E4E0] bg-[#F5F8F7] px-4 text-sm text-[#10302A] placeholder:text-[#9AAAA5] focus:border-[#16C79E] focus:bg-white focus:outline-none disabled:opacity-60"
              {...register('body')}
            />
            <button
              type="submit"
              disabled={!conversation || isSubmitting}
              aria-label="Kirim balasan"
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#E6F8F3] text-[#087A5C] transition-colors hover:bg-[#16C79E] hover:text-[#10302A] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          {errors.body?.message && (
            <p className="mt-1.5 pl-4 text-xs font-medium text-red-600" role="alert">
              {errors.body.message}
            </p>
          )}
        </form>
      </div>
    </section>
  )
}
