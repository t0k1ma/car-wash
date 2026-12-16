import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { reviewsApi } from '../../api/reviews'
import { ReviewStatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { EmptyState, Pagination, Skeleton } from '../../components/ui/Common'
import { Textarea } from '../../components/ui/FormControls'
import { Modal } from '../../components/ui/Modal'
import { StarRating } from '../../components/ui/StarRating'
import { useDebounce } from '../../hooks/useDebounce'
import { useToast } from '../../hooks/useToast'
import type { ManagerReview, ReviewStatus } from '../../types'
import { formatDateTime, getApiErrorMessage } from '../../utils/format'

const STATUS_TABS: Array<{ value: ReviewStatus | ''; label: string }> = [
  { value: 'pending', label: 'На модерации' },
  { value: 'published', label: 'Опубликованные' },
  { value: 'rejected', label: 'Отклонённые' },
  { value: '', label: 'Все' },
]

export function ManagerReviewsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  const statusParam = searchParams.get('status')
  const statusFilter = (statusParam === null ? 'pending' : statusParam) as ReviewStatus | ''
  const urlSearch = searchParams.get('search') || ''
  const page = Math.max(1, Number(searchParams.get('page') || 1) || 1)

  const [searchInput, setSearchInput] = useState(urlSearch)
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch)
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch)
    setSearchInput(urlSearch)
  }
  const debouncedSearch = useDebounce(searchInput, 400)

  useEffect(() => {
    if (debouncedSearch === urlSearch) return
    const next = new URLSearchParams(searchParams)
    if (debouncedSearch.trim()) next.set('search', debouncedSearch.trim())
    else next.delete('search')
    next.set('page', '1')
    setSearchParams(next)
  }, [debouncedSearch, urlSearch, searchParams, setSearchParams])

  const [rejectTarget, setRejectTarget] = useState<ManagerReview | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [rejectError, setRejectError] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['manager-reviews', statusFilter, urlSearch, page],
    queryFn: () =>
      reviewsApi.getManagerReviews({
        status: statusFilter,
        search: urlSearch,
        page,
      }),
  })

  const publishMutation = useMutation({
    mutationFn: (id: number) => reviewsApi.publishReview(id),
    onSuccess: () => {
      showToast('Отзыв опубликован', 'success')
      void queryClient.invalidateQueries({ queryKey: ['manager-reviews'] })
      void queryClient.invalidateQueries({ queryKey: ['manager-stats'] })
      void queryClient.invalidateQueries({ queryKey: ['services'] })
      void queryClient.invalidateQueries({ queryKey: ['service'] })
      void queryClient.invalidateQueries({ queryKey: ['service-reviews'] })
    },
    onError: (err) => {
      showToast(getApiErrorMessage(err, 'Не удалось опубликовать отзыв.'), 'error')
    },
  })

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      reviewsApi.rejectReview(id, reason),
    onSuccess: () => {
      setRejectTarget(null)
      setRejectionReason('')
      setRejectError('')
      showToast('Отзыв отклонён', 'info')
      void queryClient.invalidateQueries({ queryKey: ['manager-reviews'] })
      void queryClient.invalidateQueries({ queryKey: ['manager-stats'] })
      void queryClient.invalidateQueries({ queryKey: ['services'] })
      void queryClient.invalidateQueries({ queryKey: ['service'] })
      void queryClient.invalidateQueries({ queryKey: ['service-reviews'] })
    },
    onError: (err) => {
      const msg = getApiErrorMessage(err, 'Не удалось отклонить отзыв.')
      setRejectError(msg)
      showToast(msg, 'error')
    },
  })

  const handleStatusChange = (val: ReviewStatus | '') => {
    const next = new URLSearchParams(searchParams)
    next.set('status', val)
    next.set('page', '1')
    setSearchParams(next)
  }

  const handleRejectSubmit = () => {
    if (!rejectTarget) return
    if (rejectionReason.trim().length < 3) {
      setRejectError('Укажите причину отклонения (минимум 3 символа).')
      return
    }
    rejectMutation.mutate({ id: rejectTarget.id, reason: rejectionReason.trim() })
  }

  const reviews = data?.results || []
  const totalCount = data?.count || 0

  return (
    <div className="space-y-6">
      <div className="rounded-card border border-border bg-surface p-6 shadow-card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Модерация отзывов</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Всего в выборке: <span className="font-semibold text-text-primary">{totalCount}</span>
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Поиск по услуге, автору, тексту..."
              aria-label="Поиск отзывов"
              className="h-11 w-full rounded-control border border-border bg-surface pl-10 pr-3.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => handleStatusChange(tab.value)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-primary text-text-onDark'
                    : 'border border-border bg-background text-text-primary hover:bg-primary-light'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-36 w-full rounded-card" />
          <Skeleton className="h-36 w-full rounded-card" />
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState
          title="Отзывов в этой категории нет"
          description="Все отзывы из выбранной очереди уже обработаны."
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="rounded-card border border-border bg-surface p-6 shadow-card"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link
                    to={`/services/${review.service.slug}`}
                    className="text-lg font-bold text-text-primary hover:text-primary"
                  >
                    {review.service.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    Автор: <strong className="text-text-primary">{review.author.name}</strong> ({review.author.email}) ·{' '}
                    {formatDateTime(review.created_at)}
                  </p>
                </div>
                <ReviewStatusBadge status={review.status} />
              </div>

              <div className="mt-3">
                <StarRating value={review.rating} />
              </div>

              <p className="mt-3 text-sm leading-relaxed text-text-primary">{review.text}</p>

              {review.status === 'rejected' && review.rejection_reason && (
                <div className="mt-3 rounded-control border border-error/30 bg-error-bg px-4 py-2.5 text-xs text-red-800">
                  <span className="font-semibold">Причина отклонения:</span>{' '}
                  {review.rejection_reason}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-border pt-4">
                {review.status !== 'published' && (
                  <Button
                    variant="primary"
                    size="sm"
                    isLoading={publishMutation.isPending}
                    onClick={() => publishMutation.mutate(review.id)}
                    leftIcon={<Check className="h-4 w-4" />}
                  >
                    Опубликовать
                  </Button>
                )}
                {review.status !== 'rejected' && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      setRejectTarget(review)
                      setRejectionReason(review.rejection_reason || '')
                      setRejectError('')
                    }}
                    leftIcon={<X className="h-4 w-4" />}
                  >
                    Отклонить
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Pagination
        currentPage={page}
        totalCount={totalCount}
        pageSize={12}
        onPageChange={(newPage) => {
          const next = new URLSearchParams(searchParams)
          next.set('page', String(newPage))
          setSearchParams(next)
        }}
      />

      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Отклонить отзыв"
        footer={
          <>
            <Button variant="ghost" onClick={() => setRejectTarget(null)}>
              Отмена
            </Button>
            <Button
              variant="danger"
              isLoading={rejectMutation.isPending}
              onClick={handleRejectSubmit}
            >
              Отклонить отзыв
            </Button>
          </>
        }
      >
        <Textarea
          label="Причина отклонения"
          placeholder="Укажите причину, чтобы клиент мог скорректировать отзыв..."
          rows={3}
          value={rejectionReason}
          error={rejectError}
          onChange={(e) => {
            setRejectionReason(e.target.value)
            if (rejectError) setRejectError('')
          }}
        />
      </Modal>
    </div>
  )
}
