import { api } from '../../../services/api'
import type { AuthResponse, User } from '../types/auth.dto'
import type { LoginInput, RegisterInput } from '../types/auth.schema'
import type { ProfileInput } from '../types/profile.schema'

export const authService = {
  async login(payload: LoginInput): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', payload)
    return response.data
  },

  async register(payload: RegisterInput): Promise<User> {
    const registerData = {
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      address: payload.address,
      password: payload.password,
    }
    const response = await api.post<User>('/auth/register', registerData)
    return response.data
  },

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/refresh', { refreshToken })
    return response.data
  },

  async logout(refreshToken: string): Promise<void> {
    await api.post('/auth/logout', { refreshToken })
  },

  async getMe(): Promise<User> {
    const response = await api.get<User>('/users/me')
    return response.data
  },

  /** FR-07: ubah profil sendiri (nama, telepon, alamat). */
  async updateProfile(payload: ProfileInput): Promise<User> {
    const response = await api.patch<User>('/users/me', payload)
    return response.data
  },

  /** FR-05: ganti kata sandi. Sukses = 204; semua refresh token dicabut. */
  async changePassword(payload: {
    currentPassword: string
    newPassword: string
  }): Promise<void> {
    await api.post('/auth/change-password', payload)
  },
}
