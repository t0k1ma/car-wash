import { zodResolver } from '@hookform/resolvers/zod'
import { Droplets, LogIn } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/FormControls'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { loginSchema, type LoginFormValues } from '../schemas/auth'
import { getApiErrorMessage } from '../utils/format'

export function LoginPage() {
  const { login } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [serverError, setServerError] = useState('')

  const fromState = (location.state as { from?: { pathname?: string; search?: string } } | null)?.from
  const redirectTo = fromState?.pathname ? `${fromState.pathname}${fromState.search || ''}` : '/'

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values: LoginFormValues) => {
    setServerError('')
    try {
      const user = await login(values)
      showToast(`Добро пожаловать, ${user.name}!`, 'success')
      navigate(redirectTo, { replace: true })
    } catch (err) {
      const message = getApiErrorMessage(err, 'Неверный email или пароль.')
      setServerError(message)
      showToast(message, 'error')
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-16rem)] max-w-container items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-card border border-border bg-surface p-8 shadow-card">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-card bg-primary-light text-primary">
            <Droplets className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-text-primary">Вход в аккаунт</h1>
          <p className="mt-1.5 text-sm text-text-secondary">
            Войдите, чтобы оставлять отзывы и отслеживать обращения
          </p>
        </div>

        {serverError && (
          <div className="mb-4 rounded-control border border-error/30 bg-error-bg px-4 py-3 text-sm text-red-800" role="alert">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Email"
            type="email"
            placeholder="client@carwash.ru"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Пароль"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={isSubmitting}
            leftIcon={<LogIn className="h-4 w-4" />}
          >
            Войти
          </Button>
        </form>

        <div className="mt-6 rounded-control bg-background p-3.5 text-xs text-text-secondary">
          <p className="font-semibold text-text-primary">Демо-аккаунты:</p>
          <p className="mt-1">Клиент: client@carwash.ru / Client123!</p>
          <p>Менеджер: manager@carwash.ru / Manager123!</p>
        </div>

        <p className="mt-6 text-center text-sm text-text-secondary">
          Нет аккаунта?{' '}
          <Link to="/register" state={location.state} className="font-semibold text-primary hover:underline">
            Зарегистрироваться
          </Link>
        </p>
      </div>
    </div>
  )
}
