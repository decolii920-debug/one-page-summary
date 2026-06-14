import { useMemo } from 'react'

import { filterTodos, useTodoStore } from '../../store/todoStore'
import { FilterBar } from './FilterBar'
import { ProgressBar } from './ProgressBar'
import { QuickAddInput } from './QuickAddInput'
import { TodoList } from './TodoList'

function isToday(iso: string): boolean {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return false
  const now = new Date()
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  )
}

export function TodoPanel() {
  const todos = useTodoStore((s) => s.todos)
  const filter = useTodoStore((s) => s.filter)
  const setFilter = useTodoStore((s) => s.setFilter)
  const addTodo = useTodoStore((s) => s.addTodo)
  const toggleTodo = useTodoStore((s) => s.toggleTodo)
  const deleteTodo = useTodoStore((s) => s.deleteTodo)
  const updateTodo = useTodoStore((s) => s.updateTodo)

  const filtered = useMemo(() => filterTodos(todos, filter), [todos, filter])

  const todays = useMemo(() => todos.filter((t) => isToday(t.createdAt)), [todos])
  const todaysDone = todays.filter((t) => t.done).length

  return (
    <section
      aria-label="할 일 패널"
      className="flex h-full w-full flex-col gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <ProgressBar
        label="오늘 완료 진행률"
        value={todaysDone}
        max={todays.length}
      />

      <FilterBar filter={filter} onChange={setFilter} />

      <div className="min-h-0 flex-1">
        <TodoList
          todos={filtered}
          onToggle={toggleTodo}
          onDelete={deleteTodo}
          onUpdate={updateTodo}
        />
      </div>

      <QuickAddInput onAdd={(input) => void addTodo(input)} />
    </section>
  )
}
