import { api } from '../../../services/api'
import type { AdminSettings, PublicSettings, UpdateSettingsInput } from '../types/settings.dto'

export const settingsService = {
  /** GET /settings/public — profil usaha, kontak, jam buka, area (FR-14). */
  async getPublic(): Promise<PublicSettings> {
    const response = await api.get<PublicSettings>('/settings/public')

    return response.data
  },

  /** GET /admin/settings — seluruh pengaturan (FR-15). */
  async getAdmin(): Promise<AdminSettings> {
    const response = await api.get<AdminSettings>('/admin/settings')

    return response.data
  },

  /** PATCH /admin/settings — ubah pengaturan (FR-15). */
  async updateAdmin(payload: UpdateSettingsInput): Promise<AdminSettings> {
    const response = await api.patch<AdminSettings>('/admin/settings', payload)

    return response.data
  },
}
