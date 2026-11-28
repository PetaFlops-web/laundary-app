import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useToast } from '../../../components/feedback/toast-context'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Modal } from '../../../components/ui/Modal'
import { getApiErrorMessage } from '../../../utils/api-error'
import { formatIDR, formatUnit } from '../../../utils/format'
import { useWeighOrder } from '../hooks/useOrders'
import type { Order } from '../types/order.dto'
import { weighSchema, type WeighFormInput } from '../types/order.schema'

interface WeighModalProps {
  open: boolean
  order: Order
  onClose: () => void
  onSuccess?: () => void
}

/** FR-32: catat hasil penimbangan + tampilkan saran harga otomatis. */
export function WeighModal({ open, order, onClose, onSuccess }: WeighModalProps) {
  const toast = useToast()
  const weighOrder = useWeighOrder()

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<WeighFormInput>({
    resolver: zodResolver(weighSchema),
    defaultValues: { weightKg: order.weightKg ?? '' },
  })

  useEffect(() => {
    if (open) {
      reset({ weightKg: order.weightKg ?? '' })
    }
  }, [open, order.weightKg, reset])

  const weightValue = useWatch({ control, name: 'weightKg', defaultValue: '' })
  const servicePrice = order.service ? Number(order.service.price) : 0
  const suggestion = Number(weightValue) > 0 ? Number(weightValue) * servicePrice : 0

  const onSubmit = async (values: WeighFormInput) => {
    try {
      await weighOrder.mutateAsync({ id: order.id, payload: { weightKg: values.weightKg } })
      toast.show({ variant: 'success', message: 'Berat berhasil dicatat. Lanjutkan tetapkan harga.' })
      onClose()
      onSuccess?.()
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal mencatat berat.'),
      })
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Catat Hasil Penimbangan"
      description={`${order.code} · ${order.service?.name ?? 'Layanan'}`}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Berat (kg)"
          inputMode="decimal"
          placeholder="3.5"
          error={errors.weightKg?.message}
          {...register('weightKg')}
        />

        {order.service && (
          <div className="rounded-xl bg-tint px-4 py-3 text-sm text-ink">
            <p>
              Tarif: <strong className="text-navy">{formatIDR(order.service.price)}</strong>{' '}
              {formatUnit(order.service.unit === 'ITEM' ? 'ITEM' : 'KG')}
            </p>
            {suggestion > 0 && (
              <p className="mt-1">
                Saran harga:{' '}
                <strong className="text-navy">{formatIDR(suggestion)}</strong>
              </p>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Simpan Berat
          </Button>
        </div>
      </form>
    </Modal>
  )
}
