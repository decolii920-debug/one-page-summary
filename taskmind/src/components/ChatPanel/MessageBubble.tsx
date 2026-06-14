import ReactMarkdown from 'react-markdown'

import { stripCommandBlock } from '../../lib/aiCommandParser'
import type { Message } from '../../types'

interface MessageBubbleProps {
  message: Message
}

const USER_BUBBLE =
  'bg-violet-600 text-white rounded-2xl rounded-br-sm dark:bg-violet-500'
const ASSISTANT_BUBBLE =
  'bg-white text-slate-900 ring-1 ring-slate-200 rounded-2xl rounded-bl-sm dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700'

const MARKDOWN_PROSE = [
  'text-sm leading-relaxed',
  '[&_p]:my-1 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0',
  '[&_ul]:my-1 [&_ul]:list-disc [&_ul]:pl-5',
  '[&_ol]:my-1 [&_ol]:list-decimal [&_ol]:pl-5',
  '[&_li]:my-0.5',
  '[&_code]:rounded [&_code]:bg-slate-200/60 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-xs',
  'dark:[&_code]:bg-slate-700/60',
  '[&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded [&_pre]:bg-slate-900 [&_pre]:p-3 [&_pre]:text-xs [&_pre]:text-slate-100',
  '[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-slate-100',
  '[&_a]:underline [&_a]:underline-offset-2',
  '[&_strong]:font-semibold',
].join(' ')

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user'
  const content = isUser ? message.content : stripCommandBlock(message.content)

  return (
    <div
      className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
      aria-label={isUser ? '사용자 메시지' : 'AI 메시지'}
    >
      <div
        className={[
          'max-w-[85%] px-3 py-2 shadow-sm sm:max-w-[75%]',
          isUser ? USER_BUBBLE : ASSISTANT_BUBBLE,
        ].join(' ')}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{content}</p>
        ) : content.length === 0 ? (
          <span className="text-sm italic text-slate-400 dark:text-slate-500">…</span>
        ) : (
          <div className={MARKDOWN_PROSE}>
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  )
}
