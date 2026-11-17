import { WifiOff } from 'lucide-react'
import { useSyncExternalStore } from 'react'

const subscribe = (onStoreChange: () => void): (() => void) => {
  window.addEventListener('online', onStoreChange)
  window.addEventListener('offline', onStoreChange)

  return () => {
    window.removeEventListener('online', onStoreChange)
    window.removeEventListener('offline', onStoreChange)
  }
}

const getSnapshot = (): boolean => navigator.onLine
const getServerSnapshot = (): boolean => true

/** Banner peringatan saat perangkat kehilangan koneksi (penanganan offline). */
export function NetworkStatusBanner() {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  if (isOnline) {
    return null
  }

  return (
    <div
      role="alert"
      className="fixed inset-x-0 top-0 z-[60] flex items-center justify-center gap-2 bg-amber-50 px-4 py-2 text-center text-sm font-semibold text-amber-800 shadow-sm"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      Tidak ada koneksi internet. Perubahan belum dapat disimpan.
    </div>
  )
}
