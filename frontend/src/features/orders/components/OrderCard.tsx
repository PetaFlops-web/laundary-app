import { CalendarDays, Scale, Wallet } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../../components/ui/Card'
import { formatDateTime, formatIDR } from '../../../utils/format'
import type { Order } from '../types/order.dto'
import { OrderStatusBadge } from './OrderStatusBadge'

interface OrderCardProps {
  order: Order
  /** Tampilkan nama pelanggan (untuk daftar admin). */
  showCustomer?: boolean
  to: string
  action?: ReactNode
}

/** Kartu ringkas pesanan (FR-35). */
export function OrderCard({ order, showCustomer = false, to, action }: OrderCardProps) {
  const unit = order.service?.unit === 'ITEM' ? 'item' : 'kg'

  return (
    <Card className="flex h-full flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-muted">{order.code}</p>
          <h3 className="mt-0.5 font-bold text-navy">
            {order.service?.name ?? 'Layanan'}
          </h3>
          {showCustomer && (
            <p className="text-sm text-muted">
              {order.customerName} · {order.customerPhone}
            </p>
          )}
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <ul className="space-y-1.5 text-sm text-ink">
        <li className="flex items-center gap-2">
          <Scale className="h-4 w-4 shrink-0 text-muted" />
          Berat: {order.weightKg ? `${order.weightKg} ${unit}` : 'belum ditimbang'}
        </li>
        <li className="flex items-center gap-2">
          <Wallet className="h-4 w-4 shrink-0 text-muted" />
          Total: {order.totalPrice ? formatIDR(order.totalPrice) : 'belum ditetapkan'}
        </li>
        <li className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 shrink-0 text-muted" />
          {formatDateTime(order.createdAt)}
        </li>
      </ul>

      <div className="mt-auto flex items-center justify-between gap-2 pt-2">
        <Link to={to} className="text-sm font-semibold text-brand-strong hover:underline">
          Lihat detail →
        </Link>
        {action}
      </div>
    </Card>
  )
}
