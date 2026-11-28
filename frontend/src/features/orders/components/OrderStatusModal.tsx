import { zodResolver } from '@hookform/resolvers/zod'
import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useToast } from '../../../components/feedback/toast-context'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Modal } from '../../../components/ui/Modal'
import { Select } from '../../../components/ui/Select'
import { Textarea } from '../../../components/ui/Textarea'
import { CourierModal } from '../../couriers/components/CourierModal'
import { useActiveCouriers } from '../../couriers/hooks/useCouriers'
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
  const { data: activeCouriers = [] } = useActiveCouriers()

  const [createCourierOpen, setCreateCourierOpen] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OrderStatusFormInput>({
    resolver: zodResolver(orderStatusSchema),
    defaultValues: { status: 'COMPLETED', note: '', courierId: '', courierName: '', deliveryAddress: '' },
  })

  const selectedCourierId = useWatch({ control, name: 'courierId', defaultValue: '' })

  useEffect(() => {
    if (open && action) {
      reset({
        status: action,
        note: '',
        courierId: '',
        courierName: '',
        deliveryAddress: order.deliveryAddress ?? '',
      })
    }
  }, [open, action, order.deliveryAddress, reset])

  const isDelivery = action === 'OUT_FOR_DELIVERY'

  const handleCourierSelect = (courierId: string) => {
    setValue('courierId', courierId)
    if (!courierId) {
      return
    }
    const found = activeCouriers.find((c) => c.id === courierId)
    if (found) {
      setValue('courierName', found.name)
    }
  }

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
          courierId: values.courierId || undefined,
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
    <>
      <Modal
        open={open}
        onClose={onClose}
        title={action ? ADMIN_STATUS_LABEL[action] : 'Ubah Status'}
        description={`${order.code} · status saat ini: ${order.status}`}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <input type="hidden" {...register('status')} />

          {isDelivery && (
            <div className="space-y-3 rounded-2xl border border-blue-100 bg-blue-50/50 p-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-semibold text-navy">
                    Pilih Kurir dari Master Data
                  </label>
                  <button
                    type="button"
                    onClick={() => setCreateCourierOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    Tambah Kurir Baru
                  </button>
                </div>
                <Select
                  options={[
                    { value: '', label: '-- Pilih Kurir Tersimpan --' },
                    ...activeCouriers.map((c) => ({
                      value: c.id,
                      label: `${c.name} — ${c.phone}${c.vehiclePlate ? ` (${c.vehiclePlate})` : ''}`,
                    })),
                  ]}
                  value={selectedCourierId}
                  onChange={(e) => handleCourierSelect(e.target.value)}
                />
              </div>

              <Input
                label="Nama Kurir Pengantar"
                placeholder="mis. Budi Santoso"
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
            </div>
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

      <CourierModal
        open={createCourierOpen}
        courier={null}
        onClose={() => setCreateCourierOpen(false)}
        onSuccess={(newCourier) => {
          handleCourierSelect(newCourier.id)
          setCreateCourierOpen(false)
        }}
      />
    </>
  )
}
