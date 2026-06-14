import { beforeEach, describe, expect, it } from 'vitest'

import { useChatStore } from './chatStore'

function resetStore(): void {
  useChatStore.setState({ messages: [], isTyping: false })
}

describe('chatStore', () => {
  beforeEach(resetStore)

  it('addMessage appends with id + timestamp', () => {
    const m = useChatStore
      .getState()
      .addMessage({ role: 'user', content: 'hi' })

    expect(m.id).toBeTypeOf('string')
    expect(m.timestamp).toBeTypeOf('string')
    expect(m.role).toBe('user')
    expect(m.content).toBe('hi')
    expect(useChatStore.getState().messages).toHaveLength(1)
  })

  it('addMessage preserves order across calls', () => {
    const { addMessage } = useChatStore.getState()
    addMessage({ role: 'user', content: 'a' })
    addMessage({ role: 'assistant', content: 'b' })
    addMessage({ role: 'user', content: 'c' })

    const contents = useChatStore.getState().messages.map((m) => m.content)
    expect(contents).toEqual(['a', 'b', 'c'])
  })

  it('setTyping toggles', () => {
    useChatStore.getState().setTyping(true)
    expect(useChatStore.getState().isTyping).toBe(true)
    useChatStore.getState().setTyping(false)
    expect(useChatStore.getState().isTyping).toBe(false)
  })

  it('clearHistory empties messages', () => {
    const { addMessage, clearHistory } = useChatStore.getState()
    addMessage({ role: 'user', content: 'a' })
    addMessage({ role: 'assistant', content: 'b' })

    clearHistory()
    expect(useChatStore.getState().messages).toHaveLength(0)
  })
})
