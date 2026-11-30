export interface OpeningHoursEntry {
  open: string;
  close: string;
  isOpen: boolean;
}

export interface LaundrySettings {
  businessName: string;
  businessAddress: string;
  businessPhone: string;
  whatsappNumber: string;
  openingHours: Record<string, OpeningHoursEntry>;
  pickupEnabled: boolean;
  pickupArea: string | null;
  deliveryEnabled: boolean;
  deliveryArea: string | null;
  mapLink: string | null;
  paymentReminderDays: number;
  paymentExpiryHours: number;
  maxPendingBookings: number;
  selfPickupReminderDays: number;
}

export const SETTINGS_KEY = 'laundry_settings';

export const DEFAULT_SETTINGS: LaundrySettings = {
  businessName: 'Achilla Laundry',
  businessAddress: 'Belum diatur',
  businessPhone: '6288808338115',
  whatsappNumber: '6288808338115',
  openingHours: {
    mon: { open: '08:00', close: '20:00', isOpen: true },
    tue: { open: '08:00', close: '20:00', isOpen: true },
    wed: { open: '08:00', close: '20:00', isOpen: true },
    thu: { open: '08:00', close: '20:00', isOpen: true },
    fri: { open: '08:00', close: '20:00', isOpen: true },
    sat: { open: '08:00', close: '16:00', isOpen: true },
    sun: { open: '08:00', close: '16:00', isOpen: false },
  },
  pickupEnabled: true,
  pickupArea: null,
  deliveryEnabled: true,
  deliveryArea: null,
  mapLink: null,
  paymentReminderDays: 2,
  paymentExpiryHours: 24,
  maxPendingBookings: 3,
  selfPickupReminderDays: 3,
};
