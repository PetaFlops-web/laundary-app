import type React from 'react'
import { cn } from '../../utils/cn'

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helperText?: string
  ref?: React.Ref<HTMLTextAreaElement>
}

export function Textarea({
  className,
  label,
  error,
  helperText,
  id,
  ref,
  disabled,
  rows = 3,
  ...props
}: TextareaProps) {
  const textareaId =
    id || (label ? label.toLowerCase().replace(/[^a-z0-9]/g, '-') : undefined)
  const errorId = textareaId ? `${textareaId}-error` : undefined
  const helperId = textareaId ? `${textareaId}-helper` : undefined

  return (
    <div className="w-full space-y-1.5 text-left">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-semibold text-[#001E3E]"
        >
          {label}
        </label>
      )}

      <textarea
        id={textareaId}
        ref={ref}
        rows={rows}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={cn(
          'flex w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#001E3E] placeholder:text-slate-400 transition-all',
          'focus-visible:outline-none focus-visible:border-[#2563EB] focus-visible:ring-2 focus-visible:ring-[#2563EB]/20',
          'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
          error &&
            'border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20',
          className,
        )}
        {...props}
      />

      {error ? (
        <p id={errorId} className="text-xs font-medium text-red-600 mt-1">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-xs text-slate-500 mt-1">
          {helperText}
        </p>
      ) : null}
    </div>
  )
}
