import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { cn } from '../../utils/cn'
import {
  ToastContext,
  type ToastContextValue,
  type ToastInput,
  type ToastVariant,
} from './toast-context'

interface ToastItem {
  id: number
  variant: ToastVariant
  message: string
}

const ICONS = {
  success: CheckCircle2,
  danger: AlertCircle,
  warning: AlertCircle,
  info: Info,
} satisfies Record<ToastVariant, typeof Info>

const STYLES: Record<ToastVariant, string> = {
  success: 'border-green-200 bg-green-50 text-green-800',
  danger: 'border-red-200 bg-red-50 text-red-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  info: 'border-blue-200 bg-blue-50 text-blue-800',
}

const DEFAULT_DURATION = 4000

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const remove = useCallback((id: number) => {
    setToasts((list) => list.filter((item) => item.id !== id))
  }, [])

  const show = useCallback<ToastContextValue['show']>(
    ({ variant = 'info', message, duration = DEFAULT_DURATION }: ToastInput) => {
      const id = Date.now() + Math.random()
      setToasts((list) => [...list, { id, variant, message }])
      window.setTimeout(() => remove(id), duration)
    },
    [remove],
  )

  const value = useMemo(() => ({ show }), [show])

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
        role="region"
        aria-label="Notifikasi"
      >
        {toasts.map((toast) => {
          const Icon = ICONS[toast.variant]

          return (
            <div
              key={toast.id}
              role="status"
              className={cn(
                'pointer-events-auto flex items-start gap-3 rounded-xl border p-3 text-sm shadow-lg',
                STYLES[toast.variant],
              )}
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="flex-1 leading-relaxed">{toast.message}</span>
              <button
                type="button"
                onClick={() => remove(toast.id)}
                aria-label="Tutup notifikasi"
                className="cursor-pointer rounded p-0.5 transition-opacity hover:opacity-70"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
