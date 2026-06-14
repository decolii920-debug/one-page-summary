import { useState } from 'react'

import type { AddPayload, Category, Priority } from '../../types'

interface QuickAddInputProps {
  onAdd: (input: AddPayload) => void
}

const PRIORITIES: ReadonlyArray<{ value: Priority; label: string }> = [
  { value: 'high', label: '높음' },
  { value: 'mid', label: '보통' },
  { value: 'low', label: '낮음' },
]

const CATEGORIES: ReadonlyArray<{ value: Category; label: string }> = [
  { value: 'work', label: '업무' },
  { value: 'personal', label: '개인' },
  { value: 'study', label: '학습' },
  { value: 'health', label: '건강' },
  { value: 'other', label: '기타' },
]

const SELECT_CLASS = [
  'rounded-md border border-slate-200 bg-white px-2 py-2 text-sm text-slate-700',
  'focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100',
  'dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
  'dark:focus:border-violet-500 dark:focus:ring-violet-900/40',
].join(' ')

export function QuickAddInput({ onAdd }: QuickAddInputProps) {
  const [text, setText] = useState('')
  const [priority, setPriority] = useState<Priority>('mid')
  const [category, setCategory] = useState<Category>('other')

  const trimmed = text.trim()
  const disabled = trimmed.length === 0

  const submit = () => {
    if (disabled) return
    onAdd({ text: trimmed, priority, category })
    setText('')
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      aria-label="새 할 일 추가"
      className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-800/60"
    >
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="할 일을 입력하고 Enter…"
        aria-label="할 일 내용"
        className={[
          'min-w-0 flex-1 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800',
          'outline-none placeholder:text-slate-400',
          'focus:border-violet-400 focus:bg-white focus:ring-2 focus:ring-violet-100',
          'dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500',
          'dark:focus:border-violet-500 dark:focus:bg-slate-900 dark:focus:ring-violet-900/40',
        ].join(' ')}
      />

      <div className="flex flex-wrap gap-2">
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
          aria-label="우선순위 선택"
          className={SELECT_CLASS}
        >
          {PRIORITIES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as Category)}
          aria-label="카테고리 선택"
          className={SELECT_CLASS}
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={disabled}
          className={[
            'rounded-md bg-violet-600 px-4 py-2 text-sm font-medium text-white transition-colors',
            'hover:bg-violet-700',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400',
            'disabled:cursor-not-allowed disabled:bg-violet-300',
            'dark:bg-violet-500 dark:hover:bg-violet-400 dark:disabled:bg-violet-900/40 dark:disabled:text-slate-500',
          ].join(' ')}
        >
          추가
        </button>
      </div>
    </form>
  )
}
