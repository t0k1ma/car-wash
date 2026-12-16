import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, Mail, Phone, Play, User as UserIcon, XCircle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { inquiriesApi, type ManagerInquiryUpdatePayload } from '../../api/inquiries'
import { Badge, InquiryStatusBadge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Skeleton } from '../ui/Common'
import { Textarea } from '../ui/FormControls'
import { Modal } from '../ui/Modal'
import { useToast } from '../../hooks/useToast'
import { formatDateTime, getApiErrorMessage } from '../../utils/format'

interface ManagerInquiryModalProps {
  inquiryId: number | null
  onClose: () => void
}

export function ManagerInquiryModal({ inquiryId, onClose }: ManagerInquiryModalProps) {
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  const [staffReply, setStaffReply] = useState('')
  const [comment, setComment] = useState('')
  const [localError, setLocalError] = useState('')
  const [loadedForId, setLoadedForId] = useState<number | null>(null)

  const { data: inquiry, isLoading } = useQuery({
    queryKey: ['manager-inquiry', inquiryId],
    enabled: Boolean(inquiryId),
    queryFn: () => inquiriesApi.getManagerInquiryDetail(inquiryId!),
  })

  if (inquiry && inquiry.id !== loadedForId) {
    setLoadedForId(inquiry.id)
    setStaffReply(inquiry.staff_reply || '')
    setComment('')
    setLocalError('')
  }

  const updateMutation = useMutation({
    mutationFn: (payload: ManagerInquiryUpdatePayload) =>
      inquiriesApi.updateManagerInquiry(inquiryId!, payload),
    onSuccess: (updated) => {
      setLocalError('')
      setComment('')
      setStaffReply(updated.staff_reply || '')
      showToast('Обращение обновлено', 'success')
      void queryClient.invalidateQueries({ queryKey: ['manager-inquiry', inquiryId] })
      void queryClient.invalidateQueries({ queryKey: ['manager-inquiries'] })
      void queryClient.invalidateQueries({ queryKey: ['manager-stats'] })
    },
    onError: (err) => {
      const msg = getApiErrorMessage(err, 'Не удалось обновить обращение.')
      setLocalError(msg)
      showToast(msg, 'error')
    },
  })

  const handleTake = () => {
    setLocalError('')
    updateMutation.mutate({ action: 'take', comment: 'Принято в работу' })
  }

  const handleSaveReply = () => {
    setLocalError('')
    updateMutation.mutate({ staff_reply: staffReply })
  }

  const handleResolve = () => {
    setLocalError('')
    updateMutation.mutate({
      status: 'resolved',
      staff_reply: staffReply,
      comment: comment.trim() || 'Обращение решено',
    })
  }

  const handleReject = () => {
    if (comment.trim().length < 3) {
      setLocalError('Для отклонения обращения обязателен комментарий (минимум 3 символа).')
      return
    }
    setLocalError('')
    updateMutation.mutate({
      status: 'rejected',
      staff_reply: staffReply,
      comment: comment.trim(),
    })
  }

  const isClosed = inquiry?.status === 'resolved' || inquiry?.status === 'rejected'

  return (
    <Modal
      isOpen={Boolean(inquiryId)}
      onClose={onClose}
      title={inquiry ? `Обращение #${inquiry.id}` : 'Загрузка обращения'}
    >
      {isLoading || !inquiry ? (
        <div className="space-y-3">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <div className="max-h-[75vh] space-y-5 overflow-y-auto pr-1 text-text-primary">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral">{inquiry.inquiry_type_display}</Badge>
            <InquiryStatusBadge status={inquiry.status} />
            {inquiry.assigned_to && (
              <span className="text-xs text-text-secondary">
                Ответственный: <strong>{inquiry.assigned_to.name}</strong>
              </span>
            )}
          </div>

          <div>
            <h4 className="text-base font-bold">{inquiry.subject}</h4>
            <p className="mt-1 text-xs text-text-secondary">
              Создано: {formatDateTime(inquiry.created_at)}
              {inquiry.closed_at ? ` · Закрыто: ${formatDateTime(inquiry.closed_at)}` : ''}
            </p>
          </div>

          <div className="rounded-control border border-border bg-background/70 p-3.5 text-xs">
            <p className="mb-2 font-semibold uppercase tracking-wider text-text-secondary">
              Клиент
            </p>
            <div className="flex flex-wrap gap-4">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <UserIcon className="h-3.5 w-3.5 text-primary" />
                {inquiry.author.name}
              </span>
              <span className="inline-flex items-center gap-1.5 text-text-secondary">
                <Mail className="h-3.5 w-3.5 text-primary" />
                {inquiry.author.email}
              </span>
              {inquiry.author.phone && (
                <span className="inline-flex items-center gap-1.5 text-text-secondary">
                  <Phone className="h-3.5 w-3.5 text-primary" />
                  {inquiry.author.phone}
                </span>
              )}
            </div>
            {inquiry.service && (
              <p className="mt-2">
                Услуга:{' '}
                <Link
                  to={`/services/${inquiry.service.slug}`}
                  className="font-semibold text-primary hover:underline"
                >
                  {inquiry.service.name}
                </Link>
              </p>
            )}
          </div>

          <div className="rounded-control border border-border bg-surface p-3.5">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Сообщение клиента
            </p>
            <p className="whitespace-pre-line text-sm leading-relaxed">{inquiry.message}</p>
          </div>

          {localError && (
            <div
              className="rounded-control border border-error/30 bg-error-bg px-3.5 py-2.5 text-xs font-medium text-red-800"
              role="alert"
            >
              {localError}
            </div>
          )}

          {inquiry.status === 'new' && (
            <div className="rounded-control border border-info/30 bg-info-bg/50 p-4">
              <p className="mb-3 text-xs text-text-secondary">
                Чтобы ответить и сменить статус на «Решено» или «Отклонено», сначала возьмите обращение в работу.
              </p>
              <Button
                variant="primary"
                size="sm"
                isLoading={updateMutation.isPending}
                onClick={handleTake}
                leftIcon={<Play className="h-4 w-4" />}
              >
                Взять в работу
              </Button>
            </div>
          )}

          {inquiry.status === 'in_progress' && (
            <div className="space-y-3 rounded-control border border-border bg-background/50 p-4">
              <Textarea
                label="Ответ клиенту"
                rows={3}
                placeholder="Напишите ответ, который увидит клиент в личном кабинете..."
                value={staffReply}
                onChange={(e) => setStaffReply(e.target.value)}
              />
              <Textarea
                label="Комментарий к изменению статуса (обязателен при отклонении)"
                rows={2}
                placeholder="Укажите причину отклонения или заметку по решению..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  variant="secondary"
                  size="sm"
                  isLoading={updateMutation.isPending}
                  onClick={handleSaveReply}
                >
                  Сохранить ответ
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  isLoading={updateMutation.isPending}
                  onClick={handleResolve}
                  leftIcon={<CheckCircle2 className="h-4 w-4" />}
                >
                  Решено
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  isLoading={updateMutation.isPending}
                  onClick={handleReject}
                  leftIcon={<XCircle className="h-4 w-4" />}
                >
                  Отклонить
                </Button>
              </div>
            </div>
          )}

          {isClosed && inquiry.staff_reply && (
            <div className="rounded-control border border-primary/20 bg-primary-light/50 p-3.5">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-primary">
                Ответ сотрудника
              </p>
              <p className="whitespace-pre-line text-sm">{inquiry.staff_reply}</p>
            </div>
          )}

          {inquiry.status_logs.length > 0 && (
            <div className="border-t border-border pt-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-text-secondary">
                Журнал статусов
              </p>
              <ol className="space-y-2 border-l-2 border-primary-light pl-3.5 text-xs">
                {inquiry.status_logs.map((log) => (
                  <li key={log.id}>
                    <p className="font-semibold">
                      {log.old_status_display || log.old_status} → {log.new_status_display || log.new_status}
                      <span className="ml-2 font-normal text-text-secondary">
                        {formatDateTime(log.changed_at)}
                        {log.changed_by_name ? ` · ${log.changed_by_name}` : ''}
                      </span>
                    </p>
                    {log.comment && <p className="mt-0.5 text-text-secondary">{log.comment}</p>}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}
