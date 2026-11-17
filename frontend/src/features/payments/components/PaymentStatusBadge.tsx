import { Badge } from '../../../components/ui/Badge'
import type { PaymentStatus } from '../types/payment.dto'
import { PAYMENT_STATUS_LABEL, PAYMENT_STATUS_VARIANT } from '../types/payment.schema'

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <Badge variant={PAYMENT_STATUS_VARIANT[status]}>{PAYMENT_STATUS_LABEL[status]}</Badge>
}
