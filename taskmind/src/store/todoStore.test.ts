import { beforeEach, describe, expect, it } from 'vitest'

import { useTodoStore } from './todoStore'

function resetStore(): void {
  localStorage.clear()
  useTodoStore.setState({ todos: [], filter: 'all', isLoading: false })
}

describe('todoStore', () => {
  beforeEach(resetStore)

  describe('CRUD', () => {
    it('addTodo creates a todo with defaults and returns it', () => {
      const todo = useTodoStore.getState().addTodo({ text: 'Buy milk' })

      expect(todo.id).toBeTypeOf('string')
      expect(todo.text).toBe('Buy milk')
      expect(todo.done).toBe(false)
      expect(todo.priority).toBe('mid')
      expect(todo.category).toBe('other')
      expect(todo.createdAt).toBeTypeOf('string')
      expect(useTodoStore.getState().todos).toHaveLength(1)
    })

    it('addTodo respects explicit fields', () => {
      const todo = useTodoStore.getState().addTodo({
        text: 'Read book',
        priority: 'high',
        category: 'study',
        dueDate: '2026-07-01',
      })

      expect(todo.priority).toBe('high')
      expect(todo.category).toBe('study')
      expect(todo.dueDate).toBe('2026-07-01')
    })

    it('toggleTodo flips done', () => {
      const { addTodo, toggleTodo } = useTodoStore.getState()
      const todo = addTodo({ text: 'Test' })

      toggleTodo(todo.id)
      expect(useTodoStore.getState().todos[0].done).toBe(true)
      toggleTodo(todo.id)
      expect(useTodoStore.getState().todos[0].done).toBe(false)
    })

    it('deleteTodo removes only the matching todo', () => {
      const { addTodo, deleteTodo } = useTodoStore.getState()
      const a = addTodo({ text: 'A' })
      addTodo({ text: 'B' })

      deleteTodo(a.id)
      const todos = useTodoStore.getState().todos
      expect(todos).toHaveLength(1)
      expect(todos[0].text).toBe('B')
    })

    it('updateTodo merges changes', () => {
      const { addTodo, updateTodo } = useTodoStore.getState()
      const t = addTodo({ text: 'x' })

      updateTodo(t.id, { text: 'updated', priority: 'high' })
      const todo = useTodoStore.getState().todos[0]
      expect(todo.text).toBe('updated')
      expect(todo.priority).toBe('high')
      expect(todo.category).toBe('other')
    })
  })

  describe('filter', () => {
    it('setFilter updates the filter', () => {
      useTodoStore.getState().setFilter('done')
      expect(useTodoStore.getState().filter).toBe('done')
    })

    it('getFilteredTodos respects active/done/priority filters', () => {
      const { addTodo, toggleTodo, setFilter, getFilteredTodos } =
        useTodoStore.getState()
      const a = addTodo({ text: 'A', priority: 'high' })
      addTodo({ text: 'B', priority: 'low' })
      toggleTodo(a.id)

      setFilter('done')
      expect(getFilteredTodos()).toHaveLength(1)

      setFilter('active')
      const active = getFilteredTodos()
      expect(active).toHaveLength(1)
      expect(active[0].text).toBe('B')

      setFilter('high')
      const high = getFilteredTodos()
      expect(high).toHaveLength(1)
      expect(high[0].priority).toBe('high')

      setFilter('low')
      expect(getFilteredTodos()).toHaveLength(1)

      setFilter('all')
      expect(getFilteredTodos()).toHaveLength(2)
    })
  })

  describe('applyAICommand', () => {
    it('add creates a todo', () => {
      useTodoStore.getState().applyAICommand({
        action: 'add',
        payload: { text: 'Buy milk', priority: 'high' },
      })
      const todos = useTodoStore.getState().todos
      expect(todos).toHaveLength(1)
      expect(todos[0].text).toBe('Buy milk')
      expect(todos[0].priority).toBe('high')
    })

    it('complete by id sets done', () => {
      const todo = useTodoStore.getState().addTodo({ text: 'Test' })
      useTodoStore.getState().applyAICommand({
        action: 'complete',
        payload: { id: todo.id },
      })
      expect(useTodoStore.getState().todos[0].done).toBe(true)
    })

    it('complete by text matches case-insensitively', () => {
      useTodoStore.getState().addTodo({ text: 'Walk Dog' })
      useTodoStore.getState().applyAICommand({
        action: 'complete',
        payload: { text: 'walk dog' },
      })
      expect(useTodoStore.getState().todos[0].done).toBe(true)
    })

    it('complete with unknown id is a no-op', () => {
      useTodoStore.getState().addTodo({ text: 'x' })
      useTodoStore.getState().applyAICommand({
        action: 'complete',
        payload: { id: 'unknown' },
      })
      expect(useTodoStore.getState().todos[0].done).toBe(false)
    })

    it('delete by id removes', () => {
      const todo = useTodoStore.getState().addTodo({ text: 'Test' })
      useTodoStore.getState().applyAICommand({
        action: 'delete',
        payload: { id: todo.id },
      })
      expect(useTodoStore.getState().todos).toHaveLength(0)
    })

    it('update applies changes', () => {
      const todo = useTodoStore.getState().addTodo({ text: 'Old' })
      useTodoStore.getState().applyAICommand({
        action: 'update',
        payload: { id: todo.id, changes: { text: 'New', priority: 'high' } },
      })
      const updated = useTodoStore.getState().todos[0]
      expect(updated.text).toBe('New')
      expect(updated.priority).toBe('high')
    })

    it('none does nothing', () => {
      useTodoStore.getState().addTodo({ text: 'x' })
      useTodoStore.getState().applyAICommand({ action: 'none', payload: {} })
      expect(useTodoStore.getState().todos).toHaveLength(1)
    })
  })

  describe('persistence', () => {
    it('writes todos to localStorage on change', () => {
      useTodoStore.getState().addTodo({ text: 'persist me' })

      const raw = localStorage.getItem('taskmind-todos')
      expect(raw).not.toBeNull()
      const parsed = JSON.parse(raw as string) as {
        state: { todos: { text: string }[]; filter: string }
      }
      expect(parsed.state.todos[0].text).toBe('persist me')
      expect(parsed.state.filter).toBe('all')
    })

    it('does not persist isLoading', () => {
      useTodoStore.getState().setLoading(true)
      useTodoStore.getState().addTodo({ text: 'x' })

      const raw = localStorage.getItem('taskmind-todos')
      const parsed = JSON.parse(raw as string) as {
        state: Record<string, unknown>
      }
      expect(parsed.state.isLoading).toBeUndefined()
    })
  })
})
