import { Badge, type BadgeVariant } from '../../../components/ui/Badge'
import type { OrderStatus } from '../types/order.dto'
import { ORDER_STATUS_LABEL } from '../types/order.schema'

const VARIANT_MAP: Record<OrderStatus, BadgeVariant> = {
  PICKED_UP: 'info',
  WEIGHED: 'brand',
  AWAITING_PAYMENT: 'warning',
  PAID: 'success',
  COMPLETED: 'success',
  OUT_FOR_DELIVERY: 'info',
  DELIVERED: 'success',
  CANCELLED: 'neutral',
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={VARIANT_MAP[status]}>{ORDER_STATUS_LABEL[status]}</Badge>
}
