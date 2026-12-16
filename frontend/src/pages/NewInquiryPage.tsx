import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Send } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { catalogApi } from '../api/catalog'
import { inquiriesApi } from '../api/inquiries'
import { Button } from '../components/ui/Button'
import { Breadcrumbs } from '../components/ui/Common'
import { Input, Select, Textarea } from '../components/ui/FormControls'
import { useToast } from '../hooks/useToast'
import { inquirySchema, type InquiryFormValues } from '../schemas/inquiries'
import type { ServiceItem } from '../types'
import { getApiErrorMessage } from '../utils/format'

const INQUIRY_TYPES = [
  { value: 'booking', label: 'Запись на услугу' },
  { value: 'question', label: 'Вопрос' },
  { value: 'complaint', label: 'Жалоба' },
  { value: 'suggestion', label: 'Предложение' },
]

export function NewInquiryPage() {
  const [searchParams] = useSearchParams()
  const preselectedSlug = searchParams.get('service') || ''
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { showToast } = useToast()
  const [serverError, setServerError] = useState('')

  const { data: allServices = [] } = useQuery({
    queryKey: ['all-services-select'],
    queryFn: async () => {
      const items: ServiceItem[] = []
      let page = 1
      while (true) {
        const res = await catalogApi.getServices({ page, ordering: 'name' })
        items.push(...res.results)
        if (!res.next) break
        page += 1
      }
      return items
    },
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      inquiry_type: preselectedSlug ? 'booking' : 'question',
      service_slug: preselectedSlug,
      subject: '',
      message: '',
    },
  })

  const mutation = useMutation({
    mutationFn: (values: InquiryFormValues) =>
      inquiriesApi.createInquiry({
        inquiry_type: values.inquiry_type,
        service_slug: values.service_slug ? values.service_slug : null,
        subject: values.subject,
        message: values.message,
      }),
    onSuccess: (created) => {
      setServerError('')
      showToast('Обращение успешно отправлено!', 'success')
      void queryClient.invalidateQueries({ queryKey: ['my-inquiries'] })
      navigate(`/cabinet/inquiries/${created.id}`, { replace: true })
    },
    onError: (err) => {
      const msg = getApiErrorMessage(err, 'Не удалось отправить обращение.')
      setServerError(msg)
      showToast(msg, 'error')
    },
  })

  return (
    <div className="mx-auto max-w-container px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: 'Главная', to: '/' },
          { label: 'Мои обращения', to: '/cabinet/inquiries' },
          { label: 'Новое обращение' },
        ]}
      />

      <div className="mx-auto max-w-2xl rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
        <h1 className="text-2xl font-bold text-text-primary sm:text-3xl">Новое обращение</h1>
        <p className="mt-2 text-sm text-text-secondary">
          Задайте вопрос, запишитесь на удобное время или отправьте отзыв о работе сервиса.
        </p>

        {serverError && (
          <div
            className="mt-5 rounded-control border border-error/30 bg-error-bg px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            {serverError}
          </div>
        )}

        <form
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
          className="mt-6 space-y-5"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Тип обращения"
              error={errors.inquiry_type?.message}
              {...register('inquiry_type')}
            >
              {INQUIRY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Select>

            <Select
              label="Связанная услуга (необязательно)"
              error={errors.service_slug?.message}
              {...register('service_slug')}
            >
              <option value="">Без привязки к услуге</option>
              {allServices.map((srv) => (
                <option key={srv.id} value={srv.slug}>
                  {srv.name}
                </option>
              ))}
            </Select>
          </div>

          <Input
            label="Тема обращения"
            placeholder="Например: Запись на двухфазную мойку в субботу"
            error={errors.subject?.message}
            {...register('subject')}
          />

          <Textarea
            label="Сообщение"
            rows={5}
            placeholder="Опишите ваш вопрос, марку автомобиля и желаемое время визита..."
            error={errors.message?.message}
            {...register('message')}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Link to="/cabinet/inquiries">
              <Button type="button" variant="ghost">
                К моим обращениям
              </Button>
            </Link>
            <Button
              type="submit"
              variant="primary"
              isLoading={mutation.isPending}
              leftIcon={<Send className="h-4 w-4" />}
            >
              Отправить обращение
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
