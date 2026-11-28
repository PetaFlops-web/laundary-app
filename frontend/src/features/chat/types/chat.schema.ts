import { z } from 'zod'

/** FR-61/FR-64: isi pesan 1–1000 karakter (sama dengan `SendMessageDto` backend). */
export const messageSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, 'Pesan tidak boleh kosong')
    .max(1000, 'Pesan maksimal 1000 karakter'),
})

export type MessageFormInput = z.infer<typeof messageSchema>

/** Siapa pengirim pesan, untuk penempatan bubble. */
export function isOwnMessage(senderRole: string, role?: string): boolean {
  return senderRole === role
}

/** Ambil 1–2 huruf inisial nama pelanggan untuk avatar bulat. */
export function getInitials(name?: string | null): string {
  if (!name?.trim()) {
    return 'PL'
  }
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase()
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}
