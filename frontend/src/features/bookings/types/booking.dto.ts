export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'CANCELLED'
export type HandoverType = 'DROP_OFF' | 'PICKUP'
export type FulfillmentType = 'DELIVERY' | 'SELF_PICKUP'

export interface BookingServiceSummary {
  id: string
  name: string
  type: string
  unit: string
  price: string
}

export interface BookingUserSummary {
  id: string
  name: string
  phone: string
}

/** Cerminan `BookingResponseDto` (backend/src/bookings/dto/booking-response.dto.ts). */
export interface Booking {
  id: string
  code: string
  userId: string
  serviceId: string
  estimatedQuantity: string | null
  handoverType: HandoverType
  fulfillmentType: FulfillmentType
  pickupAddress: string | null
  deliveryAddress: string | null
  notes: string | null
  status: BookingStatus
  rejectionReason: string | null
  pickupCourierId?: string | null
  pickupCourierName?: string | null
  pickupCourierPhone?: string | null
  createdAt: string
  updatedAt: string
  service?: BookingServiceSummary | null
  user?: BookingUserSummary | null
  pickupCourier?: {
    id: string
    name: string
    phone: string
    vehiclePlate: string | null
  } | null
}

/** Cerminan `CreateBookingDto`. */
export interface CreateBookingInput {
  serviceId: string
  estimatedQuantity?: string
  handoverType: HandoverType
  fulfillmentType: FulfillmentType
  pickupAddress?: string
  deliveryAddress?: string
  notes?: string
}

/** Cerminan `QueryBookingsDto`. */
export interface QueryBookingsParams {
  status?: BookingStatus
  dateFrom?: string
  dateTo?: string
  page?: number
  limit?: number
}

/** Cerminan `UpdateBookingStatusDto`. */
export interface UpdateBookingStatusInput {
  status: 'CONFIRMED' | 'REJECTED'
  rejectionReason?: string
  pickupCourierId?: string
  pickupCourierName?: string
  pickupCourierPhone?: string
}
