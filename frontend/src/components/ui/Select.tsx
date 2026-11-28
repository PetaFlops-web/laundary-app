import { ChevronDown } from 'lucide-react'
import type React from 'react'
import { cn } from '../../utils/cn'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  helperText?: string
  options: SelectOption[]
  placeholder?: string
  ref?: React.Ref<HTMLSelectElement>
}

export function Select({
  className,
  label,
  error,
  helperText,
  options,
  placeholder,
  id,
  ref,
  ...props
}: SelectProps) {
  const selectId = id || (label ? label.toLowerCase().replace(/[^a-z0-9]/g, '-') : undefined)
  const errorId = selectId ? `${selectId}-error` : undefined
  const helperId = selectId ? `${selectId}-helper` : undefined

  return (
    <div className="w-full space-y-1.5 text-left">
      {label && (
        <label htmlFor={selectId} className="block text-sm font-semibold text-navy">
          {label}
        </label>
      )}

      <div className="relative">
        <select
          id={selectId}
          ref={ref}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={cn(
            'flex h-12 w-full cursor-pointer appearance-none rounded-xl border border-line bg-surface py-2.5 pl-4 pr-11 text-sm text-navy transition-all',
            'focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20',
            'disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted',
            error && 'border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20',
            className,
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-canvas text-muted"
        >
          <ChevronDown className="h-3.5 w-3.5" />
        </span>
      </div>

      {error ? (
        <p id={errorId} className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="mt-1 text-xs text-muted">
          {helperText}
        </p>
      ) : null}
    </div>
  )
}
