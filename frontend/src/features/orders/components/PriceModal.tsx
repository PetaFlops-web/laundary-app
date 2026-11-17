import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useToast } from '../../../components/feedback/toast-context'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Modal } from '../../../components/ui/Modal'
import { Textarea } from '../../../components/ui/Textarea'
import { getApiErrorMessage } from '../../../utils/api-error'
import { formatIDR } from '../../../utils/format'
import { useSetOrderPrice } from '../hooks/useOrders'
import type { Order } from '../types/order.dto'
import { priceSchema, type PriceFormInput } from '../types/order.schema'

interface PriceModalProps {
  open: boolean
  order: Order
  onClose: () => void
}

/** FR-33: tetapkan total harga; `priceNote` wajib bila menyimpang dari saran sistem. */
export function PriceModal({ open, order, onClose }: PriceModalProps) {
  const toast = useToast()
  const setPrice = useSetOrderPrice()

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PriceFormInput>({
    resolver: zodResolver(priceSchema),
    defaultValues: { totalPrice: order.totalPrice ?? order.suggestedPrice ?? '', priceNote: '' },
  })

  useEffect(() => {
    if (open) {
      reset({
        totalPrice: order.totalPrice ?? order.suggestedPrice ?? '',
        priceNote: order.priceNote ?? '',
      })
    }
  }, [open, order.totalPrice, order.suggestedPrice, order.priceNote, reset])

  const suggested = order.suggestedPrice
  const suggestedNumber = suggested ? Number(suggested) : null

  const onSubmit = async (values: PriceFormInput) => {
    const differs = suggestedNumber !== null && Number(values.totalPrice) !== suggestedNumber

    if (differs && !values.priceNote?.trim()) {
      setError('priceNote', {
        type: 'manual',
        message: 'Catatan wajib diisi karena harga berbeda dari saran sistem',
      })
      return
    }

    try {
      await setPrice.mutateAsync({
        id: order.id,
        payload: {
          totalPrice: values.totalPrice,
          priceNote: values.priceNote?.trim() ? values.priceNote.trim() : undefined,
        },
      })
      toast.show({ variant: 'success', message: 'Harga berhasil ditetapkan.' })
      onClose()
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal menetapkan harga.'),
      })
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tetapkan Total Harga"
      description={`${order.code} · berat ${order.weightKg ?? '—'} kg`}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {suggested && (
          <div className="rounded-xl bg-tint px-4 py-3 text-sm text-ink">
            Saran sistem: <strong className="text-navy">{formatIDR(suggested)}</strong>
          </div>
        )}

        <Input
          label="Total Harga (Rp)"
          inputMode="decimal"
          placeholder="35000"
          error={errors.totalPrice?.message}
          {...register('totalPrice')}
        />

        <Textarea
          label="Catatan Harga"
          rows={2}
          helperText={
            suggested
              ? 'Wajib diisi bila total berbeda dari saran sistem.'
              : 'Opsional.'
          }
          error={errors.priceNote?.message}
          {...register('priceNote')}
        />

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Simpan Harga
          </Button>
        </div>
      </form>
    </Modal>
  )
}
