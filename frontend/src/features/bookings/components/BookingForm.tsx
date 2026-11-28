import { zodResolver } from '@hookform/resolvers/zod'
import { CreditCard, ReceiptText } from 'lucide-react'
import { type ChangeEvent, useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useToast } from '../../../components/feedback/toast-context'
import { DropdownSelect } from '../../../components/ui/DropdownSelect'
import { cn } from '../../../utils/cn'
import { getApiErrorMessage } from '../../../utils/api-error'
import { formatIDR, formatUnit } from '../../../utils/format'
import { useAuthStore } from '../../auth/hooks/useAuthStore'
import { useProfile } from '../../auth/hooks/useProfile'
import { useServices } from '../../services/hooks/useServices'
import { useCreateBooking } from '../hooks/useBookings'
import {
  bookingSchema,
  FULFILLMENT_LABEL,
  HANDOVER_LABEL,
  type BookingFormInput,
} from '../types/booking.schema'

const controlClass = (hasError: boolean) =>
  cn(
    'w-full rounded-2xl border bg-ed-bg px-4 font-ed-body text-sm text-ed-ink placeholder:text-ed-muted transition-colors focus:bg-white focus:outline-none',
    hasError ? 'border-red-500 focus:border-red-600' : 'border-ed-sky-soft focus:border-ed-sky-deep',
  )

