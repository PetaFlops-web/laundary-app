import { Badge, type BadgeVariant } from '../../../components/ui/Badge'
import type { BookingStatus } from '../types/booking.dto'
import { BOOKING_STATUS_LABEL } from '../types/booking.schema'

const VARIANT_MAP: Record<BookingStatus, BadgeVariant> = {
  PENDING: 'warning',
  CONFIRMED: 'success',
  REJECTED: 'danger',
  CANCELLED: 'neutral',
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return <Badge variant={VARIANT_MAP[status]}>{BOOKING_STATUS_LABEL[status]}</Badge>
}
