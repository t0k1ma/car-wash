import { useQuery } from '@tanstack/react-query'
import { ArrowRight, MessageSquare, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { inquiriesApi } from '../../api/inquiries'
import { Badge, InquiryStatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { EmptyState, Skeleton } from '../../components/ui/Common'
import { formatDate } from '../../utils/format'

export function MyInquiriesPage() {
  const { data: inquiries = [], isLoading } = useQuery({
    queryKey: ['my-inquiries'],
    queryFn: inquiriesApi.getMyInquiries,
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-border bg-surface p-6 shadow-card">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Мои обращения</h1>
          <p className="mt-1 text-sm text-text-secondary">
            История ваших вопросов, записей и ответов сотрудников.
          </p>
        </div>
        <Link to="/inquiries/new">
          <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />}>
            Новое обращение
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full rounded-card" />
          <Skeleton className="h-28 w-full rounded-card" />
        </div>
      ) : inquiries.length === 0 ? (
        <EmptyState
          title="Обращений пока нет"
          description="Если у вас есть вопрос, жалоба или хотите записаться на услугу — напишите нам."
          icon={<MessageSquare className="h-8 w-8" />}
          action={
            <Link to="/inquiries/new">
              <Button variant="primary">Создать обращение</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <article
              key={inq.id}
              className="rounded-card border border-border bg-surface p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-text-secondary">#{inq.id}</span>
                    <Badge variant="neutral">{inq.inquiry_type_display}</Badge>
                    <InquiryStatusBadge status={inq.status} />
                  </div>
                  <Link
                    to={`/cabinet/inquiries/${inq.id}`}
                    className="block pt-1 text-lg font-bold text-text-primary hover:text-primary"
                  >
                    {inq.subject}
                  </Link>
                </div>

                <Link to={`/cabinet/inquiries/${inq.id}`}>
                  <Button variant="secondary" size="sm" leftIcon={<ArrowRight className="h-4 w-4" />}>
                    Открыть
                  </Button>
                </Link>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-text-secondary">
                <span>Создано: {formatDate(inq.created_at)}</span>
                {inq.service && (
                  <span>
                    Услуга:{' '}
                    <Link
                      to={`/services/${inq.service.slug}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {inq.service.name}
                    </Link>
                  </span>
                )}
                {inq.assigned_to && <span>Ответственный: {inq.assigned_to.name}</span>}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
