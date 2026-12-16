import { zodResolver } from '@hookform/resolvers/zod'
import { Save } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/FormControls'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { profileSchema, type ProfileFormValues } from '../../schemas/auth'
import { formatDate, getApiErrorMessage } from '../../utils/format'

const ROLE_LABELS = {
  client: 'Клиент',
  manager: 'Менеджер',
  admin: 'Администратор',
}

export function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const { showToast } = useToast()
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
    },
  })

  if (!user) return null

  const onSubmit = async (values: ProfileFormValues) => {
    setServerError('')
    try {
      await updateProfile({
        name: values.name,
        phone: values.phone || '',
      })
      showToast('Профиль успешно обновлён', 'success')
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Не удалось обновить профиль.')
      setServerError(msg)
      showToast(msg, 'error')
    }
  }

  return (
    <div className="rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Мой профиль</h1>
          <p className="mt-1 text-xs text-text-secondary">
            Дата регистрации: {formatDate(user.created_at)}
          </p>
        </div>
        <Badge variant="primary">{ROLE_LABELS[user.role]}</Badge>
      </div>

      {serverError && (
        <div
          className="mt-5 rounded-control border border-error/30 bg-error-bg px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 max-w-lg space-y-4" noValidate>
        <Input label="Email" value={user.email} disabled />
        <Input
          label="Имя"
          placeholder="Ваше имя"
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Телефон"
          placeholder="+7 (999) 123-45-67"
          error={errors.phone?.message}
          {...register('phone')}
        />
        <Button
          type="submit"
          variant="primary"
          isLoading={isSubmitting}
          leftIcon={<Save className="h-4 w-4" />}
        >
          Сохранить изменения
        </Button>
      </form>
    </div>
  )
}
