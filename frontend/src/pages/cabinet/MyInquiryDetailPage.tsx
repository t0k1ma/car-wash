import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Clock, UserCheck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { inquiriesApi } from '../../api/inquiries'
import { Badge, InquiryStatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { EmptyState, Skeleton } from '../../components/ui/Common'
import { formatDateTime } from '../../utils/format'

export function MyInquiryDetailPage() {
  const { id = '' } = useParams<{ id: string }>()
  const inquiryId = Number(id)

  const { data: inquiry, isLoading, isError } = useQuery({
    queryKey: ['my-inquiry', inquiryId],
    enabled: Number.isFinite(inquiryId) && inquiryId > 0,
    queryFn: () => inquiriesApi.getInquiryDetail(inquiryId),
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-44 w-full rounded-card" />
        <Skeleton className="h-44 w-full rounded-card" />
      </div>
    )
  }

  if (isError || !inquiry) {
    return (
      <EmptyState
        title="Обращение не найдено"
        description="Возможно, у вас нет доступа к этому обращению или оно не существует."
        action={
          <Link to="/cabinet/inquiries">
            <Button variant="primary">К списку обращений</Button>
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link to="/cabinet/inquiries">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Все обращения
          </Button>
        </Link>
      </div>

      <section className="rounded-card border border-border bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-text-secondary">Обращение #{inquiry.id}</span>
          <Badge variant="neutral">{inquiry.inquiry_type_display}</Badge>
          <InquiryStatusBadge status={inquiry.status} />
        </div>

        <h1 className="mt-3 text-2xl font-bold text-text-primary">{inquiry.subject}</h1>

        <div className="mt-3 flex flex-wrap gap-4 text-xs text-text-secondary">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            Создано: {formatDateTime(inquiry.created_at)}
          </span>
          {inquiry.closed_at && (
            <span>Закрыто: {formatDateTime(inquiry.closed_at)}</span>
          )}
          {inquiry.service && (
            <span>
              Услуга:{' '}
              <Link to={`/services/${inquiry.service.slug}`} className="font-semibold text-primary hover:underline">
                {inquiry.service.name}
              </Link>
            </span>
          )}
          {inquiry.assigned_to && (
            <span className="inline-flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5 text-primary" />
              Ответственный: {inquiry.assigned_to.name}
            </span>
          )}
        </div>

        <div className="mt-5 rounded-control border border-border bg-background/60 p-4">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-text-secondary">
            Ваше сообщение
          </p>
          <p className="whitespace-pre-line text-sm leading-relaxed text-text-primary">
            {inquiry.message}
          </p>
        </div>

        {inquiry.staff_reply && (
          <div className="mt-4 rounded-control border border-primary/25 bg-primary-light/50 p-4">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
              Ответ сотрудника
            </p>
            <p className="whitespace-pre-line text-sm leading-relaxed text-text-primary">
              {inquiry.staff_reply}
            </p>
          </div>
        )}
      </section>

      <section className="rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="text-lg font-bold text-text-primary">История статусов</h2>
        {inquiry.status_logs.length === 0 ? (
          <p className="mt-3 text-sm text-text-secondary">
            Обращение ожидает принятия в работу менеджером.
          </p>
        ) : (
          <ol className="mt-4 space-y-3 border-l-2 border-primary-light pl-4">
            {inquiry.status_logs.map((log) => (
              <li key={log.id} className="relative">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" />
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-semibold text-text-primary">
                    {log.old_status_display || log.old_status} → {log.new_status_display || log.new_status}
                  </span>
                  <span className="text-xs text-text-secondary">
                    {formatDateTime(log.changed_at)}
                  </span>
                  {log.changed_by_name && (
                    <span className="text-xs text-text-secondary">· {log.changed_by_name}</span>
                  )}
                </div>
                {log.comment && (
                  <p className="mt-1 text-xs text-text-secondary">{log.comment}</p>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}
