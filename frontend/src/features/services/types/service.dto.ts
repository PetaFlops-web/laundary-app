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
