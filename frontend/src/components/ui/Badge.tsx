import type { ReactNode } from 'react'
import type { InquiryStatus, ReviewStatus } from '../../types'

type BadgeVariant = 'neutral' | 'primary' | 'accent' | 'info' | 'warning' | 'success' | 'error'

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-background text-text-secondary border border-border',
  primary: 'bg-primary-light text-primary',
  accent: 'bg-accent text-text-onDark',
  info: 'bg-info-bg text-blue-700',
  warning: 'bg-warning-bg text-amber-800',
  success: 'bg-success-bg text-emerald-800',
  error: 'bg-error-bg text-red-700',
}

interface BadgeProps {
  variant?: BadgeVariant
  className?: string
  children: ReactNode
}

export function Badge({ variant = 'neutral', className = '', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  )
}

const INQUIRY_STATUS_META: Record<InquiryStatus, { label: string; variant: BadgeVariant }> = {
  new: { label: 'Новое', variant: 'info' },
  in_progress: { label: 'В работе', variant: 'warning' },
  resolved: { label: 'Решено', variant: 'success' },
  rejected: { label: 'Отклонено', variant: 'error' },
}

const REVIEW_STATUS_META: Record<ReviewStatus, { label: string; variant: BadgeVariant }> = {
  pending: { label: 'На модерации', variant: 'warning' },
  published: { label: 'Опубликован', variant: 'success' },
  rejected: { label: 'Отклонён', variant: 'error' },
}

export function InquiryStatusBadge({ status }: { status: InquiryStatus }) {
  const meta = INQUIRY_STATUS_META[status] || { label: status, variant: 'neutral' as BadgeVariant }
  return <Badge variant={meta.variant}>{meta.label}</Badge>
}

export function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  const meta = REVIEW_STATUS_META[status] || { label: status, variant: 'neutral' as BadgeVariant }
  return <Badge variant={meta.variant}>{meta.label}</Badge>
}
