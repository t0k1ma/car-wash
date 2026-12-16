import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { reviewSchema, type ReviewFormValues } from '../../schemas/reviews'
import { Button } from '../ui/Button'
import { Textarea } from '../ui/FormControls'
import { StarRating } from '../ui/StarRating'

interface ReviewFormProps {
  initialValues?: ReviewFormValues
  submitLabel?: string
  isSubmitting?: boolean
  serverError?: string
  onSubmitValues: (values: ReviewFormValues) => Promise<void> | void
  onCancel?: () => void
}

export function ReviewForm({
  initialValues = { rating: 5, text: '' },
  submitLabel = 'Отправить отзыв',
  isSubmitting = false,
  serverError = '',
  onSubmitValues,
  onCancel,
}: ReviewFormProps) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: initialValues,
  })

  const textValue = useWatch({ control, name: 'text' }) || ''

  return (
    <form onSubmit={handleSubmit(onSubmitValues)} className="space-y-4" noValidate>
      {serverError && (
        <div
          className="rounded-control border border-error/30 bg-error-bg px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          {serverError}
        </div>
      )}

      <div>
        <span className="mb-1.5 block text-sm font-medium text-text-primary">Ваша оценка</span>
        <Controller
          control={control}
          name="rating"
          render={({ field }) => (
            <StarRating value={field.value} onChange={field.onChange} size="lg" />
          )}
        />
        {errors.rating?.message && (
          <p className="mt-1 text-xs font-medium text-error" role="alert">
            {errors.rating.message}
          </p>
        )}
      </div>

      <div>
        <Textarea
          label="Текст отзыва"
          placeholder="Расскажите о качестве мойки, сервисе и результате..."
          rows={4}
          maxLength={1000}
          error={errors.text?.message}
          {...register('text')}
        />
        <div className="mt-1 flex items-center justify-between text-xs text-text-secondary">
          <span>Минимум 10 символов</span>
          <span className={textValue.trim().length > 1000 ? 'text-error' : ''}>
            {textValue.length} / 1000
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel} disabled={isSubmitting}>
            Отмена
          </Button>
        )}
      </div>
    </form>
  )
}
