/**
 * Sinkronisasi filter daftar dengan query string.
 *
 * Tujuan: tautan dari dasbor admin (mis. `?status=AWAITING_PAYMENT`) benar-benar
 * menyaring daftar, dan konteks filter bertahan saat halaman di-refresh/dibagikan.
 * Nilai yang sama dengan default tidak ditulis ke URL supaya tautan tetap bersih.
 */

/**
 * Baca filter dari query string. Kunci yang dibaca = kunci yang BENAR-BENAR ADA pada
 * `defaults`, jadi daftarkan SEMUA kunci filter di sana walau nilainya `undefined`
 * (mis. `{ status: undefined, page: 1, limit: 20 }`) — kunci yang tidak didaftarkan
 * tidak akan pernah terbaca, dan parameter asing sengaja diabaikan agar tidak ikut
 * terkirim ke API dan ditolak ValidationPipe backend.
 */
export function readUrlFilters<T extends object>(params: URLSearchParams, defaults: T): T {
  const fallbacks = defaults as Record<string, unknown>
  const next: Record<string, unknown> = { ...fallbacks }

  for (const key of Object.keys(defaults)) {
    const raw = params.get(key)

    if (raw === null || raw === '') {
      continue
    }

    if (typeof fallbacks[key] === 'number') {
      const parsed = Number(raw)

      if (Number.isFinite(parsed)) {
        next[key] = parsed
      }

      continue
    }

    next[key] = raw
  }

  return next as T
}

/** Ubah filter menjadi query string (tanpa nilai default/kosong). */
export function writeUrlFilters<T extends object>(filters: T, defaults: T): URLSearchParams {
  const params = new URLSearchParams()
  const fallbacks = defaults as Record<string, unknown>

  for (const [key, value] of Object.entries(filters as Record<string, unknown>)) {
    if (value === undefined || value === null || value === '') {
      continue
    }

    if (value === fallbacks[key]) {
      continue
    }

    params.set(key, String(value))
  }

  return params
}
