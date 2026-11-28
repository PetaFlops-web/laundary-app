import { zodResolver } from '@hookform/resolvers/zod'
import { ExternalLink, MapPin, MessageCircle, Package, Send } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { Skeleton } from '../../../components/feedback/Skeleton'
import { cn } from '../../../utils/cn'
import { formatDateTime, formatIDR } from '../../../utils/format'
import type { Order } from '../../orders/types/order.dto'
import { ORDER_STATUS_LABEL } from '../../orders/types/order.schema'
import type { ChatMessageView } from '../types/chat.dto'
import { messageSchema, type MessageFormInput } from '../types/chat.schema'

const QUICK_REPLIES = [
  'Cek progres cucian',
  'Minta antar jam 5 sore',
  'Konfirmasi berat timbangan',
] as const

interface OrderChatRoomProps {
  order: Order | null
  ordersCount: number
  messages: ChatMessageView[]
  isConnected: boolean
  isLoading: boolean
  onSend: (body: string) => Promise<void>
}

function formatMessageTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

/** Panel kanan halaman /chat: header order aktif, strip konteks, pesan, dan composer. */
export function OrderChatRoom({
  order,
  ordersCount,
  messages,
  isConnected,
  isLoading,
  onSend,
}: OrderChatRoomProps) {
  const streamEndRef = useRef<HTMLDivElement>(null)

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MessageFormInput>({
    resolver: zodResolver(messageSchema),
    defaultValues: { body: '' },
  })

  useEffect(() => {
    streamEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, order?.id])

  const submitMessage = async (values: MessageFormInput) => {
    await onSend(values.body)
    reset({ body: '' })
  }

  const handleQuickReply = (preset: string) => {
    setValue('body', preset, { shouldDirty: true, shouldValidate: true })
    const input = document.getElementById('order-chat-input')
    if (input instanceof HTMLInputElement) {
      input.focus()
    }
  }

  if (isLoading) {
    return (
      <section className="flex flex-col rounded-3xl border border-ed-sky-soft/75 bg-white p-6 lg:h-[640px]">
        <Skeleton className="h-14 w-full rounded-2xl" />
        <Skeleton className="mt-4 h-10 w-full rounded-xl" />
        <Skeleton className="mt-4 flex-1 rounded-2xl" />
      </section>
    )
  }

  if (!order) {
    return (
      <section
        aria-label="Room chat order"
        className="flex flex-col items-center justify-center rounded-3xl border border-ed-sky-soft/75 bg-white p-8 text-center lg:h-[640px]"
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep">
          <Package className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="mt-4 font-ed-heading text-lg font-bold text-ed-ink">
          {ordersCount === 0 ? 'Belum Ada Nomor Order' : 'Pilih Nomor Order'}
        </h2>
        <p className="mt-1.5 max-w-md font-ed-body text-sm text-ed-body">
          {ordersCount === 0
            ? 'Setelah booking Anda diverifikasi admin menjadi pesanan, Anda bisa langsung berdiskusi per nomor order di sini.'
            : 'Pilih salah satu nomor order di panel sebelah kiri untuk membuka riwayat chat bersama admin.'}
        </p>
        {ordersCount === 0 && (
          <Link
            to="/booking"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-ed-coral px-5 font-ed-body text-sm font-semibold text-ed-coral-ink transition-colors hover:bg-ed-coral-hover"
          >
            Buat Booking Sekarang
          </Link>
        )}
      </section>
    )
  }

  const unit = order.service?.unit === 'ITEM' ? 'item' : 'kg'
  const weightLabel = order.weightKg ? `${order.weightKg} ${unit}` : 'Belum ditimbang'
  const priceLabel = order.totalPrice ? formatIDR(order.totalPrice) : 'Harga belum terbit'
  const addressLabel =
    order.delivery?.address || order.deliveryAddress || 'Ambil di outlet Achilla Laundry'

  return (
    <section
      aria-label={`Chat admin untuk order ${order.code}`}
      className="flex h-[calc(100dvh-14.5rem)] min-h-[380px] flex-col overflow-hidden rounded-3xl border border-ed-sky-soft/75 bg-white md:h-[calc(100dvh-12rem)] lg:h-[640px]"
    >
      {/* Active Order Chat Header */}
      <header className="flex items-center justify-between gap-2.5 border-b border-ed-sky-soft/50 bg-white px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span
            className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ed-sky text-white sm:flex"
            aria-hidden="true"
          >
            <MessageCircle className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h2 className="whitespace-nowrap font-ed-mono text-sm font-bold text-ed-ink sm:text-base">
                {order.code}
              </h2>
              <span className="inline-flex items-center whitespace-nowrap rounded-full bg-ed-ice px-2 py-0.5 font-ed-body text-[11px] font-semibold text-ed-sky-deep sm:px-2.5 sm:text-xs">
                {ORDER_STATUS_LABEL[order.status]}
              </span>
            </div>
            <p className="mt-0.5 truncate font-ed-body text-xs text-ed-body sm:text-sm">
              {order.service?.name ?? 'Layanan'} · {weightLabel} · {priceLabel}
              <span className="hidden sm:inline">
                {' · '}
                <span className={isConnected ? 'font-semibold text-ed-sky-deep' : 'text-ed-muted'}>
                  {isConnected ? 'Admin Outlet Online' : 'Mode REST Aktif'}
                </span>
              </span>
            </p>
          </div>
        </div>

        <Link
          to={`/orders/${order.id}`}
          className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-ed-sky bg-white px-3 font-ed-body text-xs font-semibold text-ed-sky-deep transition-colors hover:bg-ed-ice sm:h-9 sm:gap-1.5 sm:px-3.5 sm:text-sm"
        >
          <span className="sm:hidden">Detail</span>
          <span className="hidden sm:inline">Detail Order</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </header>

      {/* Order Context Strip */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-ed-sky-soft/45 bg-ed-bg px-4 py-2 sm:px-6 sm:py-2.5">
        <p className="flex min-w-0 items-center gap-1.5 truncate font-ed-body text-[11px] text-ed-body sm:text-xs">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-ed-sky-deep" aria-hidden="true" />
          <span className="truncate">
            <strong className="font-semibold text-ed-ink">Alamat:</strong> {addressLabel}
          </span>
        </p>
        <span className="hidden font-ed-mono text-xs text-ed-muted sm:inline">
          {formatDateTime(order.createdAt)}
        </span>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 space-y-4 overflow-y-auto bg-ed-bg p-5 sm:px-6">
        {messages.length === 0 ? (
          <div className="flex h-full min-h-44 flex-col items-center justify-center text-center">
            <p className="font-ed-body text-sm font-medium text-ed-body">
              Belum ada percakapan untuk order{' '}
              <span className="font-ed-mono font-bold text-ed-ink">{order.code}</span>.
            </p>
            <p className="mt-1 font-ed-body text-xs text-ed-muted">
              Pilih pesan cepat di bawah atau tulis pertanyaan Anda ke admin.
            </p>
          </div>
        ) : (
          messages.map((message) => {
            const isOwn = message.senderRole === 'CUSTOMER'
            const timeLabel = formatMessageTime(message.createdAt)

            return (
              <div
                key={message.id}
                className={cn(
                  'animate-ed-bubble flex flex-col',
                  isOwn ? 'items-end' : 'items-start',
                )}
              >
                <div
                  className={cn(
                    'max-w-[85%] rounded-3xl border px-4 py-3 font-ed-body text-sm leading-relaxed text-ed-ink sm:max-w-[78%]',
                    isOwn
                      ? 'border-ed-sky-soft bg-ed-ice'
                      : 'border-ed-sky-soft/75 bg-white shadow-xs',
                  )}
                >
                  <p className="whitespace-pre-wrap break-words">{message.body}</p>
                </div>
                <span className="mt-1 px-2 font-ed-body text-[11px] text-ed-muted">
                  {isOwn ? 'Anda' : 'Admin'}
                  {timeLabel ? ` · ${timeLabel}` : ''}
                </span>
              </div>
            )
          })
        )}
        <div ref={streamEndRef} />
      </div>

      {/* Quick Reply Chips & Composer */}
      <div className="border-t border-ed-sky-soft/50 bg-white px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:gap-2">
          <span className="hidden shrink-0 font-ed-body text-xs font-semibold text-ed-muted sm:inline">
            Pesan cepat:
          </span>
          {QUICK_REPLIES.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => handleQuickReply(preset)}
              className="shrink-0 cursor-pointer rounded-full border border-ed-sky-soft bg-ed-bg px-3 py-1 font-ed-body text-xs font-semibold text-ed-sky-deep transition-[background-color,border-color,transform] duration-150 hover:border-ed-sky hover:bg-ed-ice active:scale-[0.95]"
            >
              {preset}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit(submitMessage)} className="mt-3" noValidate>
          <div className="flex items-center gap-2.5">
            <label htmlFor="order-chat-input" className="sr-only">
              Tulis pesan untuk admin terkait order {order.code}
            </label>
            <input
              id="order-chat-input"
              type="text"
              placeholder="Tulis pesan untuk admin terkait order ini..."
              aria-invalid={errors.body ? 'true' : undefined}
              className="h-11 min-w-0 flex-1 rounded-full border border-ed-sky-soft/80 bg-ed-bg px-4 font-ed-body text-sm text-ed-ink placeholder:text-ed-muted focus:border-ed-sky-deep focus:bg-white focus:outline-none"
              {...register('body')}
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-ed-coral px-5 font-ed-body text-sm font-semibold text-ed-coral-ink transition-[background-color,transform] duration-150 hover:bg-ed-coral-hover active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{isSubmitting ? 'Mengirim…' : 'Kirim'}</span>
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          {errors.body?.message && (
            <p className="mt-1.5 pl-4 font-ed-body text-xs font-medium text-red-600" role="alert">
              {errors.body.message}
            </p>
          )}
        </form>
      </div>
    </section>
  )
}
