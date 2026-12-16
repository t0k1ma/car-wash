import { MessageSquare, Plus, Star, User as UserIcon } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Button } from '../ui/Button'
import { Breadcrumbs } from '../ui/Common'
import { useAuth } from '../../hooks/useAuth'
import { getInitials } from '../../utils/format'

export function CabinetLayout() {
  const { user } = useAuth()

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-control px-4 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary text-text-onDark shadow-sm'
        : 'text-text-primary hover:bg-background'
    }`

  return (
    <div className="mx-auto max-w-container px-4 py-8 sm:px-6">
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Личный кабинет' }]} />

      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="rounded-card border border-border bg-surface p-5 shadow-card">
            {user && (
              <div className="mb-5 flex items-center gap-3 border-b border-border pb-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-text-onDark">
                  {getInitials(user.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-text-primary">{user.name}</p>
                  <p className="truncate text-xs text-text-secondary">{user.email}</p>
                </div>
              </div>
            )}

            <nav aria-label="Навигация личного кабинета" className="space-y-1.5">
              <NavLink to="/cabinet/reviews" className={linkClass}>
                <Star className="h-4 w-4" aria-hidden="true" />
                Мои отзывы
              </NavLink>
              <NavLink to="/cabinet/inquiries" className={linkClass}>
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                Мои обращения
              </NavLink>
              <NavLink to="/cabinet/profile" className={linkClass}>
                <UserIcon className="h-4 w-4" aria-hidden="true" />
                Профиль
              </NavLink>
            </nav>

            <div className="mt-5 border-t border-border pt-4">
              <Link to="/inquiries/new">
                <Button variant="accent" size="sm" className="w-full" leftIcon={<Plus className="h-4 w-4" />}>
                  Новое обращение
                </Button>
              </Link>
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
