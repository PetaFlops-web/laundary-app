import { isAxiosError } from 'axios'

/** Ambil pesan error ramah pengguna dari respons API (format error seragam SRS §4.1). */
export function getApiErrorMessage(
  error: unknown,
  fallback = 'Terjadi kesalahan. Silakan coba lagi.',
): string {
  if (isAxiosError(error)) {
    // Tidak ada respons = jaringan/server tidak terjangkau (bukan error validasi).
    if (!error.response) {
      return 'Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.'
    }

    const data = error.response.data as { message?: string | string[] } | undefined

    if (data?.message) {
      return Array.isArray(data.message) ? data.message.join(', ') : data.message
    }

    if (error.response.status === 401) {
      return 'Sesi tidak valid. Silakan masuk kembali.'
    }

    if (error.response.status >= 500) {
      return 'Server sedang bermasalah. Silakan coba beberapa saat lagi.'
    }
  }

  return fallback
}
