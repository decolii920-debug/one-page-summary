import { useToastStore, type ToastVariant } from '../../store/toastStore'

const VARIANT_STYLES: Record<ToastVariant, string> = {
  success: 'bg-emerald-600 text-white dark:bg-emerald-500',
  error: 'bg-red-600 text-white dark:bg-red-500',
  info: 'bg-slate-800 text-white dark:bg-slate-700',
}

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts)
  const remove = useToastStore((s) => s.remove)

  return (
    <div
      role="region"
      aria-live="polite"
      aria-label="알림"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-xs flex-col gap-2"
    >
      {toasts.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => remove(t.id)}
          aria-label={`알림 닫기: ${t.message}`}
          className={[
            'pointer-events-auto rounded-md px-4 py-2 text-left text-sm shadow-lg transition-opacity',
            'hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60',
            VARIANT_STYLES[t.variant],
          ].join(' ')}
        >
          {t.message}
        </button>
      ))}
    </div>
  )
}
