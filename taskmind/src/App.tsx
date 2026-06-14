import { useState } from 'react'

import { ChatPanel } from './components/ChatPanel'
import { ErrorBoundary, Toaster } from './components/shared'
import { TodoPanel } from './components/TodoPanel'
import { useTheme } from './hooks/useTheme'
import { useTodoStore } from './store/todoStore'

type MobileTab = 'todo' | 'chat'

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

function Logo() {
  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      <span className="grid h-8 w-8 place-items-center rounded-md bg-violet-600 text-sm font-bold text-white dark:bg-violet-500">
        T
      </span>
      <span className="text-lg font-semibold text-slate-900 dark:text-slate-100">
        TaskMind
      </span>
    </div>
  )
}

function HeaderProgress() {
  const todos = useTodoStore((s) => s.todos)
  const todays = todos.filter((t) => isToday(t.createdAt))
  const done = todays.filter((t) => t.done).length
  const total = todays.length
  const percent = total === 0 ? 0 : Math.round((done / total) * 100)

  return (
    <div
      aria-label={`오늘 진행률 ${done}/${total} (${percent}%)`}
      className="hidden items-center gap-2 sm:flex"
    >
      <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
        오늘 {done}/{total}
      </span>
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
      >
        <div
          className="h-full rounded-full bg-violet-600 transition-all duration-300 dark:bg-violet-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const isDark = theme === 'dark'
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
      aria-pressed={isDark}
      className="grid h-9 w-9 place-items-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:text-slate-300 dark:hover:bg-slate-800"
    >
      {isDark ? (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
          <path d="M12 4.5a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 12 4.5Zm0 11.25a3.75 3.75 0 1 0 0-7.5 3.75 3.75 0 0 0 0 7.5Zm6.364-9.864a.75.75 0 0 1 0 1.06l-1.06 1.061a.75.75 0 1 1-1.061-1.06l1.06-1.06a.75.75 0 0 1 1.061 0ZM18 12a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5A.75.75 0 0 1 18 12Zm-13.5 0a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5A.75.75 0 0 1 4.5 12Zm12.803 5.303a.75.75 0 0 1 1.061 0l1.06 1.061a.75.75 0 0 1-1.06 1.06l-1.061-1.06a.75.75 0 0 1 0-1.061ZM5.636 5.636a.75.75 0 0 1 1.06 0l1.061 1.06a.75.75 0 0 1-1.06 1.061L5.636 6.697a.75.75 0 0 1 0-1.06ZM12 18a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 12 18Zm-6.364-.697a.75.75 0 0 1 1.06 0l1.061 1.06a.75.75 0 1 1-1.06 1.061l-1.061-1.06a.75.75 0 0 1 0-1.061Z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
          <path d="M9.528 1.718a.75.75 0 0 1 .162.819A8.97 8.97 0 0 0 9 6a9 9 0 0 0 9 9 8.97 8.97 0 0 0 3.463-.69.75.75 0 0 1 .981.98 10.503 10.503 0 0 1-9.694 6.46c-5.799 0-10.5-4.7-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 0 1 .818.162Z" />
        </svg>
      )}
    </button>
  )
}

function MobileTabs({
  active,
  onChange,
}: {
  active: MobileTab
  onChange: (tab: MobileTab) => void
}) {
  return (
    <div
      role="tablist"
      aria-label="패널 전환"
      className="mb-4 grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-white p-1 md:hidden dark:border-slate-800 dark:bg-slate-900"
    >
      {([
        { id: 'todo', label: '할 일' },
        { id: 'chat', label: 'AI 채팅' },
      ] as const).map(({ id, label }) => {
        const isActive = active === id
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(id)}
            className={[
              'rounded-md px-3 py-2 text-sm font-medium transition-colors',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400',
              isActive
                ? 'bg-violet-600 text-white dark:bg-violet-500'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
            ].join(' ')}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

function App() {
  const [activeTab, setActiveTab] = useState<MobileTab>('todo')

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Logo />
          <div className="flex items-center gap-4">
            <HeaderProgress />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <MobileTabs active={activeTab} onChange={setActiveTab} />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-[2fr_3fr] md:items-stretch">
          <ErrorBoundary>
            <div className={activeTab === 'todo' ? 'block' : 'hidden md:block'}>
              <TodoPanel />
            </div>
          </ErrorBoundary>
          <ErrorBoundary>
            <div className={activeTab === 'chat' ? 'block' : 'hidden md:block'}>
              <ChatPanel />
            </div>
          </ErrorBoundary>
        </div>
      </main>

      <Toaster />
    </div>
  )
}

export default App
