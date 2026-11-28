export interface Courier {
  id: string
  name: string
  phone: string
  vehiclePlate: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
  _count?: {
    bookings: number
    deliveries: number
  }
}

export interface CreateCourierInput {
  name: string
  phone: string
  vehiclePlate?: string
}

export interface UpdateCourierInput {
  name?: string
  phone?: string
  vehiclePlate?: string
}

export interface QueryCouriersParams {
  search?: string
  isActive?: boolean
  page?: number
  limit?: number
}
