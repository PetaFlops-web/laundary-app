import { api } from '../../../services/api'
import type { PublicSettings } from '../types/settings.dto'

export const settingsService = {
  /** GET /settings/public — profil usaha, kontak, jam buka, area (FR-14). */
  async getPublic(): Promise<PublicSettings> {
    const response = await api.get<PublicSettings>('/settings/public')

    return response.data
  },
}
