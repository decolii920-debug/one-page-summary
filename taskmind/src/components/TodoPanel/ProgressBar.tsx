interface ProgressBarProps {
  value: number
  max: number
  label?: string
}

export function ProgressBar({ value, max, label }: ProgressBarProps) {
  const safeMax = Math.max(0, Math.floor(max))
  const safeValue = Math.min(Math.max(0, Math.floor(value)), safeMax)
  const percent = safeMax === 0 ? 0 : Math.round((safeValue / safeMax) * 100)

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between">
        {label ? (
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {label}
          </span>
        ) : (
          <span />
        )}
        <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {safeValue}/{safeMax}
          <span className="ml-1 text-slate-400 dark:text-slate-500">({percent}%)</span>
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label ?? '진행률'}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
      >
        <div
          className="h-full rounded-full bg-violet-600 transition-all duration-300 ease-out dark:bg-violet-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
