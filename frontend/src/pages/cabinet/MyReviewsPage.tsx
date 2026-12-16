import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Edit2, Star, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { reviewsApi } from '../../api/reviews'
import { ReviewForm } from '../../components/reviews/ReviewForm'
import { ReviewStatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { EmptyState, Skeleton } from '../../components/ui/Common'
import { ConfirmModal, Modal } from '../../components/ui/Modal'
import { StarRating } from '../../components/ui/StarRating'
import { useToast } from '../../hooks/useToast'
import type { MyReview } from '../../types'
import { formatDate, getApiErrorMessage } from '../../utils/format'

export function MyReviewsPage() {
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  const [editingReview, setEditingReview] = useState<MyReview | null>(null)
  const [editError, setEditError] = useState('')
  const [deletingReview, setDeletingReview] = useState<MyReview | null>(null)

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['my-reviews'],
    queryFn: reviewsApi.getMyReviews,
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, rating, text }: { id: number; rating: number; text: string }) =>
      reviewsApi.updateReview(id, { rating, text }),
    onSuccess: () => {
      setEditError('')
      setEditingReview(null)
      showToast('Отзыв обновлён и отправлен на модерацию', 'success')
      void queryClient.invalidateQueries({ queryKey: ['my-reviews'] })
    },
    onError: (err) => {
      const msg = getApiErrorMessage(err, 'Не удалось обновить отзыв.')
      setEditError(msg)
      showToast(msg, 'error')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => reviewsApi.deleteReview(id),
    onSuccess: () => {
      setDeletingReview(null)
      showToast('Отзыв удалён', 'success')
      void queryClient.invalidateQueries({ queryKey: ['my-reviews'] })
      void queryClient.invalidateQueries({ queryKey: ['services'] })
      void queryClient.invalidateQueries({ queryKey: ['service'] })
    },
    onError: (err) => {
      showToast(getApiErrorMessage(err, 'Не удалось удалить отзыв.'), 'error')
    },
  })

  return (
    <div className="space-y-6">
      <div className="rounded-card border border-border bg-surface p-6 shadow-card">
        <h1 className="text-2xl font-bold text-text-primary">Мои отзывы</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Отзывы можно редактировать, пока они не опубликованы модератором.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-36 w-full rounded-card" />
          <Skeleton className="h-36 w-full rounded-card" />
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState
          title="У вас пока нет отзывов"
          description="Выберите услугу в каталоге и поделитесь впечатлениями после визита."
          icon={<Star className="h-8 w-8" />}
          action={
            <Link to="/catalog">
              <Button variant="primary">Перейти в каталог</Button>
            </Link>
          }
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
                    className="text-lg font-bold text-text-primary transition-colors hover:text-primary"
                  >
                    {review.service.name}
                  </Link>
                  <p className="text-xs text-text-secondary">{review.service.category_name}</p>
                </div>
                <ReviewStatusBadge status={review.status} />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <StarRating value={review.rating} />
                <span className="text-xs text-text-secondary">{formatDate(review.created_at)}</span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-text-primary">{review.text}</p>

              {review.status === 'rejected' && review.rejection_reason && (
                <div className="mt-3 rounded-control border border-error/30 bg-error-bg px-4 py-2.5 text-xs text-red-800">
                  <span className="font-semibold">Причина отклонения:</span>{' '}
                  {review.rejection_reason}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                {review.status !== 'published' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setEditError('')
                      setEditingReview(review)
                    }}
                    leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                  >
                    Редактировать
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-error hover:bg-error-bg/60"
                  onClick={() => setDeletingReview(review)}
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                >
                  Удалить
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(editingReview)}
        onClose={() => setEditingReview(null)}
        title="Редактировать отзыв"
      >
        {editingReview && (
          <ReviewForm
            key={editingReview.id}
            initialValues={{ rating: editingReview.rating, text: editingReview.text }}
            submitLabel="Сохранить изменения"
            isSubmitting={updateMutation.isPending}
            serverError={editError}
            onCancel={() => setEditingReview(null)}
            onSubmitValues={async (values) => {
              await updateMutation.mutateAsync({
                id: editingReview.id,
                rating: values.rating,
                text: values.text,
              })
            }}
          />
        )}
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deletingReview)}
        onClose={() => setDeletingReview(null)}
        onConfirm={() => {
          if (deletingReview) deleteMutation.mutate(deletingReview.id)
        }}
        title="Удалить отзыв?"
        description="Отзыв будет удалён без возможности восстановления."
        confirmText="Удалить"
        isLoading={deleteMutation.isPending}
      />
    </div>
  )
}
