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
  businessAddress: 'Jl. Pramuka No. 60, Depan Universitas Malahayati, Bandar Lampung',
  businessPhone: '6282375123393',
  whatsappNumber: '6282375123393',
  openingHours: {
    mon: { open: '07:30', close: '21:00', isOpen: true },
    tue: { open: '07:30', close: '21:00', isOpen: true },
    wed: { open: '07:30', close: '21:00', isOpen: true },
    thu: { open: '07:30', close: '21:00', isOpen: true },
    fri: { open: '07:30', close: '21:00', isOpen: true },
    sat: { open: '07:30', close: '21:00', isOpen: true },
    sun: { open: '07:30', close: '21:00', isOpen: false },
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
