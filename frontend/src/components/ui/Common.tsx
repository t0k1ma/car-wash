import { ChevronLeft, ChevronRight, Droplets, Armchair, Sparkles, ShieldCheck, Wrench, SearchX, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-control bg-border/60 ${className}`} />
}

export function ServiceCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface p-4 shadow-card">
      <Skeleton className="aspect-[16/10] w-full rounded-control" />
      <Skeleton className="mt-4 h-5 w-28 rounded-full" />
      <Skeleton className="mt-3 h-6 w-3/4" />
      <Skeleton className="mt-2 h-4 w-full" />
      <Skeleton className="mt-4 h-4 w-1/2" />
      <div className="mt-5 flex items-center justify-between">
        <Skeleton className="h-7 w-24" />
        <Skeleton className="h-10 w-28" />
      </div>
    </div>
  )
}

interface EmptyStateProps {
  title: string
  description: string
  action?: ReactNode
  icon?: ReactNode
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-border bg-surface px-6 py-14 text-center shadow-card">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-light text-primary">
        {icon || <SearchX className="h-8 w-8" />}
      </div>
      <h3 className="text-lg font-bold text-text-primary">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-text-secondary">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export interface BreadcrumbItem {
  label: string
  to?: string
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Хлебные крошки" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-text-secondary">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-2">
            {idx > 0 && <ChevronRight className="h-4 w-4 text-border" aria-hidden="true" />}
            {item.to && !isLast ? (
              <Link to={item.to} className="transition-colors hover:text-primary">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'font-medium text-text-primary' : ''}>{item.label}</span>
            )}
          </span>
        )
      })}
    </nav>
  )
}

interface PaginationProps {
  currentPage: number
  totalCount: number
  pageSize?: number
  onPageChange: (page: number) => void
}

export function Pagination({
  currentPage,
  totalCount,
  pageSize = 12,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.ceil(totalCount / pageSize)
  if (totalPages <= 1) return null

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)

  return (
    <nav aria-label="Пагинация" className="mt-8 flex items-center justify-center gap-2">
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="Предыдущая страница"
        className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-border bg-surface text-text-primary transition-colors hover:bg-primary-light disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {pages.map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPageChange(page)}
          aria-current={page === currentPage ? 'page' : undefined}
          className={`inline-flex h-10 min-w-[40px] items-center justify-center rounded-control px-3 text-sm font-semibold transition-colors ${
            page === currentPage
              ? 'bg-primary text-text-onDark'
              : 'border border-border bg-surface text-text-primary hover:bg-primary-light'
          }`}
        >
          {page}
        </button>
      ))}
      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="Следующая страница"
        className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-border bg-surface text-text-primary transition-colors hover:bg-primary-light disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  )
}

const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  Droplets,
  Armchair,
  Sparkles,
  ShieldCheck,
  Wrench,
}

export function CategoryIcon({ name, className = 'h-6 w-6' }: { name: string; className?: string }) {
  const Icon = CATEGORY_ICON_MAP[name] || Droplets
  return <Icon className={className} aria-hidden="true" />
}
