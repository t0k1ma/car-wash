import { useQuery } from '@tanstack/react-query'
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { catalogApi } from '../api/catalog'
import { CatalogFilters, type CatalogFilterValues } from '../components/catalog/CatalogFilters'
import { ServiceCard } from '../components/catalog/ServiceCard'
import { Button } from '../components/ui/Button'
import { Breadcrumbs, EmptyState, Pagination, ServiceCardSkeleton } from '../components/ui/Common'
import { Select } from '../components/ui/FormControls'
import { useDebounce } from '../hooks/useDebounce'

const SORT_OPTIONS = [
  { value: '-popular', label: 'По популярности' },
  { value: 'price', label: 'Цена: по возрастанию' },
  { value: '-price', label: 'Цена: по убыванию' },
  { value: '-rating', label: 'По рейтингу' },
  { value: 'duration', label: 'По длительности' },
]

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const urlSearch = searchParams.get('search') || ''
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
    if (debouncedSearch.trim()) {
      next.set('search', debouncedSearch.trim())
    } else {
      next.delete('search')
    }
    next.set('page', '1')
    setSearchParams(next)
  }, [debouncedSearch, urlSearch, searchParams, setSearchParams])

  const filterValues = useMemo<CatalogFilterValues>(() => {
    const catParam = searchParams.get('category') || ''
    return {
      categories: catParam
        ? catParam
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      priceMin: searchParams.get('price_min') || '',
      priceMax: searchParams.get('price_max') || '',
      duration: searchParams.get('duration') || '',
      carClass: searchParams.get('car_class') || '',
      minRating: searchParams.get('min_rating') || '',
      isPopular: searchParams.get('is_popular') === 'true',
    }
  }, [searchParams])

  const ordering = searchParams.get('ordering') || '-popular'
  const page = Math.max(1, Number(searchParams.get('page') || 1) || 1)

  const { data: categoriesList = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: catalogApi.getCategories,
  })

  const queryParams = useMemo(
    () => ({
      category: filterValues.categories.join(','),
      price_min: filterValues.priceMin,
      price_max: filterValues.priceMax,
      duration: filterValues.duration,
      car_class: filterValues.carClass,
      min_rating: filterValues.minRating,
      is_popular: filterValues.isPopular ? 'true' : '',
      search: urlSearch,
      ordering,
      page,
    }),
    [filterValues, urlSearch, ordering, page],
  )

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['services', queryParams],
    queryFn: () => catalogApi.getServices(queryParams),
  })

  const updateFilters = (patch: Partial<CatalogFilterValues>) => {
    const merged: CatalogFilterValues = { ...filterValues, ...patch }
    const next = new URLSearchParams(searchParams)

    if (merged.categories.length > 0) {
      next.set('category', merged.categories.join(','))
    } else {
      next.delete('category')
    }

    if (merged.priceMin) next.set('price_min', merged.priceMin)
    else next.delete('price_min')

    if (merged.priceMax) next.set('price_max', merged.priceMax)
    else next.delete('price_max')

    if (merged.duration) next.set('duration', merged.duration)
    else next.delete('duration')

    if (merged.carClass) next.set('car_class', merged.carClass)
    else next.delete('car_class')

    if (merged.minRating) next.set('min_rating', merged.minRating)
    else next.delete('min_rating')

    if (merged.isPopular) next.set('is_popular', 'true')
    else next.delete('is_popular')

    next.set('page', '1')
    setSearchParams(next)
  }

  const handleOrderingChange = (value: string) => {
    const next = new URLSearchParams(searchParams)
    next.set('ordering', value)
    next.set('page', '1')
    setSearchParams(next)
  }

  const handlePageChange = (newPage: number) => {
    const next = new URLSearchParams(searchParams)
    next.set('page', String(newPage))
    setSearchParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleReset = () => {
    setSearchInput('')
    setSearchParams(new URLSearchParams())
  }

  const services = data?.results || []
  const totalCount = data?.count || 0

  return (
    <div className="mx-auto max-w-container px-4 py-8 sm:px-6">
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Каталог' }]} />

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-text-primary">Каталог услуг</h1>
          <p className="mt-1.5 text-sm text-text-secondary">
            Найдено услуг: <span className="font-semibold text-text-primary">{totalCount}</span>
            {isFetching && !isLoading && ' · обновление...'}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Поиск по названию и описанию..."
              aria-label="Поиск услуг"
              className="h-11 w-full rounded-control border border-border bg-surface pl-10 pr-3.5 text-sm text-text-primary placeholder:text-text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <div className="w-full sm:w-52">
              <Select
                aria-label="Сортировка услуг"
                value={ordering}
                onChange={(e) => handleOrderingChange(e.target.value)}
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </Select>
            </div>

            <Button
              variant="secondary"
              className="shrink-0 lg:hidden"
              onClick={() => setMobileFiltersOpen(true)}
              leftIcon={<SlidersHorizontal className="h-4 w-4" />}
            >
              Фильтры
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        <aside className="hidden w-72 shrink-0 lg:block">
          <div className="sticky top-24 rounded-card border border-border bg-surface p-6 shadow-card">
            <CatalogFilters
              categoriesList={categoriesList}
              values={filterValues}
              onChange={updateFilters}
              onReset={handleReset}
            />
          </div>
        </aside>

        {mobileFiltersOpen && (
          <div
            className="fixed inset-0 z-50 flex bg-navy/50 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Фильтры каталога"
            onClick={() => setMobileFiltersOpen(false)}
          >
            <div
              className="h-full w-full max-w-xs overflow-y-auto bg-surface p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <CatalogFilters
                categoriesList={categoriesList}
                values={filterValues}
                onChange={updateFilters}
                onReset={handleReset}
                isMobile
                onCloseMobile={() => setMobileFiltersOpen(false)}
              />
            </div>
          </div>
        )}

        <div className="min-w-0 flex-1">
          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ServiceCardSkeleton key={idx} />
              ))}
            </div>
          ) : services.length === 0 ? (
            <EmptyState
              title="Ничего не найдено"
              description="Попробуйте изменить параметры поиска или сбросить фильтры, чтобы увидеть все доступные услуги."
              action={
                <Button
                  variant="primary"
                  onClick={handleReset}
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                >
                  Сбросить фильтры
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {services.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>
              <Pagination
                currentPage={page}
                totalCount={totalCount}
                pageSize={12}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
