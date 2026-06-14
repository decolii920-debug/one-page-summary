import type { Filter } from '../../types'

interface FilterBarProps {
  filter: Filter
  onChange: (filter: Filter) => void
}

const OPTIONS: ReadonlyArray<{ value: Filter; label: string }> = [
  { value: 'all', label: '전체' },
  { value: 'active', label: '미완료' },
  { value: 'done', label: '완료' },
  { value: 'high', label: '높음' },
  { value: 'mid', label: '보통' },
  { value: 'low', label: '낮음' },
]

export function FilterBar({ filter, onChange }: FilterBarProps) {
  return (
    <div
      role="group"
      aria-label="할 일 필터"
      className="flex flex-wrap gap-2"
    >
      {OPTIONS.map(({ value, label }) => {
        const active = filter === value
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(value)}
            className={[
              'rounded-full px-3 py-1 text-sm font-medium transition-colors',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400',
              active
                ? 'bg-violet-600 text-white shadow-sm hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-400'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700',
            ].join(' ')}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
