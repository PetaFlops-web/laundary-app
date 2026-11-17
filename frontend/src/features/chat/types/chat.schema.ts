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
