import { Car, Clock, Droplets } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ServiceItem } from '../../types'
import { formatDuration, formatPrice, resolveMediaUrl } from '../../utils/format'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { StarRating } from '../ui/StarRating'

interface ServiceCardProps {
  service: ServiceItem
}

export function ServiceCard({ service }: ServiceCardProps) {
  const imageUrl = resolveMediaUrl(service.image)

  return (
    <article className="group flex flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover">
      <Link to={`/services/${service.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-primary-light">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={service.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-navy text-text-onDark/80">
            <Droplets className="h-12 w-12" aria-hidden="true" />
          </div>
        )}
        {service.is_popular && (
          <div className="absolute right-3 top-3">
            <Badge variant="accent">Популярное</Badge>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <Badge variant="primary">{service.category.name}</Badge>
          <span className="inline-flex items-center gap-1 text-xs text-text-secondary">
            <Car className="h-3.5 w-3.5" aria-hidden="true" />
            {service.car_class_display}
          </span>
        </div>

        <Link to={`/services/${service.slug}`} className="block">
          <h3 className="line-clamp-2 text-lg font-bold text-text-primary transition-colors group-hover:text-primary">
            {service.name}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 text-sm text-text-secondary">
          {service.short_description}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-1">
          <StarRating
            value={service.average_rating}
            showValue
            count={service.reviews_count}
          />
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary">
            <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            {formatDuration(service.duration_minutes)}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4 mt-4">
          <span className="font-heading text-xl font-bold text-text-primary">
            {formatPrice(service.price)}
          </span>
          <Link to={`/services/${service.slug}`}>
            <Button variant="secondary" size="sm">
              Подробнее
            </Button>
          </Link>
        </div>
      </div>
    </article>
  )
}
