import { create } from 'zustand'

import { newId } from '../lib/id'

export type ToastVariant = 'success' | 'error' | 'info'

export interface Toast {
  id: string
  message: string
  variant: ToastVariant
}

interface ToastState {
  toasts: Toast[]
}

interface ToastActions {
  push: (input: { message: string; variant?: ToastVariant; ttl?: number }) => string
  remove: (id: string) => void
  clear: () => void
}

const DEFAULT_TTL_MS = 3000

export const useToastStore = create<ToastState & ToastActions>()((set, get) => ({
  toasts: [],

  push: ({ message, variant = 'success', ttl = DEFAULT_TTL_MS }) => {
    const id = newId()
    set((state) => ({ toasts: [...state.toasts, { id, message, variant }] }))
    if (ttl > 0) {
      setTimeout(() => get().remove(id), ttl)
    }
    return id
  },

  remove: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  clear: () => set({ toasts: [] }),
}))
