import { zodResolver } from '@hookform/resolvers/zod'
import { Droplets, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/FormControls'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { registerSchema, type RegisterFormValues } from '../schemas/auth'
import { getApiErrorMessage } from '../utils/format'

export function RegisterPage() {
  const { register: registerUser } = useAuth()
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
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      password_confirm: '',
    },
  })

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError('')
    try {
      const user = await registerUser(values)
      showToast(`Регистрация успешна, ${user.name}!`, 'success')
      navigate(redirectTo, { replace: true })
    } catch (err) {
      const message = getApiErrorMessage(err, 'Не удалось завершить регистрацию.')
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
          <h1 className="text-2xl font-bold text-text-primary">Регистрация</h1>
          <p className="mt-1.5 text-sm text-text-secondary">
            Создайте личный кабинет клиента за одну минуту
          </p>
        </div>

        {serverError && (
          <div className="mb-4 rounded-control border border-error/30 bg-error-bg px-4 py-3 text-sm text-red-800" role="alert">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Имя"
            placeholder="Алексей Смирнов"
            autoComplete="name"
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Телефон"
            type="tel"
            placeholder="+7 (999) 123-45-67"
            autoComplete="tel"
            error={errors.phone?.message}
            {...register('phone')}
          />
          <Input
            label="Пароль"
            type="password"
            placeholder="Минимум 8 символов"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register('password')}
          />
          <Input
            label="Повторите пароль"
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            error={errors.password_confirm?.message}
            {...register('password_confirm')}
          />
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={isSubmitting}
            leftIcon={<UserPlus className="h-4 w-4" />}
          >
            Создать аккаунт
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-text-secondary">
          Уже есть аккаунт?{' '}
          <Link to="/login" state={location.state} className="font-semibold text-primary hover:underline">
            Войти
          </Link>
        </p>
      </div>
    </div>
  )
}
