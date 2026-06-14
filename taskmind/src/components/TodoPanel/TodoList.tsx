import { useVirtualizer } from '@tanstack/react-virtual'
import { useRef } from 'react'

import type { Todo, TodoUpdate } from '../../types'
import { TodoItem } from './TodoItem'

interface TodoListProps {
  todos: Todo[]
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, changes: TodoUpdate) => void
  emptyMessage?: string
}

const VIRTUALIZE_THRESHOLD = 100
const ESTIMATED_ROW = 60
const VIRTUAL_VIEWPORT_PX = 480

function VirtualList({
  todos,
  onToggle,
  onDelete,
  onUpdate,
}: Omit<TodoListProps, 'emptyMessage'>) {
  const parentRef = useRef<HTMLDivElement>(null)
  const virtualizer = useVirtualizer({
    count: todos.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ESTIMATED_ROW,
    overscan: 8,
  })

  return (
    <div
      ref={parentRef}
      aria-label="할 일 목록 (가상 스크롤)"
      className="overflow-y-auto"
      style={{ height: VIRTUAL_VIEWPORT_PX }}
    >
      <div
        role="list"
        className="relative w-full"
        style={{ height: virtualizer.getTotalSize() }}
      >
        {virtualizer.getVirtualItems().map((row) => {
          const todo = todos[row.index]
          return (
            <div
              key={todo.id}
              className="absolute left-0 top-0 w-full pb-2"
              style={{
                transform: `translateY(${row.start}px)`,
              }}
            >
              <TodoItem
                todo={todo}
                onToggle={onToggle}
                onDelete={onDelete}
                onUpdate={onUpdate}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function TodoList({
  todos,
  onToggle,
  onDelete,
  onUpdate,
  emptyMessage = '표시할 할 일이 없어요. 아래에서 새 할 일을 추가해보세요.',
}: TodoListProps) {
  if (todos.length === 0) {
    return (
      <div
        role="status"
        className="flex flex-col items-center justify-center rounded-md border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center dark:border-slate-700 dark:bg-slate-900/50"
      >
        <p className="text-sm text-slate-500 dark:text-slate-400">{emptyMessage}</p>
      </div>
    )
  }

  if (todos.length >= VIRTUALIZE_THRESHOLD) {
    return (
      <VirtualList
        todos={todos}
        onToggle={onToggle}
        onDelete={onDelete}
        onUpdate={onUpdate}
      />
    )
  }

  return (
    <div role="list" aria-label="할 일 목록" className="flex flex-col gap-2">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
          onUpdate={onUpdate}
        />
      ))}
    </div>
  )
}
