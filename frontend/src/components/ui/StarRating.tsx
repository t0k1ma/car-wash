import { Star } from 'lucide-react'
import { useState } from 'react'

interface StarRatingProps {
  value: number
  onChange?: (rating: number) => void
  size?: 'sm' | 'md' | 'lg'
  showValue?: boolean
  count?: number
}

const STAR_SIZES = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
}

export function StarRating({
  value,
  onChange,
  size = 'sm',
  showValue = false,
  count,
}: StarRatingProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null)
  const interactive = typeof onChange === 'function'
  const activeValue = hoverValue ?? value

  return (
    <div className="inline-flex items-center gap-1.5">
      <div
        className="inline-flex items-center gap-0.5"
        role={interactive ? 'radiogroup' : undefined}
        aria-label={interactive ? 'Оценка от 1 до 5 звёзд' : `Рейтинг ${value} из 5`}
        onMouseLeave={() => interactive && setHoverValue(null)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.round(activeValue)
          if (interactive) {
            return (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={value === star}
                aria-label={`${star} звёзд`}
                onMouseEnter={() => setHoverValue(star)}
                onClick={() => onChange(star)}
                className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Star
                  className={`${STAR_SIZES[size]} transition-colors ${
                    filled ? 'fill-rating text-rating' : 'fill-transparent text-border'
                  }`}
                />
              </button>
            )
          }

          return (
            <Star
              key={star}
              aria-hidden="true"
              className={`${STAR_SIZES[size]} ${
                filled ? 'fill-rating text-rating' : 'fill-transparent text-border'
              }`}
            />
          )
        })}
      </div>
      {showValue && (
        <span className="text-sm font-semibold text-text-primary">
          {value > 0 ? value.toFixed(1) : '0.0'}
        </span>
      )}
      {typeof count === 'number' && (
        <span className="text-sm text-text-secondary">({count})</span>
      )}
    </div>
  )
}
