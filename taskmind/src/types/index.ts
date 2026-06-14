export type Priority = 'high' | 'mid' | 'low'

export type Category = 'work' | 'personal' | 'study' | 'health' | 'other'

export interface Todo {
  id: string
  text: string
  done: boolean
  priority: Priority
  category: Category
  createdAt: string
  dueDate?: string
}

export type MessageRole = 'user' | 'assistant'

export interface Message {
  id: string
  role: MessageRole
  content: string
  timestamp: string
}

export type Filter = 'all' | 'active' | 'done' | 'high' | 'mid' | 'low'

export type TodoUpdate = Partial<
  Pick<Todo, 'text' | 'done' | 'priority' | 'category' | 'dueDate'>
>

export interface AddPayload {
  text: string
  priority?: Priority
  category?: Category
  dueDate?: string
}

export interface MatchPayload {
  id?: string
  text?: string
}

export interface UpdatePayload {
  id: string
  changes: TodoUpdate
}

export type AICommand =
  | { action: 'add'; payload: AddPayload }
  | { action: 'complete'; payload: MatchPayload }
  | { action: 'delete'; payload: MatchPayload }
  | { action: 'update'; payload: UpdatePayload }
  | { action: 'none'; payload: Record<string, never> }

export type AICommandAction = AICommand['action']