/** FR-20/FR-21: form pembuatan booking selaras FigCraft `Booking (Logged in)` (3221) & `Mobile pesan` (4315). */
export function BookingForm() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialServiceId = searchParams.get('serviceId') ?? ''
  const initialAddress = searchParams.get('address') ?? ''
  const initialNotes = searchParams.get('notes') ?? ''
  const initialQuantity = searchParams.get('estimatedQuantity') ?? ''
  const toast = useToast()
  const authUser = useAuthStore((state) => state.user)
  const { data: services, isLoading: loadingServices } = useServices()
  const { data: profile } = useProfile()
  const createBooking = useCreateBooking()
  const [sameAddress, setSameAddress] = useState(true)

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      serviceId: initialServiceId,
      estimatedQuantity: initialQuantity,
      handoverType: 'PICKUP',
      fulfillmentType: 'DELIVERY',
      pickupAddress: initialAddress,
      deliveryAddress: initialAddress,
      notes: initialNotes,
    },
  })

  const watchedServiceId = useWatch({ control, name: 'serviceId', defaultValue: initialServiceId })
  const watchedQuantity = useWatch({
    control,
    name: 'estimatedQuantity',
    defaultValue: initialQuantity,
  })
  const handoverType = useWatch({ control, name: 'handoverType', defaultValue: 'PICKUP' })
  const fulfillmentType = useWatch({
    control,
    name: 'fulfillmentType',
    defaultValue: 'DELIVERY',
  })
  const watchedPickupAddress = useWatch({
    control,
    name: 'pickupAddress',
    defaultValue: initialAddress,
  })
  const watchedDeliveryAddress = useWatch({
    control,
    name: 'deliveryAddress',
    defaultValue: initialAddress,
  })

  const needsPickup = handoverType === 'PICKUP'
  const needsDelivery = fulfillmentType === 'DELIVERY'

  useEffect(() => {
    if (initialServiceId) {
      setValue('serviceId', initialServiceId)
    }
  }, [initialServiceId, setValue])

  useEffect(() => {
    if (initialAddress) {
      setValue('pickupAddress', initialAddress)
      setValue('deliveryAddress', initialAddress)
    } else if (profile?.defaultAddress) {
      setValue('pickupAddress', profile.defaultAddress)
      setValue('deliveryAddress', profile.defaultAddress)
    }
  }, [initialAddress, profile?.defaultAddress, setValue])

  const selectedService = (services ?? []).find((item) => item.id === watchedServiceId) ?? null
  const qtyNumber = Number(watchedQuantity)
  const validQty = Number.isFinite(qtyNumber) && qtyNumber > 0 ? qtyNumber : 0
  const estimatedPrice =
    selectedService && validQty > 0 ? Number(selectedService.price) * validQty : null
  const unitShort = selectedService?.unit === 'ITEM' ? 'item' : 'kg'
  const summaryAddress = needsPickup
    ? watchedPickupAddress || profile?.defaultAddress || '—'
    : needsDelivery
      ? watchedDeliveryAddress || profile?.defaultAddress || '—'
      : 'Antar/ambil di outlet'

  const onSubmit = async (values: BookingFormInput) => {
    try {
      const booking = await createBooking.mutateAsync({
        serviceId: values.serviceId,
        estimatedQuantity: values.estimatedQuantity || undefined,
        handoverType: values.handoverType,
        fulfillmentType: values.fulfillmentType,
        pickupAddress: needsPickup ? values.pickupAddress || undefined : undefined,
        deliveryAddress: needsDelivery
          ? (sameAddress && needsPickup ? values.pickupAddress : values.deliveryAddress) || undefined
          : undefined,
        notes: values.notes || undefined,
      })

      toast.show({ variant: 'success', message: `Booking ${booking.code} berhasil dibuat.` })
      navigate(`/booking/${booking.id}`, { replace: true })
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal membuat booking.'),
      })
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6"
      noValidate
    >
      {/* Left 7 Cols: Step Cards 1..3 */}
      <div className="animate-ed-fade-up space-y-4 lg:col-span-7 lg:space-y-5">
        {/* Card 1: Detail Layanan */}
        <article className="space-y-4 rounded-3xl border border-ed-sky-soft/75 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ed-sky-deep font-ed-mono text-xs font-bold text-white">
              1
            </span>
            <h2 className="font-ed-heading text-base font-bold text-ed-ink">Detail Layanan</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="booking-service"
                className="mb-1.5 block font-ed-body text-xs font-semibold text-ed-body"
              >
                Layanan
              </label>
              <DropdownSelect
                id="booking-service"
                value={watchedServiceId ?? ''}
                disabled={loadingServices}
                hasError={Boolean(errors.serviceId)}
                placeholder={loadingServices ? 'Memuat layanan…' : 'Pilih layanan'}
                triggerClassName="rounded-2xl"
                onChange={(next) =>
                  setValue('serviceId', next, { shouldValidate: true, shouldDirty: true })
                }
                options={(services ?? []).map((service) => ({
                  value: service.id,
                  label: `${service.name} (${formatIDR(service.price)}/${formatUnit(service.unit).replace('per ', '')})`,
                }))}
              />
              {errors.serviceId?.message && (
                <p className="mt-1 font-ed-body text-xs font-medium text-red-600" role="alert">
                  {errors.serviceId.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="booking-quantity"
                className="mb-1.5 block font-ed-body text-xs font-semibold text-ed-body"
              >
                Perkiraan Berat / Jumlah <span className="font-normal text-ed-muted">(opsional)</span>
              </label>
              <input
                id="booking-quantity"
                inputMode="decimal"
                placeholder="Contoh: 3"
                aria-invalid={errors.estimatedQuantity ? 'true' : undefined}
                className={cn(controlClass(Boolean(errors.estimatedQuantity)), 'h-11')}
                {...register('estimatedQuantity')}
              />
              {errors.estimatedQuantity?.message && (
                <p className="mt-1 font-ed-body text-xs font-medium text-red-600" role="alert">
                  {errors.estimatedQuantity.message}
                </p>
              )}
            </div>
          </div>

          <p className="font-ed-body text-[11px] text-ed-muted">
            Estimasi saja — harga final ditetapkan admin setelah penimbangan.
          </p>
        </article>

        {/* Card 2: Metode & Alamat */}
        <article className="space-y-4 rounded-3xl border border-ed-sky-soft/75 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ed-sky-deep font-ed-mono text-xs font-bold text-white">
              2
            </span>
            <h2 className="font-ed-heading text-base font-bold text-ed-ink">Metode &amp; Alamat</h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <div>
              <label
                htmlFor="booking-handover"
                className="mb-1.5 block font-ed-body text-xs font-semibold text-ed-body"
              >
                Penyerahan
              </label>
              <DropdownSelect
                id="booking-handover"
                value={handoverType}
                hasError={Boolean(errors.handoverType)}
                triggerClassName="rounded-2xl text-xs sm:text-sm"
                onChange={(next) =>
                  setValue('handoverType', next as BookingFormInput['handoverType'], {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
                options={[
                  { value: 'PICKUP', label: HANDOVER_LABEL.PICKUP },
                  { value: 'DROP_OFF', label: HANDOVER_LABEL.DROP_OFF },
                ]}
              />
            </div>

            <div>
              <label
                htmlFor="booking-fulfillment"
                className="mb-1.5 block font-ed-body text-xs font-semibold text-ed-body"
              >
                Penerimaan
              </label>
              <DropdownSelect
                id="booking-fulfillment"
                value={fulfillmentType}
                hasError={Boolean(errors.fulfillmentType)}
                triggerClassName="rounded-2xl text-xs sm:text-sm"
                onChange={(next) =>
                  setValue('fulfillmentType', next as BookingFormInput['fulfillmentType'], {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
                options={[
                  { value: 'DELIVERY', label: FULFILLMENT_LABEL.DELIVERY },
                  { value: 'SELF_PICKUP', label: FULFILLMENT_LABEL.SELF_PICKUP },
                ]}
              />
            </div>
          </div>

          {(needsPickup || needsDelivery) && (
            <div
              className={cn(
                'grid grid-cols-1 gap-4',
                needsPickup && needsDelivery && 'md:grid-cols-2',
              )}
            >
              {needsPickup && (
                <div>
                  <label
                    htmlFor="booking-pickup-address"
                    className="mb-1.5 block font-ed-body text-xs font-semibold text-ed-body"
                  >
                    Alamat Penjemputan
                  </label>
                  <textarea
                    id="booking-pickup-address"
                    rows={2}
                    placeholder="Kosongkan untuk memakai alamat profil Anda"
                    aria-invalid={errors.pickupAddress ? 'true' : undefined}
                    className={cn(controlClass(Boolean(errors.pickupAddress)), 'resize-none py-3')}
                    {...register('pickupAddress', {
                      onChange: (event: ChangeEvent<HTMLTextAreaElement>) => {
                        if (sameAddress) {
                          setValue('deliveryAddress', event.target.value)
                        }
                      },
                    })}
                  />
                  <p className="mt-1 font-ed-body text-[11px] text-ed-muted">
                    Terisi otomatis dari profil Anda.
                  </p>
                  {errors.pickupAddress?.message && (
                    <p className="mt-1 font-ed-body text-xs font-medium text-red-600" role="alert">
                      {errors.pickupAddress.message}
                    </p>
                  )}
                </div>
              )}

              {needsDelivery && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor="booking-delivery-address"
                      className="block font-ed-body text-xs font-semibold text-ed-body"
                    >
                      Alamat Pengantaran
                    </label>
                    {needsPickup && (
                      <label className="inline-flex cursor-pointer items-center gap-1.5 font-ed-body text-xs font-semibold text-ed-sky-deep">
                        <input
                          type="checkbox"
                          checked={sameAddress}
                          onChange={(event) => {
                            const checked = event.target.checked
                            setSameAddress(checked)
                            if (checked && watchedPickupAddress !== undefined) {
                              setValue('deliveryAddress', watchedPickupAddress)
                            }
                          }}
                          className="h-3.5 w-3.5 rounded accent-ed-sky-deep"
                        />
                        <span>Samakan</span>
                      </label>
                    )}
                  </div>
                  <textarea
                    id="booking-delivery-address"
                    rows={2}
                    readOnly={needsPickup && sameAddress}
                    placeholder="Kosongkan untuk memakai alamat profil Anda"
                    aria-invalid={errors.deliveryAddress ? 'true' : undefined}
                    className={cn(
                      controlClass(Boolean(errors.deliveryAddress)),
                      'resize-none py-3',
                      needsPickup && sameAddress && 'opacity-85',
                    )}
                    {...register('deliveryAddress')}
                  />
                  <p className="mt-1 font-ed-body text-[11px] text-ed-muted">
                    Bisa diubah jika alamat antar berbeda.
                  </p>
                  {errors.deliveryAddress?.message && (
                    <p className="mt-1 font-ed-body text-xs font-medium text-red-600" role="alert">
                      {errors.deliveryAddress.message}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </article>

        {/* Card 3: Catatan Tambahan */}
        <article className="space-y-3 rounded-3xl border border-ed-sky-soft/75 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="hidden h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ed-sky-deep font-ed-mono text-xs font-bold text-white lg:flex">
              3
            </span>
            <label
              htmlFor="booking-notes"
              className="block font-ed-heading text-base font-bold text-ed-ink"
            >
              Catatan Tambahan{' '}
              <span className="font-ed-body text-xs font-normal text-ed-muted lg:hidden">
                (opsional)
              </span>
            </label>
          </div>
          <input
            id="booking-notes"
            placeholder="Contoh: gunakan deterjen lembut"
            aria-invalid={errors.notes ? 'true' : undefined}
            className={cn(controlClass(Boolean(errors.notes)), 'h-11')}
            {...register('notes')}
          />
          {errors.notes?.message && (
            <p className="mt-1 font-ed-body text-xs font-medium text-red-600" role="alert">
              {errors.notes.message}
            </p>
          )}
        </article>
      </div>

      {/* Right 5 Cols: Ringkasan Booking (Desktop sticky) & Estimasi Biaya + Kirim (Mobile) */}
      <aside
        style={{ animationDelay: '80ms' }}
        className="animate-ed-fade-up lg:col-span-5 lg:sticky lg:top-24"
      >
        <article className="space-y-4 rounded-3xl border border-ed-sky-soft/75 bg-white p-5 sm:p-6">
          {/* Header Ringkasan (Desktop) */}
          <div className="hidden items-start justify-between gap-3 border-b border-ed-sky-soft/45 pb-4 lg:flex">
            <div>
              <h2 className="font-ed-heading text-base font-bold text-ed-ink">
                Ringkasan Booking
              </h2>
              <p className="mt-0.5 font-ed-body text-xs text-ed-body">
                Periksa detail sebelum mengirim pesanan
              </p>
            </div>
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ed-ice text-ed-sky-deep"
              aria-hidden="true"
            >
              <ReceiptText className="h-4 w-4" />
            </span>
          </div>

          {/* Detail Rows (Desktop) */}
          <dl className="hidden space-y-2.5 border-b border-ed-sky-soft/45 pb-4 font-ed-body text-xs lg:block sm:text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ed-muted">Pemesan</dt>
              <dd className="truncate font-semibold text-ed-ink">
                {profile?.name ?? authUser?.name ?? 'Pelanggan'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ed-muted">Layanan</dt>
              <dd className="font-semibold text-ed-ink">
                {selectedService?.name ?? 'Belum dipilih'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ed-muted">Perkiraan jumlah</dt>
              <dd className="font-ed-mono font-semibold text-ed-ink">
                {validQty > 0 ? `${validQty} ${unitShort}` : '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ed-muted">Penyerahan</dt>
              <dd className="font-semibold text-ed-ink">{HANDOVER_LABEL[handoverType]}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ed-muted">Penerimaan</dt>
              <dd className="font-semibold text-ed-ink">{FULFILLMENT_LABEL[fulfillmentType]}</dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="shrink-0 text-ed-muted">Alamat</dt>
              <dd className="line-clamp-2 text-right font-semibold text-ed-ink">
                {summaryAddress}
              </dd>
            </div>
          </dl>

          {/* Estimasi Total Row (Desktop & Mobile) */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-ed-body text-xs font-medium text-ed-muted">Estimasi Biaya</p>
              <p className="mt-0.5 font-ed-heading text-sm font-bold text-ed-ink lg:hidden">
                {selectedService
                  ? `${selectedService.name}${validQty > 0 ? ` · ${validQty} ${unitShort}` : ''}`
                  : 'Pilih layanan di atas'}
              </p>
              <p className="hidden font-ed-body text-[11px] text-ed-muted lg:block">
                Harga final setelah ditimbang
              </p>
            </div>
            <p className="font-ed-mono text-xl font-bold text-ed-sky-deep sm:text-2xl">
              {estimatedPrice !== null ? formatIDR(estimatedPrice) : '—'}
            </p>
          </div>

          <div className="hidden items-start gap-2.5 rounded-2xl border border-ed-sky-soft/60 bg-ed-bg p-3.5 text-xs leading-relaxed text-ed-body lg:flex">
            <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-ed-sky-deep" aria-hidden="true" />
            <span>
              Pembayaran via Midtrans (QRIS, e-wallet, VA) atau tunai tersedia setelah admin
              menetapkan berat cucian.
            </span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-ed-coral px-5 font-ed-body text-sm font-semibold text-ed-coral-ink transition-[background-color,transform] duration-150 hover:bg-ed-coral-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Mengirim Booking…' : 'Kirim Booking'}
          </button>
        </article>
      </aside>
    </form>
  )
}
