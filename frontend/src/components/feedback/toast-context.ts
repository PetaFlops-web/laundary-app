import { createContext, useContext } from 'react'

export type ToastVariant = 'success' | 'danger' | 'warning' | 'info'

export interface ToastInput {
  variant?: ToastVariant
  message: string
  duration?: number
}

export interface ToastContextValue {
  show: (input: ToastInput) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)

/** Tampilkan notifikasi (butuh `<ToastProvider>` di atas aplikasi). */
export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)

  if (!context) {
    throw new Error('useToast harus dipakai di dalam <ToastProvider>')
  }

  return context
}
