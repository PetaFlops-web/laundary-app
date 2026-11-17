import { cn } from '../../utils/cn'

export interface SkeletonProps {
  className?: string
}

/** Placeholder loading tanpa animasi spinner (pisau visual sewarna permukaan). */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-lg bg-line-soft', className)}
    />
  )
}
