import { Search } from 'lucide-react'
import { Skeleton } from '../../../components/feedback/Skeleton'
import { cn } from '../../../utils/cn'
import { formatIDR } from '../../../utils/format'
import type { Order } from '../../orders/types/order.dto'
import { ORDER_STATUS_LABEL } from '../../orders/types/order.schema'
import type { ChatMessageView } from '../types/chat.dto'

interface OrderChatListProps {
  orders: Order[]
  totalCount: number
  selectedOrderId: string | null
  onSelectOrder: (orderId: string) => void
  lastMessageByOrder: Record<string, ChatMessageView | undefined>
  unreadCountByOrder: Record<string, number>
  searchQuery: string
  onSearchChange: (value: string) => void
  isLoading: boolean
}

/** Switcher pill horizontal untuk mobile/tablet (Frame FigCraft `Mobile chat admin` 4432). */
export function OrderChatMobileSwitcher({
  orders,
  selectedOrderId,
  onSelectOrder,
  unreadCountByOrder,
}: Pick<
  OrderChatListProps,
  'orders' | 'selectedOrderId' | 'onSelectOrder' | 'unreadCountByOrder'
>) {
  if (orders.length === 0) {
    return null
  }

  return (
    <div className="animate-ed-fade-up rounded-2xl border border-ed-sky-soft/75 bg-white px-3.5 py-2.5 lg:hidden">
      <div className="flex items-center justify-between gap-2">
        <p className="font-ed-body text-[11px] font-semibold text-ed-muted">Pilih Nomor Order:</p>
        <span className="font-ed-mono text-[11px] font-bold text-ed-sky-deep">
          {orders.length} order
        </span>
      </div>
      <div className="mt-2 flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {orders.map((order) => {
          const isActive = order.id === selectedOrderId
          const unreadCount = unreadCountByOrder[order.id] ?? 0

          return (
            <button
              key={order.id}
              type="button"
              onClick={() => onSelectOrder(order.id)}
              aria-current={isActive ? 'true' : undefined}
              className={cn(
                'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-ed-mono text-xs font-bold transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.95]',
                isActive
                  ? 'border-ed-sky-deep bg-ed-sky-deep text-white shadow-2xs'
                  : 'border-ed-sky-soft bg-ed-bg text-ed-ink hover:bg-ed-ice',
              )}
            >
              <span>{order.code}</span>
              {unreadCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-ed-coral px-1 text-[10px] font-bold text-ed-coral-ink motion-safe:animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Panel kiri halaman /chat: daftar nomor order yang dapat dipilih untuk diskusi. */
export function OrderChatList({
  orders,
  totalCount,
  selectedOrderId,
  onSelectOrder,
  lastMessageByOrder,
  unreadCountByOrder,
  searchQuery,
  onSearchChange,
  isLoading,
}: OrderChatListProps) {
  return (
    <aside
      aria-label="Daftar nomor order"
      className="hidden flex-col rounded-3xl border border-ed-sky-soft/75 bg-white p-5 lg:flex lg:h-[640px]"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-ed-heading text-[16px] font-bold text-ed-ink">Daftar Nomor Order</h2>
        <span
          className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-ed-ice px-2 font-ed-mono text-xs font-bold text-ed-sky-deep"
          aria-label={`Total ${totalCount} order`}
        >
          {totalCount}
        </span>
      </div>

      <div className="relative mt-4">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ed-muted"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Cari nomor order (mis. LJQYMV)..."
          aria-label="Cari nomor order"
          className="h-10 w-full rounded-xl border border-ed-sky-soft/60 bg-ed-bg pl-10 pr-3.5 font-ed-body text-sm text-ed-ink placeholder:text-ed-muted focus:border-ed-sky-deep focus:bg-white focus:outline-none"
        />
      </div>

      <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
        {isLoading ? (
          <>
            <Skeleton className="h-24 w-full rounded-3xl" />
            <Skeleton className="h-24 w-full rounded-3xl" />
            <Skeleton className="h-24 w-full rounded-3xl" />
          </>
        ) : orders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-ed-sky-soft bg-ed-bg p-5 text-center">
            <p className="font-ed-body text-sm font-medium text-ed-body">
              {searchQuery.trim()
                ? 'Nomor order tidak ditemukan.'
                : 'Belum ada pesanan untuk didiskusikan.'}
            </p>
          </div>
        ) : (
          orders.map((order) => {
            const isActive = order.id === selectedOrderId
            const unreadCount = unreadCountByOrder[order.id] ?? 0
            const lastMessage = lastMessageByOrder[order.id]
            const unit = order.service?.unit === 'ITEM' ? 'item' : 'kg'
            const weightLabel = order.weightKg ? `${order.weightKg} ${unit}` : 'Menunggu timbang'
            const priceLabel = order.totalPrice
              ? formatIDR(order.totalPrice)
              : ORDER_STATUS_LABEL[order.status]

            return (
              <button
                key={order.id}
                type="button"
                onClick={() => onSelectOrder(order.id)}
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'w-full cursor-pointer rounded-3xl border p-4 text-left transition-colors',
                  isActive
                    ? 'border-ed-sky-deep bg-ed-ice'
                    : 'border-ed-sky-soft/75 bg-ed-bg hover:border-ed-sky',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-ed-mono text-sm font-bold text-ed-ink">{order.code}</span>
                  {unreadCount > 0 ? (
                    <span
                      className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ed-coral px-1.5 font-ed-mono text-[11px] font-bold text-ed-coral-ink"
                      aria-label={`${unreadCount} pesan belum dibaca`}
                    >
                      {unreadCount}
                    </span>
                  ) : (
                    <span
                      className={cn(
                        'font-ed-mono text-xs font-semibold',
                        order.totalPrice ? 'text-ed-ink' : 'text-ed-sky-deep',
                      )}
                    >
                      {priceLabel}
                    </span>
                  )}
                </div>

                <p className="mt-1 font-ed-body text-xs font-semibold text-ed-sky-deep">
                  {order.service?.name ?? 'Layanan'} · {weightLabel}
                </p>

                <p className="mt-1.5 line-clamp-2 font-ed-body text-xs leading-relaxed text-ed-body">
                  {lastMessage
                    ? lastMessage.body
                    : 'Belum ada pesan. Klik untuk tanya admin tentang order ini.'}
                </p>
              </button>
            )
          })
        )}
      </div>
    </aside>
  )
}
