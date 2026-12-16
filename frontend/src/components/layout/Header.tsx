import { ChevronDown, Droplets, LayoutDashboard, LogOut, Menu, MessageSquare, Star, User as UserIcon, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getInitials } from '../../utils/format'
import { Button } from '../ui/Button'

export function Header() {
  const { user, isAuthenticated, isManager, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    logout()
    setMenuOpen(false)
    setMobileOpen(false)
    navigate('/')
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-accent' : 'text-text-onDark/85 hover:text-text-onDark'
    }`

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy text-text-onDark">
      <div className="mx-auto flex h-16 max-w-container items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-control">
          <span className="flex h-9 w-9 items-center justify-center rounded-control bg-primary text-text-onDark">
            <Droplets className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-heading text-lg font-bold tracking-tight">АвтоМойка</span>
        </Link>

        <nav aria-label="Основная навигация" className="hidden items-center gap-8 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Главная
          </NavLink>
          <NavLink to="/catalog" className={navLinkClass}>
            Каталог
          </NavLink>
          <NavLink to="/contacts" className={navLinkClass}>
            Контакты
          </NavLink>
          {isManager && (
            <NavLink to="/manager" className={navLinkClass}>
              Менеджер
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated && user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 py-1.5 pl-1.5 pr-3 text-sm font-medium transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-xs font-bold text-navy">
                  {getInitials(user.name)}
                </span>
                <span className="max-w-[140px] truncate">{user.name}</span>
                <ChevronDown className="h-4 w-4 text-text-onDark/70" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-card border border-border bg-surface py-1.5 text-text-primary shadow-card-hover"
                >
                  <div className="border-b border-border px-4 py-2.5">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-text-secondary">{user.email}</p>
                  </div>
                  <Link
                    to="/cabinet/reviews"
                    onClick={() => setMenuOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-background"
                  >
                    <Star className="h-4 w-4 text-primary" />
                    Мои отзывы
                  </Link>
                  <Link
                    to="/cabinet/inquiries"
                    onClick={() => setMenuOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-background"
                  >
                    <MessageSquare className="h-4 w-4 text-primary" />
                    Мои обращения
                  </Link>
                  <Link
                    to="/cabinet/profile"
                    onClick={() => setMenuOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-background"
                  >
                    <UserIcon className="h-4 w-4 text-primary" />
                    Профиль
                  </Link>
                  {isManager && (
                    <Link
                      to="/manager"
                      onClick={() => setMenuOpen(false)}
                      role="menuitem"
                      className="flex items-center gap-2.5 border-t border-border px-4 py-2.5 text-sm font-medium text-primary hover:bg-primary-light/50"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Панель менеджера
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    role="menuitem"
                    className="flex w-full items-center gap-2.5 border-t border-border px-4 py-2.5 text-left text-sm text-error hover:bg-error-bg/60"
                  >
                    <LogOut className="h-4 w-4" />
                    Выйти
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm" className="text-text-onDark hover:bg-white/10">
                  Войти
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="accent" size="sm">
                  Регистрация
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={mobileOpen}
          className="rounded-control p-2 text-text-onDark hover:bg-white/10 md:hidden"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-navy px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            <Link to="/" onClick={() => setMobileOpen(false)} className="rounded-control px-3 py-2 text-sm font-medium hover:bg-white/10">
              Главная
            </Link>
            <Link to="/catalog" onClick={() => setMobileOpen(false)} className="rounded-control px-3 py-2 text-sm font-medium hover:bg-white/10">
              Каталог
            </Link>
            <Link to="/contacts" onClick={() => setMobileOpen(false)} className="rounded-control px-3 py-2 text-sm font-medium hover:bg-white/10">
              Контакты
            </Link>
            {isAuthenticated && user ? (
              <>
                <div className="my-1 border-t border-white/10" />
                <Link to="/cabinet/reviews" onClick={() => setMobileOpen(false)} className="rounded-control px-3 py-2 text-sm hover:bg-white/10">
                  Мои отзывы
                </Link>
                <Link to="/cabinet/inquiries" onClick={() => setMobileOpen(false)} className="rounded-control px-3 py-2 text-sm hover:bg-white/10">
                  Мои обращения
                </Link>
                <Link to="/cabinet/profile" onClick={() => setMobileOpen(false)} className="rounded-control px-3 py-2 text-sm hover:bg-white/10">
                  Профиль
                </Link>
                {isManager && (
                  <Link to="/manager" onClick={() => setMobileOpen(false)} className="rounded-control px-3 py-2 text-sm font-semibold text-accent hover:bg-white/10">
                    Панель менеджера
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 rounded-control px-3 py-2 text-left text-sm font-medium text-red-300 hover:bg-white/10"
                >
                  Выйти
                </button>
              </>
            ) : (
              <div className="mt-2 flex flex-col gap-2 border-t border-white/10 pt-3">
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="secondary" className="w-full border-white/25 bg-transparent text-text-onDark hover:bg-white/10">
                    Войти
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button variant="accent" className="w-full">
                    Регистрация
                  </Button>
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
