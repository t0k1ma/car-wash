import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Award, Clock, Droplets, MapPin, MessageSquare, Phone, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { catalogApi } from '../api/catalog'
import { ServiceCard } from '../components/catalog/ServiceCard'
import { Button } from '../components/ui/Button'
import { CategoryIcon, ServiceCardSkeleton, Skeleton } from '../components/ui/Common'
import { StarRating } from '../components/ui/StarRating'
import type { ServiceReview } from '../types'
import { formatDate } from '../utils/format'

interface HomeReviewItem extends ServiceReview {
  serviceName: string
  serviceSlug: string
}

const ADVANTAGES = [
  {
    icon: Droplets,
    title: 'Бережная химия',
    text: 'Используем pH-нейтральные составы и деминерализованную воду без вреда для ЛКП и хрома.',
  },
  {
    icon: Award,
    title: 'Опытные мастера',
    text: 'Команда сертифицированных детейлеров с опытом от 5 лет и контролем качества.',
  },
  {
    icon: ShieldCheck,
    title: 'Гарантия результата',
    text: 'Проверяем каждый автомобиль под инспекционным светом перед выдачей клиенту.',
  },
  {
    icon: Clock,
    title: 'Точно по времени',
    text: 'Прозрачная длительность процедур и удобная онлайн-запись без живых очередей.',
  },
]

export function HomePage() {
  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: catalogApi.getCategories,
  })

  const { data: popularData, isLoading: popularLoading } = useQuery({
    queryKey: ['services', 'popular-home'],
    queryFn: () => catalogApi.getServices({ is_popular: 'true', ordering: '-rating' }),
  })

  const popularServices = (popularData?.results || []).slice(0, 4)

  const { data: recentReviews = [], isLoading: reviewsLoading } = useQuery({
    queryKey: ['home-recent-reviews', popularServices.map((s) => s.slug).join(',')],
    enabled: popularServices.length > 0,
    queryFn: async () => {
      const top = popularServices.slice(0, 3)
      const responses = await Promise.all(
        top.map((srv) =>
          catalogApi.getServiceReviews(srv.slug, { ordering: '-created_at', page_size: 2 }),
        ),
      )
      const combined: HomeReviewItem[] = []
      responses.forEach((res, idx) => {
        res.results.forEach((rev) => {
          combined.push({
            ...rev,
            serviceName: top[idx].name,
            serviceSlug: top[idx].slug,
          })
        })
      })
      return combined
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 3)
    },
  })

  return (
    <div>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-container items-center gap-8 px-4 py-12 sm:px-6 md:grid-cols-12 md:py-16">
          <div className="md:col-span-7">
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              Студия автомойки и детейлинга · Москва
            </p>
            <h1 className="mt-3 font-heading text-text-primary">
              Чистота и уход за автомобилем без лишних ожиданий
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-text-secondary">
              Двухфазная мойка, химчистка салона, полировка и защитные покрытия. Фиксированные цены под класс автомобиля и честные отзывы клиентов.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/catalog">
                <Button variant="primary" size="lg" leftIcon={<ArrowRight className="h-5 w-5" />}>
                  Перейти в каталог
                </Button>
              </Link>
              <Link to="/inquiries/new">
                <Button variant="secondary" size="lg" leftIcon={<MessageSquare className="h-5 w-5" />}>
                  Оставить обращение
                </Button>
              </Link>
            </div>
          </div>

          <div className="rounded-card border border-navy bg-navy p-6 text-text-onDark shadow-card md:col-span-5 sm:p-7">
            <h2 className="text-lg font-bold text-text-onDark">График и контакты бокса</h2>
            <div className="mt-5 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Ежедневно, 08:00 — 22:00</p>
                  <p className="text-text-onDark/70">4 закрытых бокса, тёплая зона ожидания</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <p className="font-semibold">ул. Автозаводская, 23А</p>
                  <p className="text-text-onDark/70">Удобный заезд с Третьего кольца</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <p className="font-semibold">+7 (495) 123-45-67</p>
                  <p className="text-text-onDark/70">Быстрая запись и консультация</p>
                </div>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-center">
              <div>
                <p className="font-heading text-xl font-bold text-accent">18+</p>
                <p className="text-xs text-text-onDark/70">услуг</p>
              </div>
              <div>
                <p className="font-heading text-xl font-bold text-accent">5 лет</p>
                <p className="text-xs text-text-onDark/70">опыта</p>
              </div>
              <div>
                <p className="font-heading text-xl font-bold text-accent">4.9</p>
                <p className="text-xs text-text-onDark/70">рейтинг</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-container px-4 py-12 sm:px-6">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-text-primary">Категории услуг</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Выберите направление ухода за автомобилем
            </p>
          </div>
          <Link to="/catalog" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            Все услуги
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {categoriesLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Skeleton key={idx} className="h-40 w-full rounded-card" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/catalog?category=${cat.slug}`}
                className="group flex flex-col rounded-card border border-border bg-surface p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card-hover"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-control bg-primary-light text-primary transition-colors group-hover:bg-primary group-hover:text-text-onDark">
                  <CategoryIcon name={cat.icon} className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-text-primary group-hover:text-primary">
                  {cat.name}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-text-secondary">
                  {cat.description}
                </p>
                <span className="mt-auto pt-3 text-xs font-semibold text-primary">
                  Услуг: {cat.services_count}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-container px-4 py-6 sm:px-6">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-text-primary">Популярные услуги</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Выбор наших постоянных клиентов
            </p>
          </div>
          <Link to="/catalog?is_popular=true" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            Смотреть популярные
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {popularLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <ServiceCardSkeleton key={idx} />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {popularServices.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-container px-4 py-12 sm:px-6">
        <h2 className="text-text-primary">Наши стандарты работы</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Современное оборудование, чистые боксы и контроль каждого этапа
        </p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ADVANTAGES.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="rounded-card border border-border bg-surface p-6 shadow-card"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-control bg-primary-light text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-text-primary">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{item.text}</p>
              </div>
            )
          })}
        </div>
      </section>

      {(reviewsLoading || recentReviews.length > 0) && (
        <section className="mx-auto max-w-container px-4 py-6 sm:px-6">
          <div className="mb-7">
            <h2 className="text-text-primary">Последние отзывы</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Реальные впечатления автовладельцев после визита
            </p>
          </div>

          {reviewsLoading ? (
            <div className="grid gap-6 md:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <Skeleton key={idx} className="h-44 w-full rounded-card" />
              ))}
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {recentReviews.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col rounded-card border border-border bg-surface p-6 shadow-card"
                >
                  <div className="flex items-center justify-between gap-2">
                    <StarRating value={review.rating} />
                    <span className="text-xs text-text-secondary">{formatDate(review.created_at)}</span>
                  </div>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-text-primary">
                    «{review.text}»
                  </p>
                  <div className="mt-4 border-t border-border pt-3">
                    <p className="text-sm font-semibold text-text-primary">{review.author_name}</p>
                    <Link
                      to={`/services/${review.serviceSlug}`}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      {review.serviceName}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="mx-auto max-w-container px-4 py-12 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-card border border-navy bg-navy p-8 text-text-onDark shadow-card sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-xl">
            <h2 className="text-text-onDark">Остались вопросы? Напишите нам</h2>
            <p className="mt-2 text-sm leading-relaxed text-text-onDark/80">
              Поможем выбрать подходящую процедуру, сориентируем по стоимости и запишем на удобное время.
            </p>
          </div>
          <Link to="/inquiries/new" className="shrink-0">
            <Button variant="accent" size="lg" leftIcon={<MessageSquare className="h-5 w-5" />}>
              Оставить обращение
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
