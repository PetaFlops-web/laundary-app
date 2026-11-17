export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export interface OpeningHour {
  open: string
  close: string
  isOpen: boolean
}

export interface PublicSettings {
  businessName: string
  businessAddress: string
  businessPhone: string
  whatsappNumber: string
  openingHours: Record<DayKey, OpeningHour>
  pickupEnabled: boolean
  pickupArea: string | null
  deliveryEnabled: boolean
  deliveryArea: string | null
  mapLink: string | null
}
