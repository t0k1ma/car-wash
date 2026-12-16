import { useQuery } from '@tanstack/react-query'
import { ArrowRight, CheckCircle2, Clock, Inbox, MessageSquare, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { inquiriesApi } from '../../api/inquiries'
import { reviewsApi } from '../../api/reviews'
import { InquiryStatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Skeleton } from '../../components/ui/Common'
import { StarRating } from '../../components/ui/StarRating'
import { formatDateTime } from '../../utils/format'

export function ManagerDashboardPage() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['manager-stats'],
    queryFn: inquiriesApi.getManagerStats,
  })

  const { data: newInquiriesData } = useQuery({
    queryKey: ['manager-inquiries', 'dashboard-new'],
    queryFn: () => inquiriesApi.getManagerInquiries({ status: 'new', page: 1 }),
  })

  const { data: pendingReviewsData } = useQuery({
    queryKey: ['manager-reviews', 'dashboard-pending'],
    queryFn: () => reviewsApi.getManagerReviews({ status: 'pending', page: 1 }),
  })

  const cards = [
    {
      label: 'Новых обращений',
      value: stats?.new_inquiries ?? 0,
      icon: Inbox,
      tone: 'bg-info-bg text-blue-700',
      to: '/manager/inquiries?status=new',
    },
    {
      label: 'Обращений в работе',
      value: stats?.in_progress_inquiries ?? 0,
      icon: Clock,
      tone: 'bg-warning-bg text-amber-800',
      to: '/manager/inquiries?status=in_progress',
    },
    {
      label: 'Отзывов на модерации',
      value: stats?.pending_reviews ?? 0,
      icon: Star,
      tone: 'bg-warning-bg text-amber-800',
      to: '/manager/reviews?status=pending',
    },
    {
      label: 'Решённых обращений',
      value: stats?.resolved_inquiries ?? 0,
      icon: CheckCircle2,
      tone: 'bg-success-bg text-emerald-800',
      to: '/manager/inquiries?status=resolved',
    },
  ]

  const latestNewInquiries = (newInquiriesData?.results || []).slice(0, 4)
  const latestPendingReviews = (pendingReviewsData?.results || []).slice(0, 4)

  return (
    <div className="space-y-6">
      <div className="rounded-card border border-border bg-surface p-6 shadow-card">
        <h1 className="text-2xl font-bold text-text-primary">Дашборд менеджера</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Текущая очередь обращений и отзывов, требующих внимания.
        </p>
      </div>

      {statsLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 w-full rounded-card" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon
            return (
              <Link
                key={card.label}
                to={card.to}
                className="rounded-card border border-border bg-surface p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <div className="flex items-center justify-between">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-control ${card.tone}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-text-secondary" aria-hidden="true" />
                </div>
                <p className="mt-4 font-heading text-3xl font-bold text-text-primary">
                  {card.value}
                </p>
                <p className="mt-1 text-xs font-medium text-text-secondary">{card.label}</p>
              </Link>
            )
          })}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-card border border-border bg-surface p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold text-text-primary">
              <MessageSquare className="h-5 w-5 text-primary" />
              Новые обращения
            </h2>
            <Link to="/manager/inquiries?status=new" className="text-xs font-semibold text-primary hover:underline">
              Все обращения
            </Link>
          </div>
          {latestNewInquiries.length === 0 ? (
            <p className="py-6 text-center text-sm text-text-secondary">Новых обращений нет</p>
          ) : (
            <div className="space-y-3">
              {latestNewInquiries.map((inq) => (
                <Link
                  key={inq.id}
                  to={`/manager/inquiries?status=new&open=${inq.id}`}
                  className="block rounded-control border border-border bg-info-bg/35 p-3.5 transition-colors hover:bg-info-bg/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-text-primary">
                      #{inq.id} {inq.subject}
                    </span>
                    <InquiryStatusBadge status={inq.status} />
                  </div>
                  <p className="mt-1 text-xs text-text-secondary">
                    {inq.author.name} · {formatDateTime(inq.created_at)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-card border border-border bg-surface p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold text-text-primary">
              <Star className="h-5 w-5 text-rating" />
              Очередь модерации отзывов
            </h2>
            <Link to="/manager/reviews?status=pending" className="text-xs font-semibold text-primary hover:underline">
              Открыть очередь
            </Link>
          </div>
          {latestPendingReviews.length === 0 ? (
            <p className="py-6 text-center text-sm text-text-secondary">Очередь модерации пуста</p>
          ) : (
            <div className="space-y-3">
              {latestPendingReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-control border border-border bg-background/60 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-text-primary">
                      {rev.service.name}
                    </span>
                    <StarRating value={rev.rating} />
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-text-secondary">{rev.text}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-text-secondary">
                    <span>{rev.author.name}</span>
                    <Link to="/manager/reviews?status=pending">
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-primary">
                        Проверить
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
