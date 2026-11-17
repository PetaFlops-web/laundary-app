import { History } from 'lucide-react'
import { Card } from '../../../components/ui/Card'
import { formatDateTime } from '../../../utils/format'
import type { OrderStatusLog } from '../types/order.dto'
import { ORDER_STATUS_LABEL } from '../types/order.schema'
import type { OrderStatus } from '../types/order.dto'

interface OrderTimelineProps {
  logs: OrderStatusLog[]
}

const ACTOR_LABEL: Record<string, string> = {
  ADMIN: 'Admin',
  CUSTOMER: 'Pelanggan',
  SYSTEM: 'Sistem',
}

/** FR-34/FR-35: riwayat log status pesanan. */
export function OrderTimeline({ logs }: OrderTimelineProps) {
  if (logs.length === 0) {
    return (
      <Card>
        <p className="text-sm text-muted">Belum ada riwayat status.</p>
      </Card>
    )
  }

  return (
    <Card className="space-y-4">
      <h2 className="flex items-center gap-2 font-bold text-navy">
        <History className="h-4 w-4 text-muted" />
        Riwayat Status
      </h2>

      <ol className="space-y-4">
        {logs.map((log, index) => {
          const label =
            ORDER_STATUS_LABEL[log.status as OrderStatus] ?? log.status

          return (
            <li key={log.id} className="relative flex gap-3 pb-1">
              <div className="flex flex-col items-center">
                <span
                  className={
                    index === 0
                      ? 'mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-brand'
                      : 'mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-line'
                  }
                />
                {index < logs.length - 1 && <span className="mt-1 w-px flex-1 bg-line-soft" />}
              </div>

              <div className="pb-2">
                <p className="text-sm font-semibold text-navy">{label}</p>
                <p className="text-xs text-muted">
                  {ACTOR_LABEL[log.actor] ?? log.actor} · {formatDateTime(log.changedAt)}
                </p>
                {log.note && <p className="mt-1 text-sm text-ink">{log.note}</p>}
              </div>
            </li>
          )
        })}
      </ol>
    </Card>
  )
}
