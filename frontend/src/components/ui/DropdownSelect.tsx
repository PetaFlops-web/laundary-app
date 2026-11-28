import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '../../utils/cn'

export interface DropdownOption {
  value: string
  label: string
  hint?: string
  disabled?: boolean
}

interface DropdownSelectProps {
  id?: string
  value: string
  onChange: (value: string) => void
  options: DropdownOption[]
  placeholder?: string
  disabled?: boolean
  hasError?: boolean
  ariaLabel?: string
  triggerClassName?: string
  menuClassName?: string
}

/**
 * Custom editorial dropdown button + animated listbox menu (replaces unstyled OS <select> chrome).
 */
export function DropdownSelect({
  id,
  value,
  onChange,
  options,
  placeholder = 'Pilih opsi',
  disabled = false,
  hasError = false,
  ariaLabel,
  triggerClassName,
  menuClassName,
}: DropdownSelectProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const selectedOption = options.find((opt) => opt.value === value) ?? null

  useEffect(() => {
    if (!open) return

    const handleOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('touchstart', handleOutside, { passive: true })
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('touchstart', handleOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const handleSelect = (opt: DropdownOption) => {
    if (opt.disabled) return
    onChange(opt.value)
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={hasError ? 'true' : undefined}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'flex h-11 w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl border bg-ed-bg px-3.5 font-ed-body text-sm text-ed-ink transition-[border-color,background-color,box-shadow,transform] duration-150 focus:outline-none active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60',
          hasError
            ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-200/60'
            : open
              ? 'border-ed-sky-deep bg-white ring-2 ring-ed-sky-soft/45'
              : 'border-ed-sky-soft hover:border-ed-sky focus:border-ed-sky-deep focus:ring-2 focus:ring-ed-sky-soft/40',
          triggerClassName,
        )}
      >
        <span className={cn('min-w-0 flex-1 truncate text-left', !selectedOption && 'text-ed-muted')}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>

        <span
          aria-hidden="true"
          className={cn(
            'flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors duration-200',
            open
              ? 'bg-ed-sky-deep text-white'
              : 'bg-ed-ice text-ed-sky-deep ring-1 ring-ed-sky-soft/60',
          )}
        >
          <ChevronDown
            className={cn('h-3.5 w-3.5 transition-transform duration-200', open && 'rotate-180')}
          />
        </span>
      </button>

      {open && !disabled && (
        <ul
          role="listbox"
          className={cn(
            'animate-ed-scale-in absolute left-0 right-0 z-50 mt-1.5 max-h-64 origin-top overflow-y-auto rounded-2xl border border-ed-sky-soft/80 bg-white p-1.5 shadow-lg shadow-ed-navy/10',
            menuClassName,
          )}
        >
          {options.length === 0 ? (
            <li className="px-3 py-2.5 text-center font-ed-body text-xs text-ed-muted">
              Belum ada pilihan tersedia
            </li>
          ) : (
            options.map((opt) => {
              const isSelected = opt.value === value
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    disabled={opt.disabled}
                    onClick={() => handleSelect(opt)}
                    className={cn(
                      'flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left font-ed-body text-sm transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50',
                      isSelected
                        ? 'bg-ed-ice font-semibold text-ed-sky-deep'
                        : 'text-ed-ink hover:bg-ed-bg',
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{opt.label}</span>
                      {opt.hint && (
                        <span className="mt-0.5 block truncate text-[11px] font-normal text-ed-muted">
                          {opt.hint}
                        </span>
                      )}
                    </span>
                    {isSelected && (
                      <Check className="h-4 w-4 shrink-0 text-ed-sky-deep" aria-hidden="true" />
                    )}
                  </button>
                </li>
              )
            })
          )}
        </ul>
      )}
    </div>
  )
}
