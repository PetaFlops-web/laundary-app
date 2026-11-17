import { ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Skeleton } from '../../components/feedback/Skeleton'
import { useToast } from '../../components/feedback/toast-context'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { OrderStatusBadge } from '../../features/orders/components/OrderStatusBadge'
import { usePaymentReminders, useSelfPickupReminders } from '../../features/orders/hooks/useOrders'
import { ordersService } from '../../features/orders/services/orders.service'
import type { Order } from '../../features/orders/types/order.dto'
import { getApiErrorMessage } from '../../utils/api-error'
import { formatDateTime, formatIDR } from '../../utils/format'

interface ReminderActionProps {
  orderId: string
  kind: 'payment' | 'pickup'
}

/** FR-37/FR-38: buat tautan wa.me lalu buka di tab baru (generator manual). */
function ReminderAction({ orderId, kind }: ReminderActionProps) {
  const toast = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const openReminder = async () => {
    setIsLoading(true)

    try {
      const { link } =
        kind === 'payment'
          ? await ordersService.getPaymentReminderLink(orderId)
          : await ordersService.getSelfPickupReminderLink(orderId)

      window.open(link, '_blank', 'noopener,noreferrer')
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal membuat tautan pengingat.'),
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button
      size="sm"
      variant="outline"
      isLoading={isLoading}
      onClick={openReminder}
      leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
    >
      Kirim via WhatsApp
    </Button>
  )
}

function ReminderTable({
  orders,
  kind,
  emptyLabel,
}: {
  orders: Order[]
  kind: 'payment' | 'pickup'
  emptyLabel: string
}) {
  if (orders.length === 0) {
    return <p className="text-sm text-muted">{emptyLabel}</p>
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-sm">
        <thead>
          <tr className="border-b border-line-soft text-left text-xs font-semibold text-muted">
            <th className="px-3 py-2">Kode</th>
            <th className="px-3 py-2">Pelanggan</th>
            <th className="px-3 py-2">Total</th>
            <th className="px-3 py-2">Status</th>
            <th className="px-3 py-2">Dibuat</th>
            <th className="px-3 py-2 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-b border-line-soft last:border-0">
              <td className="px-3 py-2">
                <Link
                  to={`/admin/orders/${order.id}`}
                  className="font-mono text-xs font-semibold text-brand-strong hover:underline"
                >
                  {order.code}
                </Link>
              </td>
              <td className="px-3 py-2">
                <span className="font-semibold text-navy">{order.customerName}</span>
                <span className="mt-0.5 block text-xs text-muted">{order.customerPhone}</span>
              </td>
              <td className="px-3 py-2 text-ink">
                {order.totalPrice ? formatIDR(order.totalPrice) : '—'}
              </td>
              <td className="px-3 py-2">
                <OrderStatusBadge status={order.status} />
              </td>
              <td className="px-3 py-2 text-xs text-muted">{formatDateTime(order.createdAt)}</td>
              <td className="px-3 py-2 text-right">
                <ReminderAction orderId={order.id} kind={kind} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** FR-37/FR-38: daftar pengingat pembayaran & pengambilan cucian (admin). */
export function AdminRemindersPage() {
  const payment = usePaymentReminders()
  const pickup = useSelfPickupReminders()

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy">Pengingat</h1>
        <p className="mt-1 text-sm text-muted">
          Daftar ini memakai batas hari dari pengaturan usaha. Tautan dikirim manual lewat
          WhatsApp.
        </p>
      </div>

      <Card className="space-y-3">
        <h2 className="font-bold text-navy">Pengingat Pembayaran</h2>
        <p className="text-xs text-muted">
          Pesanan berstatus menunggu pembayaran yang sudah melewati batas hari pengingat.
        </p>
        {payment.isLoading ? (
          <Skeleton className="h-24 w-full rounded-2xl" />
        ) : (
          <ReminderTable
            orders={payment.data ?? []}
            kind="payment"
            emptyLabel="Tidak ada pengingat pembayaran saat ini."
          />
        )}
      </Card>

      <Card className="space-y-3">
        <h2 className="font-bold text-navy">Pengingat Ambil Cucian</h2>
        <p className="text-xs text-muted">
          Pesanan selesai dikerjakan yang belum diambil melewati batas hari pengambilan.
        </p>
        {pickup.isLoading ? (
          <Skeleton className="h-24 w-full rounded-2xl" />
        ) : (
          <ReminderTable
            orders={pickup.data ?? []}
            kind="pickup"
            emptyLabel="Tidak ada pengingat pengambilan saat ini."
          />
        )}
      </Card>
    </div>
  )
}
