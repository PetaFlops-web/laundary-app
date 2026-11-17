import type { Paginated, PaginationMeta } from '../../../types/api'

export type { Paginated, PaginationMeta }

export type UserRole = 'CUSTOMER' | 'ADMIN'

/** `UserResponseDto` dari `/admin/users` (FR-08). */
export interface ManagedUser {
  id: string
  name: string
  email: string
  phone: string
  role: UserRole
  isActive: boolean
  defaultAddress: string
  lastLoginAt: string | null
  createdAt: string
  updatedAt: string
}

export interface QueryUsersParams {
  search?: string
  role?: UserRole
  isActive?: boolean
  page?: number
  limit?: number
}
