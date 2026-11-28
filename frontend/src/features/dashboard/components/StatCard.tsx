import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../../components/ui/Card'
import { cn } from '../../../utils/cn'

interface StatCardProps {
  label: string
  value: string
  hint?: string
  icon?: ReactNode
  iconBg?: string
  /** Tautan tujuan (opsional) supaya kartu bisa diklik. */
  to?: string
  tone?: 'default' | 'warning' | 'success'
  /** Nama aksesibel kartu bertautan — sebutkan angkanya dan tujuan tautannya. */
  ariaLabel?: string
}

const TONE: Record<NonNullable<StatCardProps['tone']>, string> = {
  default: 'text-navy',
  warning: 'text-amber-700',
  success: 'text-emerald-700',
}

/** Kartu angka ringkasan dasbor (FR-36 / Frame admin-01-dasbor). */
export function StatCard({
  label,
  value,
  hint,
  icon,
  iconBg,
  to,
  tone = 'default',
  ariaLabel,
}: StatCardProps) {
  const body = (
    <Card className="flex h-full flex-col justify-between gap-3 p-5 transition-all hover:border-line hover:shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-muted">{label}</p>
        {icon && (
          <span
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-xl',
              iconBg ?? 'bg-tint text-muted',
            )}
          >
            {icon}
          </span>
        )}
      </div>
      <div>
        <p className={cn('text-2xl sm:text-3xl font-extrabold tracking-tight', TONE[tone])}>
          {value}
        </p>
        {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      </div>
    </Card>
  )

  if (!to) {
    return body
  }

  return (
    <Link
      to={to}
      aria-label={ariaLabel}
      className="block rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      {body}
    </Link>
  )
}
