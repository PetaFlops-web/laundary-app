import { History } from 'lucide-react'
import { formatDateTime } from '../../../utils/format'
import type { OrderStatus, OrderStatusLog } from '../types/order.dto'
import { ORDER_STATUS_LABEL } from '../types/order.schema'

interface OrderTimelineProps {
  logs: OrderStatusLog[]
}

const ACTOR_LABEL: Record<string, string> = {
  ADMIN: 'Admin',
  CUSTOMER: 'Pelanggan',
  SYSTEM: 'Sistem',
}

/** FR-34/FR-35: riwayat log status pesanan (selaras palet 60-30-10). */
export function OrderTimeline({ logs }: OrderTimelineProps) {
  if (logs.length === 0) {
    return (
      <section className="rounded-3xl border border-ed-sky-soft/75 bg-white p-5 sm:p-6">
        <p className="font-ed-body text-sm text-ed-muted">Belum ada riwayat status.</p>
      </section>
    )
  }

  return (
    <section className="space-y-4 rounded-3xl border border-ed-sky-soft/75 bg-white p-5 sm:p-6">
      <h2 className="flex items-center gap-2 font-ed-heading text-base font-bold text-ed-ink">
        <History className="h-4 w-4 text-ed-sky-deep" aria-hidden="true" />
        <span>Riwayat Status</span>
      </h2>

      <ol className="space-y-4">
        {logs.map((log, index) => {
          const label = ORDER_STATUS_LABEL[log.status as OrderStatus] ?? log.status

          return (
            <li key={log.id} className="relative flex gap-3 pb-1">
              <div className="flex flex-col items-center">
                <span
                  className={
                    index === 0
                      ? 'mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-ed-sky-deep'
                      : 'mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-ed-sky-soft'
                  }
                />
                {index < logs.length - 1 && (
                  <span className="mt-1 w-px flex-1 bg-ed-sky-soft/50" />
                )}
              </div>

              <div className="pb-2">
                <p className="font-ed-body text-sm font-semibold text-ed-ink">{label}</p>
                <p className="font-ed-body text-xs text-ed-muted">
                  {ACTOR_LABEL[log.actor] ?? log.actor} · {formatDateTime(log.changedAt)}
                </p>
                {log.note && <p className="mt-1 font-ed-body text-sm text-ed-body">{log.note}</p>}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
