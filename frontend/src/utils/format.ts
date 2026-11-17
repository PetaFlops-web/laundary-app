/** Utilitas format tampilan (IDR, durasi, tautan WhatsApp). */

/** Format angka/desimal menjadi Rupiah tanpa desimal. Nilai tak valid → "Rp 0". */
export function formatIDR(value: number | string): string {
  const amount = typeof value === 'string' ? Number(value) : value

  if (!Number.isFinite(amount)) {
    return 'Rp 0'
  }

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/** Label satuan layanan untuk ditampilkan. */
export function formatUnit(unit: 'KG' | 'ITEM'): string {
  return unit === 'KG' ? 'per kg' : 'per item'
}

/** Ubah estimasi jam menjadi label manusiawi (hari bila ≥ 24 jam). */
export function formatDuration(hours: number): string {
  if (hours >= 24) {
    return `±${Math.round(hours / 24)} hari`
  }

  return `±${hours} jam`
}

/** Bangun tautan wa.me dari nomor apa pun. */
export function waLink(phone: string, text?: string): string {
  const digits = phone.replace(/\D/g, '')
  const base = `https://wa.me/${digits}`

  return text ? `${base}?text=${encodeURIComponent(text)}` : base
}

/** Format tanggal-waktu ISO ke label Indonesia. Nilai tak valid → "—". */
export function formatDateTime(iso: string): string {
  const date = new Date(iso)

  if (Number.isNaN(date.getTime())) {
    return '—'
  }

  return date.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
}
