import { create } from 'zustand'

import { newId } from '../lib/id'
import type { Message, MessageRole } from '../types'

interface ChatState {
  messages: Message[]
  isTyping: boolean
}

interface ChatActions {
  addMessage: (input: { role: MessageRole; content: string }) => Message
  setTyping: (typing: boolean) => void
  clearHistory: () => void
}

export type ChatStore = ChatState & ChatActions

export const useChatStore = create<ChatStore>()((set) => ({
  messages: [],
  isTyping: false,

  addMessage: (input) => {
    const message: Message = {
      id: newId(),
      role: input.role,
      content: input.content,
      timestamp: new Date().toISOString(),
    }
    set((state) => ({ messages: [...state.messages, message] }))
    return message
  },

  setTyping: (typing) => set({ isTyping: typing }),
  clearHistory: () => set({ messages: [] }),
}))
