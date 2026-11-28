import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../../../components/feedback/toast-context'
import { DropdownSelect } from '../../../components/ui/DropdownSelect'
import { getApiErrorMessage } from '../../../utils/api-error'
import { formatIDR, formatUnit } from '../../../utils/format'
import { useAuthStore } from '../../auth/hooks/useAuthStore'
import { useProfile } from '../../auth/hooks/useProfile'
import { useServices } from '../../services/hooks/useServices'
import { useCreateBooking } from '../hooks/useBookings'

/** Form penjemputan cepat di section Booking Cepat Beranda (FigCraft Node 2438). */
export function QuickPickupForm() {
  const navigate = useNavigate()
  const toast = useToast()
  const { isAuthenticated, user } = useAuthStore()
  const { data: profile } = useProfile()
  const { data: services, isLoading: loadingServices } = useServices()
  const createBooking = useCreateBooking()

  const defaultName = profile?.name || user?.name || ''
  const defaultPhone = profile?.phone || user?.phone || ''
  const defaultAddress = profile?.defaultAddress || user?.defaultAddress || ''
  const defaultServiceId = services?.[0]?.id || ''

  const [typedName, setTypedName] = useState<string | null>(null)
  const [typedPhone, setTypedPhone] = useState<string | null>(null)
  const [typedAddress, setTypedAddress] = useState<string | null>(null)
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null)
  const [notes, setNotes] = useState('')
  const [addressError, setAddressError] = useState<string | null>(null)

  const fullName = typedName !== null ? typedName : defaultName
  const phone = typedPhone !== null ? typedPhone : defaultPhone
  const pickupAddress = typedAddress !== null ? typedAddress : defaultAddress
  const serviceId = selectedServiceId !== null ? selectedServiceId : defaultServiceId

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setAddressError(null)

    const trimmedAddress = pickupAddress.trim()
    const trimmedNotes = notes.trim()

    if (!serviceId) {
      toast.show({ variant: 'danger', message: 'Pilih jenis layanan terlebih dahulu.' })
      return
    }

    if (trimmedAddress && (trimmedAddress.length < 10 || trimmedAddress.length > 300)) {
      setAddressError('Alamat penjemputan harus 10–300 karakter.')
      return
    }

    // Jika belum login, arahkan ke /booking dengan parameter prefill (guard otomatis redirect /login)
    if (!isAuthenticated) {
      const params = new URLSearchParams()
      params.set('serviceId', serviceId)
      if (trimmedAddress) params.set('address', trimmedAddress)
      if (trimmedNotes) params.set('notes', trimmedNotes)
      navigate(`/booking?${params.toString()}`)
      return
    }

    if (!trimmedAddress && !defaultAddress) {
      setAddressError('Masukkan alamat penjemputan minimal 10 karakter.')
      return
    }

    try {
      const booking = await createBooking.mutateAsync({
        serviceId,
        handoverType: 'PICKUP',
        fulfillmentType: 'DELIVERY',
        pickupAddress: trimmedAddress || undefined,
        deliveryAddress: trimmedAddress || undefined,
        notes: trimmedNotes || undefined,
      })

      toast.show({
        variant: 'success',
        message: `Booking ${booking.code} berhasil dibuat.`,
      })
      navigate(`/booking/${booking.id}`)
    } catch (error) {
      toast.show({
        variant: 'danger',
        message: getApiErrorMessage(error, 'Gagal mengirim permintaan penjemputan.'),
      })
    }
  }

  return (
    <div className="rounded-3xl border border-ed-sky-soft/50 bg-ed-bg p-6">
      <h3 className="font-ed-heading text-[18px] font-bold leading-6 text-ed-ink">
        Form Penjemputan
      </h3>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="quick-pickup-name"
              className="block font-ed-body text-xs font-semibold text-ed-ink"
            >
              Nama Lengkap
            </label>
            <input
              id="quick-pickup-name"
              type="text"
              value={fullName}
              onChange={(e) => setTypedName(e.target.value)}
              placeholder="Masukkan nama Anda"
              className="mt-1.5 h-10 w-full rounded-xl border border-ed-sky-soft bg-white px-3 font-ed-body text-sm text-ed-ink placeholder:text-ed-muted focus:border-ed-sky-deep focus:outline-none focus:ring-2 focus:ring-ed-sky-soft/40"
            />
          </div>

          <div>
            <label
              htmlFor="quick-pickup-phone"
              className="block font-ed-body text-xs font-semibold text-ed-ink"
            >
              Nomor WhatsApp
            </label>
            <input
              id="quick-pickup-phone"
              type="tel"
              value={phone}
              onChange={(e) => setTypedPhone(e.target.value)}
              placeholder="08xxxxxxxxxx"
              className="mt-1.5 h-10 w-full rounded-xl border border-ed-sky-soft bg-white px-3 font-ed-body text-sm text-ed-ink placeholder:text-ed-muted focus:border-ed-sky-deep focus:outline-none focus:ring-2 focus:ring-ed-sky-soft/40"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="quick-pickup-address"
              className="block font-ed-body text-xs font-semibold text-ed-ink"
            >
              Alamat Penjemputan
            </label>
            <input
              id="quick-pickup-address"
              type="text"
              value={pickupAddress}
              onChange={(e) => {
                setTypedAddress(e.target.value)
                if (addressError) setAddressError(null)
              }}
              placeholder="Contoh: Jl. Pramuka No. 12, Rajabasa"
              className="mt-1.5 h-10 w-full rounded-xl border border-ed-sky-soft bg-white px-3 font-ed-body text-sm text-ed-ink placeholder:text-ed-muted focus:border-ed-sky-deep focus:outline-none focus:ring-2 focus:ring-ed-sky-soft/40"
            />
            {addressError && (
              <p className="mt-1 font-ed-body text-xs text-red-600">{addressError}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="quick-pickup-service"
              className="block font-ed-body text-xs font-semibold text-ed-ink"
            >
              Jenis Layanan
            </label>
            <div className="mt-1.5">
              <DropdownSelect
                id="quick-pickup-service"
                value={serviceId}
                onChange={setSelectedServiceId}
                disabled={loadingServices}
                placeholder={loadingServices ? 'Memuat layanan…' : 'Layanan belum tersedia'}
                triggerClassName="h-10 bg-white"
                options={(services ?? []).map((service) => ({
                  value: service.id,
                  label: `${service.name} (${formatIDR(service.price)}/${formatUnit(service.unit).replace('per ', '')})`,
                }))}
              />
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="quick-pickup-notes"
            className="block font-ed-body text-xs font-semibold text-ed-ink"
          >
            Catatan Tambahan
          </label>
          <textarea
            id="quick-pickup-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={500}
            placeholder="Contoh: gunakan deterjen lembut"
            className="mt-1.5 w-full rounded-xl border border-ed-sky-soft bg-white px-3 py-2 font-ed-body text-sm text-ed-ink placeholder:text-ed-muted focus:border-ed-sky-deep focus:outline-none focus:ring-2 focus:ring-ed-sky-soft/40"
          />
        </div>

        <div className="flex items-center justify-end pt-1">
          <button
            type="submit"
            disabled={createBooking.isPending || loadingServices}
            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full bg-ed-coral px-6 font-ed-body text-[14px] font-semibold text-ed-coral-ink transition-colors hover:bg-ed-coral-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-coral disabled:cursor-not-allowed disabled:opacity-60"
          >
            {createBooking.isPending ? 'Mengirim…' : 'Pesan Jemput'}
          </button>
        </div>
      </form>
    </div>
  )
}
