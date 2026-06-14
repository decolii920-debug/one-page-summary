import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { newId } from '../lib/id'
import type {
  AICommand,
  AddPayload,
  Filter,
  Todo,
  TodoUpdate,
} from '../types'

interface TodoState {
  todos: Todo[]
  filter: Filter
  isLoading: boolean
}

interface TodoActions {
  addTodo: (input: AddPayload) => Todo
  toggleTodo: (id: string) => void
  deleteTodo: (id: string) => void
  updateTodo: (id: string, changes: TodoUpdate) => void
  setFilter: (filter: Filter) => void
  setLoading: (loading: boolean) => void
  applyAICommand: (cmd: AICommand) => void
  getFilteredTodos: () => Todo[]
}

export type TodoStore = TodoState & TodoActions

export function filterTodos(todos: Todo[], filter: Filter): Todo[] {
  switch (filter) {
    case 'all':
      return todos
    case 'active':
      return todos.filter((t) => !t.done)
    case 'done':
      return todos.filter((t) => t.done)
    case 'high':
    case 'mid':
    case 'low':
      return todos.filter((t) => t.priority === filter)
  }
}

function findIdByText(todos: Todo[], text: string): string | undefined {
  const target = text.trim().toLowerCase()
  return todos.find((t) => t.text.trim().toLowerCase() === target)?.id
}

export const useTodoStore = create<TodoStore>()(
  persist(
    (set, get) => ({
      todos: [],
      filter: 'all',
      isLoading: false,

      addTodo: (input) => {
        const todo: Todo = {
          id: newId(),
          text: input.text,
          done: false,
          priority: input.priority ?? 'mid',
          category: input.category ?? 'other',
          createdAt: new Date().toISOString(),
          ...(input.dueDate !== undefined ? { dueDate: input.dueDate } : {}),
        }
        set((state) => ({ todos: [...state.todos, todo] }))
        return todo
      },

      toggleTodo: (id) => {
        set((state) => ({
          todos: state.todos.map((t) =>
            t.id === id ? { ...t, done: !t.done } : t,
          ),
        }))
      },

      deleteTodo: (id) => {
        set((state) => ({ todos: state.todos.filter((t) => t.id !== id) }))
      },

      updateTodo: (id, changes) => {
        set((state) => ({
          todos: state.todos.map((t) =>
            t.id === id ? { ...t, ...changes } : t,
          ),
        }))
      },

      setFilter: (filter) => set({ filter }),
      setLoading: (loading) => set({ isLoading: loading }),

      applyAICommand: (cmd) => {
        switch (cmd.action) {
          case 'add': {
            get().addTodo(cmd.payload)
            return
          }
          case 'complete': {
            const { id: pid, text } = cmd.payload
            const id = pid ?? (text ? findIdByText(get().todos, text) : undefined)
            if (!id) return
            set((state) => ({
              todos: state.todos.map((t) =>
                t.id === id ? { ...t, done: true } : t,
              ),
            }))
            return
          }
          case 'delete': {
            const { id: pid, text } = cmd.payload
            const id = pid ?? (text ? findIdByText(get().todos, text) : undefined)
            if (!id) return
            get().deleteTodo(id)
            return
          }
          case 'update': {
            get().updateTodo(cmd.payload.id, cmd.payload.changes)
            return
          }
          case 'none':
            return
        }
      },

      getFilteredTodos: () => {
        const { todos, filter } = get()
        return filterTodos(todos, filter)
      },
    }),
    {
      name: 'taskmind-todos',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ todos: state.todos, filter: state.filter }),
      version: 1,
    },
  ),
)
