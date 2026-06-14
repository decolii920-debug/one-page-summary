import { useEffect, useMemo, useRef } from 'react'

import { useChat } from '../../hooks/useChat'
import { ChatInput } from './ChatInput'
import { MessageBubble } from './MessageBubble'
import { TypingIndicator } from './TypingIndicator'

const VISIBLE_MESSAGE_LIMIT = 50

function ApiKeyNotice() {
  return (
    <div
      role="alert"
      className="m-auto flex max-w-sm flex-col items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm dark:border-amber-700/50 dark:bg-amber-950/40"
    >
      <div>
        <h3 className="font-medium text-amber-900 dark:text-amber-200">
          ⚠️ AI 기능을 사용하려면 API 키가 필요합니다
        </h3>
        <p className="mt-1 text-amber-800 dark:text-amber-300">
          프로젝트 루트의 <code className="rounded bg-amber-100 px-1 py-0.5 text-xs dark:bg-amber-900/50">.env.example</code>을{' '}
          <code className="rounded bg-amber-100 px-1 py-0.5 text-xs dark:bg-amber-900/50">.env</code>로 복사하고{' '}
          <code className="rounded bg-amber-100 px-1 py-0.5 text-xs dark:bg-amber-900/50">VITE_ANTHROPIC_API_KEY</code>를
          설정한 뒤 개발 서버를 재시작해주세요.
        </p>
      </div>
    </div>
  )
}

export function ChatPanel() {
  const { messages, isTyping, sendMessage, clearHistory } = useChat()
  const scrollRef = useRef<HTMLDivElement>(null)
  const hasApiKey = Boolean(import.meta.env.VITE_ANTHROPIC_API_KEY)

  const visibleMessages = useMemo(
    () => messages.slice(-VISIBLE_MESSAGE_LIMIT),
    [messages],
  )
  const trimmedCount = messages.length - visibleMessages.length

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [visibleMessages, isTyping])

  const lastIsUser =
    visibleMessages[visibleMessages.length - 1]?.role === 'user'
  const showTypingIndicator = isTyping && lastIsUser

  return (
    <section
      aria-label="AI 채팅 패널"
      className="flex h-full min-h-[500px] w-full flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-medium text-slate-900 dark:text-slate-100">
            AI 도우미
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            자연어로 할 일을 요청해보세요.
          </p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={clearHistory}
            disabled={isTyping}
            className="rounded-md px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            대화 비우기
          </button>
        )}
      </header>

      <div
        ref={scrollRef}
        aria-live="polite"
        aria-label="채팅 로그"
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950"
      >
        {!hasApiKey ? (
          <ApiKeyNotice />
        ) : messages.length === 0 ? (
          <div
            role="status"
            className="m-auto flex max-w-xs flex-col items-center gap-1 text-center"
          >
            <p className="text-sm text-slate-600 dark:text-slate-300">안녕하세요!</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              "내일까지 기획서 작성 추가해줘" 같이 말해보세요.
            </p>
          </div>
        ) : (
          <>
            {trimmedCount > 0 && (
              <p className="text-center text-xs text-slate-400 dark:text-slate-500">
                이전 메시지 {trimmedCount}개 숨김
              </p>
            )}
            {visibleMessages.map((m) => (
              <MessageBubble key={m.id} message={m} />
            ))}
          </>
        )}
        {showTypingIndicator && <TypingIndicator />}
      </div>

      <ChatInput
        onSend={(text) => {
          void sendMessage(text)
        }}
        disabled={isTyping || !hasApiKey}
      />
    </section>
  )
}
