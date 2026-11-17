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

/** FR-15: pengaturan lengkap untuk admin (publik + batas pengingat & bayar). */
export interface AdminSettings extends PublicSettings {
  paymentReminderDays: number
  paymentExpiryHours: number
  maxPendingBookings: number
}

/** FR-15: input ubah pengaturan (semua opsional). */
export interface UpdateSettingsInput {
  businessName?: string
  businessAddress?: string
  businessPhone?: string
  whatsappNumber?: string
  openingHours?: Record<DayKey, OpeningHour>
  pickupEnabled?: boolean
  pickupArea?: string
  deliveryEnabled?: boolean
  deliveryArea?: string
  mapLink?: string
  paymentReminderDays?: number
  paymentExpiryHours?: number
  maxPendingBookings?: number
}
