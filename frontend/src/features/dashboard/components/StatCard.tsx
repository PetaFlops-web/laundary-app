import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../../components/ui/Card'
import { cn } from '../../../utils/cn'

interface StatCardProps {
  label: string
  value: string
  hint?: string
  icon?: ReactNode
  /** Tautan tujuan (opsional) supaya kartu bisa diklik. */
  to?: string
  tone?: 'default' | 'warning' | 'success'
  /** Nama aksesibel kartu bertautan — sebutkan angkanya dan tujuan tautannya. */
  ariaLabel?: string
}

const TONE: Record<NonNullable<StatCardProps['tone']>, string> = {
  default: 'text-navy',
  warning: 'text-amber-600',
  success: 'text-green-700',
}

/** Kartu angka ringkasan dasbor (FR-36). */
export function StatCard({
  label,
  value,
  hint,
  icon,
  to,
  tone = 'default',
  ariaLabel,
}: StatCardProps) {
  const body = (
    <Card className="flex h-full flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-muted">{label}</p>
        {icon && <span className="text-muted">{icon}</span>}
      </div>
      <p className={cn('text-2xl font-extrabold tracking-tight', TONE[tone])}>{value}</p>
      {hint && <p className="text-xs text-muted">{hint}</p>}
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
