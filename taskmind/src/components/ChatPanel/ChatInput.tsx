import { useState } from 'react'

interface ChatInputProps {
  onSend: (text: string) => void
  disabled?: boolean
}

export function ChatInput({ onSend, disabled = false }: ChatInputProps) {
  const [text, setText] = useState('')
  const trimmed = text.trim()
  const canSend = trimmed.length > 0 && !disabled

  const submit = () => {
    if (!canSend) return
    onSend(trimmed)
    setText('')
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      aria-label="메시지 입력"
      className="flex items-end gap-2 rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-800/60"
    >
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            submit()
          }
        }}
        placeholder="메시지를 입력하세요. (Shift+Enter 줄바꿈)"
        aria-label="메시지 내용"
        rows={1}
        disabled={disabled}
        className={[
          'min-h-10 max-h-40 flex-1 resize-none rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800',
          'field-sizing-content',
          'outline-none placeholder:text-slate-400',
          'focus:border-violet-400 focus:bg-white focus:ring-2 focus:ring-violet-100',
          'disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400',
          'dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500',
          'dark:focus:border-violet-500 dark:focus:bg-slate-900 dark:focus:ring-violet-900/40',
          'dark:disabled:bg-slate-800 dark:disabled:text-slate-500',
        ].join(' ')}
      />
      <button
        type="submit"
        disabled={!canSend}
        aria-label="메시지 전송"
        className={[
          'shrink-0 rounded-md bg-violet-600 px-4 py-2 text-sm font-medium text-white transition-colors',
          'hover:bg-violet-700',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400',
          'disabled:cursor-not-allowed disabled:bg-violet-300',
          'dark:bg-violet-500 dark:hover:bg-violet-400 dark:disabled:bg-violet-900/40 dark:disabled:text-slate-500',
        ].join(' ')}
      >
        전송
      </button>
    </form>
  )
}
