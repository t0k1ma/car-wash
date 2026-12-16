import { RotateCcw, X } from 'lucide-react'
import type { ServiceCategory } from '../../types'
import { formatPrice } from '../../utils/format'
import { Button } from '../ui/Button'
import { Input } from '../ui/FormControls'

export interface CatalogFilterValues {
  categories: string[]
  priceMin: string
  priceMax: string
  duration: string
  carClass: string
  minRating: string
  isPopular: boolean
}

interface CatalogFiltersProps {
  categoriesList: ServiceCategory[]
  values: CatalogFilterValues
  onChange: (patch: Partial<CatalogFilterValues>) => void
  onReset: () => void
  isMobile?: boolean
  onCloseMobile?: () => void
}

const DURATION_OPTIONS = [
  { value: '', label: 'Любая' },
  { value: 'short', label: 'До 30 мин' },
  { value: 'medium', label: '30–60 мин' },
  { value: 'long', label: '60+ мин' },
]

const CAR_CLASS_OPTIONS = [
  { value: '', label: 'Все классы' },
  { value: 'sedan', label: 'Седан' },
  { value: 'suv', label: 'Внедорожник / Кроссовер' },
  { value: 'van', label: 'Минивэн' },
  { value: 'any', label: 'Универсальная' },
]

const RATING_OPTIONS = [
  { value: '', label: 'Любой' },
  { value: '3', label: 'от 3.0 ★' },
  { value: '4', label: 'от 4.0 ★' },
  { value: '4.5', label: 'от 4.5 ★' },
]

export function CatalogFilters({
  categoriesList,
  values,
  onChange,
  onReset,
  isMobile = false,
  onCloseMobile,
}: CatalogFiltersProps) {
  const toggleCategory = (slug: string) => {
    const exists = values.categories.includes(slug)
    const next = exists
      ? values.categories.filter((c) => c !== slug)
      : [...values.categories, slug]
    onChange({ categories: next })
  }

  const sliderMax = Number(values.priceMax || 40000)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-text-primary">Фильтры</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Сбросить
          </button>
          {isMobile && onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Закрыть фильтры"
              className="rounded-control p-1 text-text-secondary hover:bg-background"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      <div>
        <p className="mb-2.5 text-sm font-semibold text-text-primary">Категория</p>
        <div className="space-y-2">
          {categoriesList.map((cat) => {
            const checked = values.categories.includes(cat.slug)
            return (
              <label
                key={cat.id}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-control px-2 py-1.5 text-sm transition-colors hover:bg-background"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategory(cat.slug)}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-accent"
                  />
                  <span className={checked ? 'font-medium text-primary' : 'text-text-primary'}>
                    {cat.name}
                  </span>
                </span>
                <span className="text-xs text-text-secondary">{cat.services_count}</span>
              </label>
            )
          })}
        </div>
      </div>

      <div className="border-t border-border pt-5">
        <div className="mb-2.5 flex items-center justify-between">
          <p className="text-sm font-semibold text-text-primary">Цена (₽)</p>
          <span className="text-xs text-text-secondary">
            до {formatPrice(sliderMax)}
          </span>
        </div>
        <input
          type="range"
          min={500}
          max={40000}
          step={500}
          value={Number.isNaN(sliderMax) ? 40000 : Math.min(40000, Math.max(500, sliderMax))}
          onChange={(e) => onChange({ priceMax: e.target.value })}
          aria-label="Максимальная цена"
          className="mb-3 w-full accent-primary"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <Input
            type="number"
            min={0}
            placeholder="От"
            aria-label="Цена от"
            value={values.priceMin}
            onChange={(e) => onChange({ priceMin: e.target.value })}
          />
          <Input
            type="number"
            min={0}
            placeholder="До"
            aria-label="Цена до"
            value={values.priceMax}
            onChange={(e) => onChange({ priceMax: e.target.value })}
          />
        </div>
      </div>

      <div className="border-t border-border pt-5">
        <p className="mb-2.5 text-sm font-semibold text-text-primary">Длительность</p>
        <div className="flex flex-wrap gap-2">
          {DURATION_OPTIONS.map((opt) => {
            const active = values.duration === opt.value
            return (
              <button
                key={opt.value || 'all'}
                type="button"
                onClick={() => onChange({ duration: opt.value })}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-primary text-text-onDark'
                    : 'border border-border bg-background text-text-primary hover:bg-primary-light'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="border-t border-border pt-5">
        <p className="mb-2.5 text-sm font-semibold text-text-primary">Класс автомобиля</p>
        <div className="space-y-1.5">
          {CAR_CLASS_OPTIONS.map((opt) => (
            <label
              key={opt.value || 'all'}
              className="flex cursor-pointer items-center gap-2.5 rounded-control px-2 py-1 text-sm hover:bg-background"
            >
              <input
                type="radio"
                name={isMobile ? 'car-class-mobile' : 'car-class-desktop'}
                checked={values.carClass === opt.value}
                onChange={() => onChange({ carClass: opt.value })}
                className="h-4 w-4 border-border text-primary focus:ring-accent"
              />
              <span className="text-text-primary">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="border-t border-border pt-5">
        <p className="mb-2.5 text-sm font-semibold text-text-primary">Минимальный рейтинг</p>
        <div className="flex flex-wrap gap-2">
          {RATING_OPTIONS.map((opt) => {
            const active = values.minRating === opt.value
            return (
              <button
                key={opt.value || 'any'}
                type="button"
                onClick={() => onChange({ minRating: opt.value })}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-primary text-text-onDark'
                    : 'border border-border bg-background text-text-primary hover:bg-primary-light'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="border-t border-border pt-5">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-text-primary">
          <input
            type="checkbox"
            checked={values.isPopular}
            onChange={(e) => onChange({ isPopular: e.target.checked })}
            className="h-4 w-4 rounded border-border text-primary focus:ring-accent"
          />
          <span>Только популярные</span>
        </label>
      </div>

      {isMobile && onCloseMobile && (
        <Button variant="primary" className="w-full" onClick={onCloseMobile}>
          Показать результаты
        </Button>
      )}
    </div>
  )
}
