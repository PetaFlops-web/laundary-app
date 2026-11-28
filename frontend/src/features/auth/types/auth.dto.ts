export type UserRole = 'CUSTOMER' | 'ADMIN'

export interface User {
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

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  user: User
}

export interface ForgotPasswordResponse {
  message: string
}

export interface ApiErrorResponse {
  statusCode: number
  message: string | string[]
  error?: string
}
