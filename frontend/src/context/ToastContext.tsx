import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react'
import { useCallback, useState, type ReactNode } from 'react'
import { ToastContext, type ToastType } from './toastContextValue'

interface ToastItem {
  id: number
  type: ToastType
  message: string
}

const TOAST_STYLES: Record<ToastType, { box: string; icon: typeof CheckCircle2 }> = {
  success: { box: 'border-success/30 bg-success-bg text-emerald-900', icon: CheckCircle2 },
  error: { box: 'border-error/30 bg-error-bg text-red-900', icon: AlertCircle },
  info: { box: 'border-info/30 bg-info-bg text-blue-900', icon: Info },
  warning: { box: 'border-warning/30 bg-warning-bg text-amber-900', icon: AlertTriangle },
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      const id = Date.now() + Math.floor(Math.random() * 1000)
      setToasts((prev) => [...prev, { id, type, message }])
      window.setTimeout(() => removeToast(id), 4500)
    },
    [removeToast],
  )

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-[60] flex max-w-sm flex-col gap-2.5"
      >
        {toasts.map((toast) => {
          const style = TOAST_STYLES[toast.type]
          const Icon = style.icon
          return (
            <div
              key={toast.id}
              className={`flex items-start gap-3 rounded-control border px-4 py-3 text-sm font-medium shadow-card-hover ${style.box}`}
            >
              <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="flex-1">{toast.message}</span>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Закрыть уведомление"
                className="rounded p-0.5 opacity-70 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
