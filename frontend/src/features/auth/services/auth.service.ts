import { api } from '../../../services/api'
import type { AuthResponse, ForgotPasswordResponse, User } from '../types/auth.dto'
import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
} from '../types/auth.schema'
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

  async updateProfile(payload: ProfileInput): Promise<User> {
    const response = await api.patch<User>('/users/me', payload)
    return response.data
  },

  async changePassword(payload: {
    currentPassword: string
    newPassword: string
  }): Promise<void> {
    await api.post('/auth/change-password', payload)
  },

  async forgotPassword(
    payload: ForgotPasswordInput,
  ): Promise<ForgotPasswordResponse> {
    const response = await api.post<ForgotPasswordResponse>(
      '/auth/forgot-password',
      payload,
    )
    return response.data
  },

  async resetPassword(payload: {
    token: string
    newPassword: string
  }): Promise<void> {
    await api.post('/auth/reset-password', payload)
  },
}
