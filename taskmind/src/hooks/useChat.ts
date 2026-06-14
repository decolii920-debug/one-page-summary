import { useCallback } from 'react'

import { parseAICommand } from '../lib/aiCommandParser'
import { streamChat } from '../lib/claudeClient'
import { useChatStore } from '../store/chatStore'
import { useToastStore } from '../store/toastStore'
import { useTodoStore } from '../store/todoStore'
import type { AICommand, Todo } from '../types'

const ERROR_MESSAGE = '⚠️ 응답을 받지 못했습니다. 잠시 후 다시 시도해주세요.'

function describeCommand(cmd: AICommand, snapshot: Todo[]): string | null {
  switch (cmd.action) {
    case 'add':
      return `✓ '${cmd.payload.text}' 추가됨`
    case 'complete': {
      const text =
        snapshot.find((t) => t.id === cmd.payload.id)?.text ?? cmd.payload.text
      return text ? `✓ '${text}' 완료됨` : null
    }
    case 'delete': {
      const text =
        snapshot.find((t) => t.id === cmd.payload.id)?.text ?? cmd.payload.text
      return text ? `✗ '${text}' 삭제됨` : null
    }
    case 'update': {
      const text = snapshot.find((t) => t.id === cmd.payload.id)?.text
      return text ? `✎ '${text}' 업데이트됨` : '✎ 할 일이 업데이트됨'
    }
    case 'none':
      return null
  }
}

function updateAssistantMessage(id: string, content: string): void {
  useChatStore.setState((state) => ({
    messages: state.messages.map((m) =>
      m.id === id ? { ...m, content } : m,
    ),
  }))
}

export function useChat() {
  const messages = useChatStore((s) => s.messages)
  const isTyping = useChatStore((s) => s.isTyping)
  const addMessage = useChatStore((s) => s.addMessage)
  const setTyping = useChatStore((s) => s.setTyping)
  const clearHistory = useChatStore((s) => s.clearHistory)
  const applyAICommand = useTodoStore((s) => s.applyAICommand)
  const pushToast = useToastStore((s) => s.push)

  const sendMessage = useCallback(
    async (text: string): Promise<void> => {
      const trimmed = text.trim()
      if (trimmed.length === 0) return

      addMessage({ role: 'user', content: trimmed })
      setTyping(true)

      const conversation = useChatStore.getState().messages
      const todosBeforeRequest = useTodoStore.getState().todos

      let assistantId: string | null = null
      let buffer = ''

      try {
        for await (const chunk of streamChat(conversation, todosBeforeRequest)) {
          buffer += chunk
          if (assistantId === null) {
            const msg = addMessage({ role: 'assistant', content: buffer })
            assistantId = msg.id
          } else {
            updateAssistantMessage(assistantId, buffer)
          }
        }

        const commands = parseAICommand(buffer)
        for (const cmd of commands) {
          const snapshot = useTodoStore.getState().todos
          const description = describeCommand(cmd, snapshot)
          applyAICommand(cmd)
          if (description) pushToast({ message: description })
        }
      } catch (err) {
        if (assistantId === null) {
          addMessage({ role: 'assistant', content: ERROR_MESSAGE })
        } else {
          updateAssistantMessage(assistantId, ERROR_MESSAGE)
        }
        pushToast({
          message: err instanceof Error ? err.message : ERROR_MESSAGE,
          variant: 'error',
        })
      } finally {
        setTyping(false)
      }
    },
    [addMessage, setTyping, applyAICommand, pushToast],
  )

  return { messages, isTyping, sendMessage, clearHistory }
}
