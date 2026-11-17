import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import type React from 'react'
import { cn } from '../../utils/cn'

export interface AlertProps {
  variant?: 'danger' | 'success' | 'warning' | 'info'
  title?: string
  children: React.ReactNode
  onClose?: () => void
  className?: string
}

export function Alert({
  variant = 'danger',
  title,
  children,
  onClose,
  className,
}: AlertProps) {
  const variants = {
    danger: {
      container: 'bg-red-50 border-red-200 text-red-800',
      icon: <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />,
    },
    success: {
      container: 'bg-green-50 border-green-200 text-green-800',
      icon: <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />,
    },
    warning: {
      container: 'bg-amber-50 border-amber-200 text-amber-800',
      icon: <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />,
    },
    info: {
      container: 'bg-blue-50 border-blue-200 text-blue-800',
      icon: <Info className="h-5 w-5 text-blue-600 shrink-0" />,
    },
  }

  const current = variants[variant]

  return (
    <div
      role="alert"
      className={cn(
        'relative flex gap-3 rounded-lg border p-4 text-sm',
        current.container,
        className,
      )}
    >
      {current.icon}
      <div className="flex-1">
        {title && <h5 className="font-semibold mb-0.5">{title}</h5>}
        <div className="leading-relaxed">{children}</div>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 p-1 -mr-1 -mt-1 rounded-md transition-colors"
          aria-label="Tutup"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
