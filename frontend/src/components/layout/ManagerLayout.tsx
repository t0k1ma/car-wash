import { useQuery } from '@tanstack/react-query'
import { ExternalLink, LayoutDashboard, MessageSquare, Star } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { inquiriesApi } from '../../api/inquiries'
import { Badge } from '../ui/Badge'
import { Breadcrumbs } from '../ui/Common'

export function ManagerLayout() {
  const { data: stats } = useQuery({
    queryKey: ['manager-stats'],
    queryFn: inquiriesApi.getManagerStats,
  })

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center justify-between gap-2 rounded-control px-4 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary text-text-onDark shadow-sm'
        : 'text-text-primary hover:bg-background'
    }`

  return (
    <div className="mx-auto max-w-container px-4 py-8 sm:px-6">
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Панель менеджера' }]} />

      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="rounded-card border border-border bg-surface p-5 shadow-card">
            <div className="mb-4 border-b border-border pb-3">
              <p className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                Управление
              </p>
              <p className="mt-0.5 text-base font-bold text-text-primary">Кабинет менеджера</p>
            </div>

            <nav aria-label="Навигация панели менеджера" className="space-y-1.5">
              <NavLink to="/manager" end className={linkClass}>
                <span className="flex items-center gap-2.5">
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  Дашборд
                </span>
              </NavLink>

              <NavLink to="/manager/inquiries" className={linkClass}>
                <span className="flex items-center gap-2.5">
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  Обращения
                </span>
                {typeof stats?.new_inquiries === 'number' && stats.new_inquiries > 0 && (
                  <Badge variant="info">{stats.new_inquiries}</Badge>
                )}
              </NavLink>

              <NavLink to="/manager/reviews" className={linkClass}>
                <span className="flex items-center gap-2.5">
                  <Star className="h-4 w-4" aria-hidden="true" />
                  Модерация отзывов
                </span>
                {typeof stats?.pending_reviews === 'number' && stats.pending_reviews > 0 && (
                  <Badge variant="warning">{stats.pending_reviews}</Badge>
                )}
              </NavLink>
            </nav>

            <div className="mt-5 border-t border-border pt-4">
              <a
                href="/admin/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-primary"
              >
                <span>Django Admin</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </aside>

        <div className="min-w-0 lg:col-span-9">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
