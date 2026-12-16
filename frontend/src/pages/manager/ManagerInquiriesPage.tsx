import { useQuery } from '@tanstack/react-query'
import { Eye, RotateCcw, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { inquiriesApi } from '../../api/inquiries'
import { ManagerInquiryModal } from '../../components/inquiries/ManagerInquiryModal'
import { Badge, InquiryStatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { EmptyState, Pagination, Skeleton } from '../../components/ui/Common'
import { Input, Select } from '../../components/ui/FormControls'
import { useDebounce } from '../../hooks/useDebounce'
import type { InquiryStatus, InquiryType } from '../../types'
import { formatDateTime } from '../../utils/format'

export function ManagerInquiriesPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const statusFilter = (searchParams.get('status') || '') as InquiryStatus | ''
  const typeFilter = (searchParams.get('inquiry_type') || '') as InquiryType | ''
  const assignedFilter = searchParams.get('assigned_to') || ''
  const dateFrom = searchParams.get('date_from') || ''
  const dateTo = searchParams.get('date_to') || ''
  const urlSearch = searchParams.get('search') || ''
  const page = Math.max(1, Number(searchParams.get('page') || 1) || 1)
  const openParam = searchParams.get('open')

  const [selectedId, setSelectedId] = useState<number | null>(() =>
    openParam && Number(openParam) > 0 ? Number(openParam) : null,
  )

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

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    next.set('page', '1')
    setSearchParams(next)
  }

  const handleReset = () => {
    setSearchInput('')
    setSearchParams(new URLSearchParams())
  }

  const { data, isLoading } = useQuery({
    queryKey: [
      'manager-inquiries',
      statusFilter,
      typeFilter,
      assignedFilter,
      dateFrom,
      dateTo,
      urlSearch,
      page,
    ],
    queryFn: () =>
      inquiriesApi.getManagerInquiries({
        status: statusFilter,
        inquiry_type: typeFilter,
        assigned_to: assignedFilter,
        date_from: dateFrom,
        date_to: dateTo,
        search: urlSearch,
        page,
      }),
  })

  const inquiries = data?.results || []
  const totalCount = data?.count || 0

  return (
    <div className="space-y-6">
      <div className="rounded-card border border-border bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Обращения клиентов</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Всего найдено: <span className="font-semibold text-text-primary">{totalCount}</span>
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            leftIcon={<RotateCcw className="h-4 w-4" />}
          >
            Сбросить фильтры
          </Button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative sm:col-span-2">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Поиск по теме или клиенту..."
              aria-label="Поиск обращений"
              className="h-11 w-full rounded-control border border-border bg-surface pl-10 pr-3.5 text-sm text-text-primary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <Select
            aria-label="Фильтр по статусу"
            value={statusFilter}
            onChange={(e) => updateParam('status', e.target.value)}
          >
            <option value="">Все статусы</option>
            <option value="new">Новые</option>
            <option value="in_progress">В работе</option>
            <option value="resolved">Решено</option>
            <option value="rejected">Отклонено</option>
          </Select>

          <Select
            aria-label="Фильтр по типу"
            value={typeFilter}
            onChange={(e) => updateParam('inquiry_type', e.target.value)}
          >
            <option value="">Все типы</option>
            <option value="booking">Запись на услугу</option>
            <option value="question">Вопрос</option>
            <option value="complaint">Жалоба</option>
            <option value="suggestion">Предложение</option>
          </Select>

          <Select
            aria-label="Фильтр по ответственному"
            value={assignedFilter}
            onChange={(e) => updateParam('assigned_to', e.target.value)}
          >
            <option value="">Любой ответственный</option>
            <option value="me">Назначены на меня</option>
            <option value="unassigned">Не назначены</option>
          </Select>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:w-1/2">
          <Input
            type="date"
            aria-label="Дата с"
            value={dateFrom}
            onChange={(e) => updateParam('date_from', e.target.value)}
          />
          <Input
            type="date"
            aria-label="Дата по"
            value={dateTo}
            onChange={(e) => updateParam('date_to', e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-card" />
      ) : inquiries.length === 0 ? (
        <EmptyState
          title="Обращений не найдено"
          description="Попробуйте изменить параметры фильтрации."
          action={
            <Button variant="primary" onClick={handleReset}>
              Сбросить фильтры
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead className="border-b border-border bg-background text-xs font-semibold uppercase tracking-wider text-text-secondary">
                <tr>
                  <th className="px-4 py-3.5">#</th>
                  <th className="px-4 py-3.5">Тема и услуга</th>
                  <th className="px-4 py-3.5">Клиент</th>
                  <th className="px-4 py-3.5">Тип</th>
                  <th className="px-4 py-3.5">Статус</th>
                  <th className="px-4 py-3.5">Ответственный</th>
                  <th className="px-4 py-3.5">Дата</th>
                  <th className="px-4 py-3.5 text-right">Действие</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {inquiries.map((inq) => {
                  const isNew = inq.status === 'new'
                  return (
                    <tr
                      key={inq.id}
                      className={`transition-colors hover:bg-background/70 ${
                        isNew ? 'bg-info-bg/35' : ''
                      }`}
                    >
                      <td className="px-4 py-3.5 font-semibold text-text-secondary">
                        #{inq.id}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          {isNew && (
                            <span
                              className="h-2 w-2 shrink-0 rounded-full bg-info"
                              title="Новое обращение"
                            />
                          )}
                          <span className={isNew ? 'font-bold text-text-primary' : 'font-medium text-text-primary'}>
                            {inq.subject}
                          </span>
                        </div>
                        {inq.service && (
                          <p className="mt-0.5 text-xs text-text-secondary">{inq.service.name}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-text-primary">{inq.author.name}</p>
                        <p className="text-xs text-text-secondary">{inq.author.email}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="neutral">{inq.inquiry_type_display}</Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <InquiryStatusBadge status={inq.status} />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-text-secondary">
                        {inq.assigned_to ? inq.assigned_to.name : 'Не назначен'}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-text-secondary">
                        {formatDateTime(inq.created_at)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          variant={isNew ? 'primary' : 'secondary'}
                          size="sm"
                          onClick={() => setSelectedId(inq.id)}
                          leftIcon={<Eye className="h-3.5 w-3.5" />}
                        >
                          Открыть
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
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

      <ManagerInquiryModal
        inquiryId={selectedId}
        onClose={() => {
          setSelectedId(null)
          if (openParam) {
            const next = new URLSearchParams(searchParams)
            next.delete('open')
            setSearchParams(next)
          }
        }}
      />
    </div>
  )
}
