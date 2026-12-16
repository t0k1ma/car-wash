import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Car, CheckCircle2, Clock, Droplets, MessageSquare, Star } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { catalogApi } from '../api/catalog'
import { reviewsApi } from '../api/reviews'
import { ServiceCard } from '../components/catalog/ServiceCard'
import { ReviewForm } from '../components/reviews/ReviewForm'
import { Badge, ReviewStatusBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Breadcrumbs, EmptyState, Skeleton } from '../components/ui/Common'
import { Select } from '../components/ui/FormControls'
import { StarRating } from '../components/ui/StarRating'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import type { ReviewFormValues } from '../schemas/reviews'
import { formatDate, formatDuration, formatPrice, getApiErrorMessage, resolveMediaUrl } from '../utils/format'

const REVIEW_SORT_OPTIONS = [
  { value: '-created_at', label: 'Сначала новые' },
  { value: '-rating', label: 'Высокая оценка' },
  { value: 'rating', label: 'Низкая оценка' },
]

export function ServiceDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>()
  const location = useLocation()
  const queryClient = useQueryClient()
  const { user, isAuthenticated } = useAuth()
  const { showToast } = useToast()

  const [reviewOrdering, setReviewOrdering] = useState('-created_at')
  const [reviewError, setReviewError] = useState('')

  const { data: service, isLoading, isError } = useQuery({
    queryKey: ['service', slug],
    enabled: Boolean(slug),
    queryFn: () => catalogApi.getService(slug),
  })

  const { data: myReviews = [] } = useQuery({
    queryKey: ['my-reviews'],
    enabled: isAuthenticated,
    queryFn: reviewsApi.getMyReviews,
  })

  const existingMyReview = service
    ? myReviews.find((r) => r.service.id === service.id)
    : undefined

  const {
    data: reviewsData,
    isLoading: reviewsLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['service-reviews', slug, reviewOrdering],
    enabled: Boolean(slug),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      catalogApi.getServiceReviews(slug, {
        ordering: reviewOrdering,
        page: pageParam,
        page_size: 5,
      }),
    getNextPageParam: (lastPage, allPages) => (lastPage.next ? allPages.length + 1 : undefined),
  })

  const createReviewMutation = useMutation({
    mutationFn: (values: ReviewFormValues) =>
      reviewsApi.createReview({
        service: service!.id,
        rating: values.rating,
        text: values.text,
      }),
    onSuccess: () => {
      setReviewError('')
      showToast('Отзыв отправлен на модерацию', 'success')
      void queryClient.invalidateQueries({ queryKey: ['my-reviews'] })
    },
    onError: (err) => {
      const msg = getApiErrorMessage(err, 'Не удалось отправить отзыв.')
      setReviewError(msg)
      showToast(msg, 'error')
    },
  })

  const loadedReviews = reviewsData?.pages.flatMap((page) => page.results) ?? []
  const totalReviewsCount = reviewsData?.pages[0]?.count ?? service?.reviews_count ?? 0

  const scrollToReviewForm = () => {
    document.getElementById('review-form')?.scrollIntoView({ behavior: 'smooth' })
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-container px-4 py-8 sm:px-6">
        <Skeleton className="mb-6 h-5 w-80" />
        <div className="grid gap-8 lg:grid-cols-12">
          <Skeleton className="aspect-[16/10] w-full rounded-card lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <Skeleton className="h-6 w-32 rounded-full" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-12 w-48" />
          </div>
        </div>
      </div>
    )
  }

  if (isError || !service) {
    return (
      <div className="mx-auto max-w-container px-4 py-12 sm:px-6">
        <EmptyState
          title="Услуга не найдена"
          description="Возможно, услуга была скрыта или удалена из каталога."
          action={
            <Link to="/catalog">
              <Button variant="primary">Вернуться в каталог</Button>
            </Link>
          }
        />
      </div>
    )
  }

  const imageUrl = resolveMediaUrl(service.image)
  const totalDistCount = Object.values(service.rating_distribution || {}).reduce(
    (sum, n) => sum + n,
    0,
  )

  return (
    <div className="mx-auto max-w-container px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: 'Главная', to: '/' },
          { label: 'Каталог', to: '/catalog' },
          { label: service.category.name, to: `/catalog?category=${service.category.slug}` },
          { label: service.name },
        ]}
      />

      <section className="grid gap-8 rounded-card border border-border bg-surface p-6 shadow-card lg:grid-cols-12 lg:p-8">
        <div className="overflow-hidden rounded-card bg-primary-light lg:col-span-6">
          <div className="aspect-[16/10] w-full">
            {imageUrl ? (
              <img src={imageUrl} alt={service.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-navy text-text-onDark">
                <Droplets className="h-16 w-16" aria-hidden="true" />
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Link to={`/catalog?category=${service.category.slug}`}>
                <Badge variant="primary">{service.category.name}</Badge>
              </Link>
              {service.is_popular && <Badge variant="accent">Популярное</Badge>}
            </div>

            <h1 className="mt-4 text-text-primary">{service.name}</h1>

            <p className="mt-3 text-base leading-relaxed text-text-secondary">
              {service.short_description}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-text-secondary">
              <StarRating value={service.average_rating} size="md" showValue count={service.reviews_count} />
              <span className="inline-flex items-center gap-1.5 font-medium text-text-primary">
                <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
                {formatDuration(service.duration_minutes)}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-text-primary">
                <Car className="h-4 w-4 text-primary" aria-hidden="true" />
                {service.car_class_display}
              </span>
            </div>
          </div>

          <div className="mt-8 border-t border-border pt-6">
            <p className="text-xs font-medium uppercase tracking-wider text-text-secondary">
              Стоимость услуги
            </p>
            <p className="mt-1 font-heading text-3xl font-bold text-text-primary">
              {formatPrice(service.price)}
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link to={`/inquiries/new?service=${service.slug}`}>
                <Button variant="primary" leftIcon={<MessageSquare className="h-4 w-4" />}>
                  Оставить обращение
                </Button>
              </Link>
              <Button
                variant="secondary"
                onClick={scrollToReviewForm}
                leftIcon={<Star className="h-4 w-4" />}
              >
                Написать отзыв
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="rounded-card border border-border bg-surface p-6 shadow-card lg:col-span-7 lg:p-8">
          <h2 className="text-xl font-bold text-text-primary">Описание услуги</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-text-secondary">
            {service.full_description}
          </p>
        </div>

        <div className="rounded-card border border-border bg-surface p-6 shadow-card lg:col-span-5 lg:p-8">
          <h2 className="text-xl font-bold text-text-primary">Что входит</h2>
          {service.included_items && service.included_items.length > 0 ? (
            <ul className="mt-4 space-y-3">
              {service.included_items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-text-primary">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-text-secondary">Список работ уточняется у менеджера.</p>
          )}
        </div>
      </section>

      <section className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="rounded-card border border-border bg-surface p-6 shadow-card lg:col-span-4 lg:p-8">
          <h2 className="text-xl font-bold text-text-primary">Оценка клиентов</h2>
          <div className="mt-4 flex items-center gap-4">
            <span className="font-heading text-4xl font-bold text-text-primary">
              {service.average_rating > 0 ? service.average_rating.toFixed(1) : '0.0'}
            </span>
            <div>
              <StarRating value={service.average_rating} size="md" />
              <p className="mt-1 text-xs text-text-secondary">
                На основе отзывов: {service.reviews_count}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2.5">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = service.rating_distribution?.[String(star)] || 0
              const pct = totalDistCount > 0 ? Math.round((count / totalDistCount) * 100) : 0
              return (
                <div key={star} className="flex items-center gap-3 text-xs">
                  <span className="w-8 font-semibold text-text-primary">{star} ★</span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-background">
                    <div
                      className="h-full rounded-full bg-rating transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-text-secondary">{count}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-8">
          <div id="review-form" className="rounded-card border border-border bg-surface p-6 shadow-card">
            <h2 className="mb-4 text-xl font-bold text-text-primary">Оставить отзыв</h2>
            {!isAuthenticated ? (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-control bg-primary-light/60 p-4">
                <p className="text-sm font-medium text-text-primary">
                  Войдите, чтобы оставить отзыв
                </p>
                <Link to="/login" state={{ from: location }}>
                  <Button variant="primary" size="sm">
                    Войти
                  </Button>
                </Link>
              </div>
            ) : user?.role === 'manager' ? (
              <div className="rounded-control bg-background p-4 text-sm text-text-secondary">
                Вы вошли как менеджер. Модерация отзывов клиентов доступна в{' '}
                <Link to="/manager/reviews" className="font-semibold text-primary hover:underline">
                  панели менеджера
                </Link>
                .
              </div>
            ) : existingMyReview ? (
              <div className="rounded-control border border-border bg-background/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-text-primary">
                    Вы уже оставили отзыв на эту услугу
                  </span>
                  <ReviewStatusBadge status={existingMyReview.status} />
                </div>
                <div className="mt-2">
                  <StarRating value={existingMyReview.rating} />
                </div>
                <p className="mt-2 text-sm text-text-secondary">{existingMyReview.text}</p>
                <div className="mt-3">
                  <Link to="/cabinet/reviews" className="text-sm font-semibold text-primary hover:underline">
                    Управлять отзывом в личном кабинете →
                  </Link>
                </div>
              </div>
            ) : (
              <ReviewForm
                isSubmitting={createReviewMutation.isPending}
                serverError={reviewError}
                onSubmitValues={async (values) => {
                  await createReviewMutation.mutateAsync(values)
                }}
              />
            )}
          </div>

          <div className="rounded-card border border-border bg-surface p-6 shadow-card">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-text-primary">
                Отзывы ({totalReviewsCount})
              </h2>
              <div className="w-48">
                <Select
                  aria-label="Сортировка отзывов"
                  value={reviewOrdering}
                  onChange={(e) => setReviewOrdering(e.target.value)}
                >
                  {REVIEW_SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            {reviewsLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : loadedReviews.length === 0 ? (
              <p className="py-6 text-center text-sm text-text-secondary">
                Пока нет опубликованных отзывов. Будьте первым!
              </p>
            ) : (
              <div className="space-y-4">
                {loadedReviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-control border border-border bg-background/50 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-text-primary">
                        {review.author_name}
                      </span>
                      <span className="text-xs text-text-secondary">
                        {formatDate(review.created_at)}
                      </span>
                    </div>
                    <div className="mt-1.5">
                      <StarRating value={review.rating} />
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-text-primary">{review.text}</p>
                  </article>
                ))}

                {hasNextPage && (
                  <div className="pt-2 text-center">
                    <Button
                      variant="secondary"
                      isLoading={isFetchingNextPage}
                      onClick={() => void fetchNextPage()}
                    >
                      Показать ещё
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {service.similar_services && service.similar_services.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-6 text-text-primary">Похожие услуги</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {service.similar_services.map((item) => (
              <ServiceCard key={item.id} service={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
