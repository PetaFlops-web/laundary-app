import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useToast } from '../../../components/feedback/toast-context'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Modal } from '../../../components/ui/Modal'
import { Select } from '../../../components/ui/Select'
import { Textarea } from '../../../components/ui/Textarea'
import { getApiErrorMessage } from '../../../utils/api-error'
import { useCreateService, useUpdateService } from '../hooks/useServices'
import {
  SERVICE_TYPE_LABEL,
  SERVICE_UNIT_LABEL,
  serviceSchema,
  type ServiceFormInput,
} from '../types/service.schema'
import type { Service } from '../types/service.dto'

interface ServiceFormModalProps {
  open: boolean
  /** null → mode tambah; ada nilai → mode ubah. */
  service: Service | null
  onClose: () => void
}

const EMPTY: ServiceFormInput = {
  name: '',
  description: '',
  type: 'REGULAR',
  price: '',
  unit: 'KG',
  estimatedHours: '',
  isActive: 'true',
}

/** FR-11: modal tambah/ubah layanan (admin). */
export function ServiceFormModal({ open, service, onClose }: ServiceFormModalProps) {
  const toast = useToast()
  const createService = useCreateService()
  const updateService = useUpdateService()
  const isEdit = Boolean(service)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ServiceFormInput>({
    resolver: zodResolver(serviceSchema),
    defaultValues: EMPTY,
  })

  useEffect(() => {
    if (!open) {
      return
    }

    reset(
      service
        ? {
            name: service.name,
            description: service.description ?? '',
            type: service.type,
            price: String(Number(service.price)),
            unit: service.unit,
            estimatedHours: String(service.estimatedHours),
            isActive: service.isActive ? 'true' : 'false',
          }
        : EMPTY,
    )
  }, [open, service, reset])

  const onSubmit = async (values: ServiceFormInput) => {
    const payload = {
      name: values.name,
      description: values.description?.trim() ? values.description.trim() : undefined,
      type: values.type,
      price: Number(values.price),
      unit: values.unit,
      estimatedHours: Number(values.estimatedHours),
      isActive: values.isActive === 'true',
    }

    try {
      if (service) {
        await updateService.mutateAsync({ id: service.id, payload })
        toast.show({ variant: 'success', message: 'Layanan berhasil diperbarui.' })
      } else {
        await createService.mutateAsync(payload)
        toast.show({ variant: 'success', message: 'Layanan berhasil ditambahkan.' })
      }
      onClose()
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal menyimpan layanan.'),
      })
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Ubah Layanan' : 'Tambah Layanan'}
      description={
        isEdit ? service?.name : 'Layanan baru akan langsung tampil di katalog publik bila aktif.'
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input label="Nama Layanan" error={errors.name?.message} {...register('name')} />

        <Textarea
          label="Deskripsi (opsional)"
          rows={2}
          error={errors.description?.message}
          {...register('description')}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Tipe"
            options={[
              { value: 'REGULAR', label: SERVICE_TYPE_LABEL.REGULAR },
              { value: 'EXPRESS', label: SERVICE_TYPE_LABEL.EXPRESS },
            ]}
            error={errors.type?.message}
            {...register('type')}
          />

          <Select
            label="Satuan"
            options={[
              { value: 'KG', label: SERVICE_UNIT_LABEL.KG },
              { value: 'ITEM', label: SERVICE_UNIT_LABEL.ITEM },
            ]}
            error={errors.unit?.message}
            {...register('unit')}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Harga Dasar (Rp)"
            inputMode="numeric"
            placeholder="7000"
            error={errors.price?.message}
            {...register('price')}
          />

          <Input
            label="Estimasi (jam)"
            inputMode="numeric"
            placeholder="72"
            error={errors.estimatedHours?.message}
            {...register('estimatedHours')}
          />
        </div>

        <Select
          label="Status"
          options={[
            { value: 'true', label: 'Aktif' },
            { value: 'false', label: 'Nonaktif' },
          ]}
          error={errors.isActive?.message}
          {...register('isActive')}
        />

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isEdit ? 'Simpan Perubahan' : 'Tambah Layanan'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
