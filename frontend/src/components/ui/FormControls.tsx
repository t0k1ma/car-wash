import { forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, id, className = '', ...props },
  ref,
) {
  const inputId = id || props.name
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-text-primary">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error)}
        className={`h-11 w-full rounded-control border bg-surface px-3.5 text-sm text-text-primary placeholder:text-text-secondary/70 transition-colors focus:outline-none focus:ring-2 ${
          error
            ? 'border-error focus:border-error focus:ring-error/25'
            : 'border-border focus:border-primary focus:ring-primary/20'
        } disabled:bg-background disabled:cursor-not-allowed ${className}`}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-xs font-medium text-error" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-text-secondary">{hint}</p>
      )}
    </div>
  )
})

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, id, className = '', ...props },
  ref,
) {
  const textareaId = id || props.name
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={textareaId} className="mb-1.5 block text-sm font-medium text-text-primary">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        aria-invalid={Boolean(error)}
        className={`min-h-[112px] w-full rounded-control border bg-surface p-3.5 text-sm text-text-primary placeholder:text-text-secondary/70 transition-colors focus:outline-none focus:ring-2 ${
          error
            ? 'border-error focus:border-error focus:ring-error/25'
            : 'border-border focus:border-primary focus:ring-primary/20'
        } disabled:bg-background disabled:cursor-not-allowed ${className}`}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-xs font-medium text-error" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-text-secondary">{hint}</p>
      )}
    </div>
  )
})

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, id, className = '', children, ...props },
  ref,
) {
  const selectId = id || props.name
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-text-primary">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={selectId}
        aria-invalid={Boolean(error)}
        className={`h-11 w-full rounded-control border bg-surface px-3 text-sm text-text-primary transition-colors focus:outline-none focus:ring-2 ${
          error
            ? 'border-error focus:border-error focus:ring-error/25'
            : 'border-border focus:border-primary focus:ring-primary/20'
        } disabled:bg-background disabled:cursor-not-allowed ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p className="mt-1 text-xs font-medium text-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
})
