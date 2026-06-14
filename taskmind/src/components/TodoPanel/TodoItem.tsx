import { memo, useEffect, useRef, useState } from 'react'

import type { Category, Priority, Todo, TodoUpdate } from '../../types'

interface TodoItemProps {
  todo: Todo
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, changes: TodoUpdate) => void
}

const PRIORITY_LABEL: Record<Priority, string> = {
  high: '높음',
  mid: '보통',
  low: '낮음',
}

const PRIORITY_BADGE: Record<Priority, string> = {
  high: 'bg-red-100 text-red-700 ring-1 ring-red-200 dark:bg-red-500/15 dark:text-red-300 dark:ring-red-500/30',
  mid: 'bg-orange-100 text-orange-700 ring-1 ring-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-500/30',
  low: 'bg-green-100 text-green-700 ring-1 ring-green-200 dark:bg-green-500/15 dark:text-green-300 dark:ring-green-500/30',
}

const CATEGORY_LABEL: Record<Category, string> = {
  work: '업무',
  personal: '개인',
  study: '학습',
  health: '건강',
  other: '기타',
}

function TodoItemImpl({ todo, onToggle, onDelete, onUpdate }: TodoItemProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(todo.text)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [editing])

  useEffect(() => {
    if (!editing) setDraft(todo.text)
  }, [editing, todo.text])

  const commit = () => {
    const next = draft.trim()
    if (next.length > 0 && next !== todo.text) {
      onUpdate(todo.id, { text: next })
    }
    setEditing(false)
  }

  const cancel = () => {
    setDraft(todo.text)
    setEditing(false)
  }

  return (
    <div
      role="listitem"
      className="group flex items-center gap-3 rounded-md border border-slate-200 bg-white p-3 transition-shadow hover:shadow-sm dark:border-slate-700 dark:bg-slate-800/60"
    >
      <input
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo.id)}
        aria-label={`${todo.text} 완료 표시`}
        className="h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-violet-600 focus:ring-2 focus:ring-violet-400 dark:border-slate-600 dark:bg-slate-700"
      />

      {editing ? (
        <input
          ref={inputRef}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              commit()
            } else if (e.key === 'Escape') {
              e.preventDefault()
              cancel()
            }
          }}
          aria-label="할 일 텍스트 편집"
          className="min-w-0 flex-1 rounded border border-violet-300 bg-violet-50 px-2 py-1 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-violet-400 dark:border-violet-700 dark:bg-violet-950/40 dark:text-slate-100"
        />
      ) : (
        <button
          type="button"
          onDoubleClick={() => setEditing(true)}
          onKeyDown={(e) => {
            if (e.key === 'F2' || (e.key === 'Enter' && e.altKey)) {
              e.preventDefault()
              setEditing(true)
            }
          }}
          aria-label={`${todo.text} (더블클릭하여 편집)`}
          className={[
            'min-w-0 flex-1 cursor-text truncate rounded text-left text-sm transition-colors duration-200',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400',
            todo.done
              ? 'text-slate-400 line-through dark:text-slate-500'
              : 'text-slate-800 dark:text-slate-100',
          ].join(' ')}
        >
          {todo.text}
        </button>
      )}

      <span
        aria-label={`우선순위 ${PRIORITY_LABEL[todo.priority]}`}
        className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${PRIORITY_BADGE[todo.priority]}`}
      >
        {PRIORITY_LABEL[todo.priority]}
      </span>

      <span
        aria-label={`카테고리 ${CATEGORY_LABEL[todo.category]}`}
        className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-700 dark:text-slate-300"
      >
        {CATEGORY_LABEL[todo.category]}
      </span>

      <button
        type="button"
        onClick={() => onDelete(todo.id)}
        aria-label={`${todo.text} 삭제`}
        className={[
          'shrink-0 rounded p-1 text-slate-400 transition-opacity',
          'opacity-0 group-hover:opacity-100 focus-visible:opacity-100',
          'hover:bg-red-50 hover:text-red-600',
          'dark:text-slate-500 dark:hover:bg-red-950/40 dark:hover:text-red-400',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400',
        ].join(' ')}
      >
        <svg
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
          className="h-4 w-4"
        >
          <path
            fillRule="evenodd"
            d="M8.75 1a.75.75 0 0 0-.75.75V2.5H4a.75.75 0 0 0 0 1.5h.553l.84 11.768A2 2 0 0 0 7.387 17.5h5.226a2 2 0 0 0 1.994-1.732L15.447 4H16a.75.75 0 0 0 0-1.5h-4V1.75A.75.75 0 0 0 11.25 1h-2.5ZM8 7.5a.75.75 0 0 1 .75.75v5a.75.75 0 0 1-1.5 0v-5A.75.75 0 0 1 8 7.5Zm4.75.75a.75.75 0 0 0-1.5 0v5a.75.75 0 0 0 1.5 0v-5Z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </div>
  )
}

export const TodoItem = memo(TodoItemImpl)
