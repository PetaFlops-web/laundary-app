import { zodResolver } from '@hookform/resolvers/zod'
import { Phone, Truck, User } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useToast } from '../../../components/feedback/toast-context'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Modal } from '../../../components/ui/Modal'
import { getApiErrorMessage } from '../../../utils/api-error'
import { useCreateCourier, useUpdateCourier } from '../hooks/useCouriers'
import { courierSchema, type CourierFormInput } from '../types/courier.schema'
import type { Courier } from '../types/courier.dto'

interface CourierModalProps {
  open: boolean
  courier: Courier | null
  onClose: () => void
  onSuccess?: (courier: Courier) => void
}

const EMPTY: CourierFormInput = {
  name: '',
  phone: '',
  vehiclePlate: '',
}

export function CourierModal({
  open,
  courier,
  onClose,
  onSuccess,
}: CourierModalProps) {
  const toast = useToast()
  const createCourier = useCreateCourier()
  const updateCourier = useUpdateCourier()
  const isEdit = Boolean(courier)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CourierFormInput>({
    resolver: zodResolver(courierSchema),
    defaultValues: EMPTY,
  })

  useEffect(() => {
    if (!open) return

    if (courier) {
      reset({
        name: courier.name,
        phone: courier.phone,
        vehiclePlate: courier.vehiclePlate ?? '',
      })
    } else {
      reset(EMPTY)
    }
  }, [open, courier, reset])

  const onSubmit = async (values: CourierFormInput) => {
    try {
      if (isEdit && courier) {
        const updated = await updateCourier.mutateAsync({
          id: courier.id,
          payload: {
            name: values.name,
            phone: values.phone,
            vehiclePlate: values.vehiclePlate || undefined,
          },
        })
        toast.show({
          variant: 'success',
          message: `Data kurir ${updated.name} berhasil diperbarui.`,
        })
        onSuccess?.(updated)
      } else {
        const created = await createCourier.mutateAsync({
          name: values.name,
          phone: values.phone,
          vehiclePlate: values.vehiclePlate || undefined,
        })
        toast.show({
          variant: 'success',
          message: `Kurir ${created.name} berhasil ditambahkan.`,
        })
        onSuccess?.(created)
      }
      onClose()
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal menyimpan data kurir.'),
      })
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Ubah Data Kurir' : 'Tambah Kurir Baru'}
      description="Data kurir ini dapat digunakan berulang untuk penjemputan maupun pengantaran cucian."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Nama Kurir"
          placeholder="Contoh: Budi Santoso"
          leftIcon={<User className="h-4 w-4" />}
          error={errors.name?.message}
          {...register('name')}
        />

        <Input
          label="Nomor WhatsApp / Telepon"
          placeholder="Contoh: 081234567890"
          leftIcon={<Phone className="h-4 w-4" />}
          error={errors.phone?.message}
          helperText="Nomor ini akan digunakan untuk mengirim pesan tugas via WhatsApp."
          {...register('phone')}
        />

        <Input
          label="Plat Nomor Kendaraan (Opsional)"
          placeholder="Contoh: BE 1234 AB"
          leftIcon={<Truck className="h-4 w-4" />}
          error={errors.vehiclePlate?.message}
          {...register('vehiclePlate')}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {isEdit ? 'Simpan Perubahan' : 'Tambah Kurir'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
