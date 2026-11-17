export type ServiceType = 'REGULAR' | 'EXPRESS'
export type ServiceUnit = 'KG' | 'ITEM'

export interface Service {
  id: string
  name: string
  description: string | null
  type: ServiceType
  /** Harga desimal sebagai string (sesuai API). Gunakan formatIDR untuk menampilkan. */
  price: string
  unit: ServiceUnit
  estimatedHours: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type { Paginated, PaginationMeta } from '../../../types/api'

/** FR-11: input pembuatan layanan (admin). `price` dikirim sebagai number. */
export interface CreateServiceInput {
  name: string
  description?: string
  type: ServiceType
  price: number
  unit: ServiceUnit
  estimatedHours: number
  isActive?: boolean
}

/** FR-11: input perubahan layanan (semua opsional). */
export type UpdateServiceInput = Partial<CreateServiceInput>
