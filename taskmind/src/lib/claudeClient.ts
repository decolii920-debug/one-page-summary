import Anthropic from '@anthropic-ai/sdk'
import type { MessageParam } from '@anthropic-ai/sdk/resources/messages'

import type { Message, Todo } from '../types'

const MODEL = 'claude-sonnet-4-20250514'
const MAX_TOKENS = 2048
const RETRY_DELAY_MS = 500

let cached: Anthropic | null = null

function getClient(): Anthropic {
  if (cached) return cached
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
  if (!apiKey) {
    throw new Error(
      'VITE_ANTHROPIC_API_KEY이 설정되지 않았습니다. .env 파일을 확인해주세요.',
    )
  }
  cached = new Anthropic({ apiKey, dangerouslyAllowBrowser: true })
  return cached
}

function buildTodoContext(todos: Todo[]): string {
  if (todos.length === 0) return '(현재 등록된 할 일이 없습니다)'
  return todos
    .map((t) => {
      const mark = t.done ? '✓' : ' '
      const due = t.dueDate ? ` due:${t.dueDate}` : ''
      return `- [${mark}] (id:${t.id}) [${t.priority}/${t.category}${due}] ${t.text}`
    })
    .join('\n')
}

function buildSystemPrompt(todoContext: string): string {
  return [
    '당신은 TaskMind의 친절한 AI 도우미입니다.',
    '사용자가 자연어로 요청한 할 일 관리 작업을 도와줍니다.',
    '',
    '현재 할 일 목록:',
    todoContext,
    '',
    '할 일을 조작할 필요가 있을 때는 응답 마지막에 다음 형식의 JSON 블록을 정확히 한 번만 포함하세요:',
    '```json',
    '{"action": "add"|"complete"|"delete"|"update", "items": [...]}',
    '```',
    '',
    'items 각 원소 형식:',
    '- add: { "text": string, "priority"?: "high"|"mid"|"low", "category"?: "work"|"personal"|"study"|"health"|"other", "dueDate"?: "YYYY-MM-DD" }',
    '- complete / delete: { "id": string }  또는  { "text": string }',
    '- update: { "id": string, "changes": { "text"?, "done"?, "priority"?, "category"?, "dueDate"? } }',
    '',
    '규칙:',
    '- 조작이 필요 없는 일반 답변에는 JSON 블록을 포함하지 마세요.',
    '- JSON 블록 안팎에 코드 주석을 넣지 마세요.',
    '- 사용자에게는 자연스러운 한국어로 친절하게 답합니다.',
  ].join('\n')
}

function toApiMessages(messages: Message[]): MessageParam[] {
  return messages
    .filter((m) => m.content.length > 0)
    .map((m) => ({ role: m.role, content: m.content }))
}

async function* streamOnce(
  apiMessages: MessageParam[],
  systemPrompt: string,
): AsyncGenerator<string, void, void> {
  const client = getClient()
  const stream = client.messages.stream({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: systemPrompt,
    messages: apiMessages,
  })

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      yield event.delta.text
    }
  }
}

/**
 * Stream a Claude response as text deltas. The current todo list is injected
 * into the system prompt so the AI can refer to existing items by id/text.
 *
 * Retries the initial request once (before any chunk has been yielded) on
 * transient failures, then re-throws. Errors that occur mid-stream propagate
 * immediately without retry.
 */
export async function* streamChat(
  messages: Message[],
  todos: Todo[],
): AsyncGenerator<string, void, void> {
  const apiMessages = toApiMessages(messages)
  const systemPrompt = buildSystemPrompt(buildTodoContext(todos))

  let attempt = 0
  while (true) {
    let yieldedAny = false
    try {
      for await (const chunk of streamOnce(apiMessages, systemPrompt)) {
        yieldedAny = true
        yield chunk
      }
      return
    } catch (err) {
      if (yieldedAny || attempt >= 1) throw err
      attempt += 1
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
    }
  }
}
