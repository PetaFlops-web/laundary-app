import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useToast } from '../../../components/feedback/toast-context'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Modal } from '../../../components/ui/Modal'
import { Textarea } from '../../../components/ui/Textarea'
import { getApiErrorMessage } from '../../../utils/api-error'
import { useUpdateOrderStatus } from '../hooks/useOrders'
import type { AdminOrderStatus, Order } from '../types/order.dto'
import { ADMIN_STATUS_LABEL, orderStatusSchema, type OrderStatusFormInput } from '../types/order.schema'

interface OrderStatusModalProps {
  open: boolean
  order: Order
  action: AdminOrderStatus | null
  onClose: () => void
}

/** FR-34: ubah status alur pesanan (selesai / kirim / diterima / batal). */
export function OrderStatusModal({ open, order, action, onClose }: OrderStatusModalProps) {
  const toast = useToast()
  const updateStatus = useUpdateOrderStatus()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OrderStatusFormInput>({
    resolver: zodResolver(orderStatusSchema),
    defaultValues: { status: 'COMPLETED', note: '', courierName: '', deliveryAddress: '' },
  })

  useEffect(() => {
    if (open && action) {
      reset({
        status: action,
        note: '',
        courierName: '',
        deliveryAddress: order.deliveryAddress ?? '',
      })
    }
  }, [open, action, order.deliveryAddress, reset])

  const isDelivery = action === 'OUT_FOR_DELIVERY'

  const onSubmit = async (values: OrderStatusFormInput) => {
    if (!action) {
      return
    }

    try {
      await updateStatus.mutateAsync({
        id: order.id,
        payload: {
          status: values.status,
          note: values.note?.trim() ? values.note.trim() : undefined,
          courierName: values.courierName?.trim() ? values.courierName.trim() : undefined,
          deliveryAddress: values.deliveryAddress?.trim()
            ? values.deliveryAddress.trim()
            : undefined,
        },
      })
      toast.show({ variant: 'success', message: 'Status pesanan berhasil diperbarui.' })
      onClose()
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal mengubah status pesanan.'),
      })
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={action ? ADMIN_STATUS_LABEL[action] : 'Ubah Status'}
      description={`${order.code} · status saat ini: ${order.status}`}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <input type="hidden" {...register('status')} />

        {isDelivery && (
          <>
            <Input
              label="Nama Kurir"
              placeholder="mis. Budi"
              error={errors.courierName?.message}
              {...register('courierName')}
            />
            <Textarea
              label="Alamat Pengantaran"
              rows={2}
              helperText="Kosongkan untuk memakai alamat pesanan. Minimal 10 karakter bila diisi."
              error={errors.deliveryAddress?.message}
              {...register('deliveryAddress')}
            />
          </>
        )}

        <Textarea
          label="Catatan (opsional)"
          rows={2}
          error={errors.note?.message}
          {...register('note')}
        />

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            variant={action === 'CANCELLED' ? 'danger' : 'primary'}
            isLoading={isSubmitting}
          >
            Konfirmasi
          </Button>
        </div>
      </form>
    </Modal>
  )
}
