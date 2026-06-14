import type {
  AICommand,
  Category,
  MatchPayload,
  Priority,
  TodoUpdate,
} from '../types'

const JSON_BLOCK_RE = /```json\s*\n?([\s\S]*?)```/i

const VALID_PRIORITIES: ReadonlySet<Priority> = new Set<Priority>([
  'high',
  'mid',
  'low',
])

const VALID_CATEGORIES: ReadonlySet<Category> = new Set<Category>([
  'work',
  'personal',
  'study',
  'health',
  'other',
])

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isPriority(value: unknown): value is Priority {
  return typeof value === 'string' && VALID_PRIORITIES.has(value as Priority)
}

function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && VALID_CATEGORIES.has(value as Category)
}

function toTodoUpdate(value: unknown): TodoUpdate | null {
  if (!isObject(value)) return null
  const out: TodoUpdate = {}
  if ('text' in value) {
    if (typeof value.text !== 'string') return null
    out.text = value.text
  }
  if ('done' in value) {
    if (typeof value.done !== 'boolean') return null
    out.done = value.done
  }
  if ('priority' in value) {
    if (!isPriority(value.priority)) return null
    out.priority = value.priority
  }
  if ('category' in value) {
    if (!isCategory(value.category)) return null
    out.category = value.category
  }
  if ('dueDate' in value) {
    if (typeof value.dueDate !== 'string') return null
    out.dueDate = value.dueDate
  }
  return out
}

function buildAdd(item: Record<string, unknown>): AICommand | null {
  if (typeof item.text !== 'string') return null
  const cmd: AICommand = { action: 'add', payload: { text: item.text } }
  if ('priority' in item) {
    if (!isPriority(item.priority)) return null
    cmd.payload.priority = item.priority
  }
  if ('category' in item) {
    if (!isCategory(item.category)) return null
    cmd.payload.category = item.category
  }
  if ('dueDate' in item) {
    if (typeof item.dueDate !== 'string') return null
    cmd.payload.dueDate = item.dueDate
  }
  return cmd
}

function buildMatch(
  action: 'complete' | 'delete',
  item: Record<string, unknown>,
): AICommand | null {
  const out: MatchPayload = {}
  if ('id' in item) {
    if (typeof item.id !== 'string') return null
    out.id = item.id
  }
  if ('text' in item) {
    if (typeof item.text !== 'string') return null
    out.text = item.text
  }
  if (out.id === undefined && out.text === undefined) return null
  return action === 'complete'
    ? { action: 'complete', payload: out }
    : { action: 'delete', payload: out }
}

function buildUpdate(item: Record<string, unknown>): AICommand | null {
  if (typeof item.id !== 'string') return null
  const changes = toTodoUpdate(item.changes)
  if (!changes) return null
  return { action: 'update', payload: { id: item.id, changes } }
}

type ItemBuilder = (item: Record<string, unknown>) => AICommand | null

function builderFor(action: unknown): ItemBuilder | null {
  switch (action) {
    case 'add':
      return buildAdd
    case 'complete':
      return (item) => buildMatch('complete', item)
    case 'delete':
      return (item) => buildMatch('delete', item)
    case 'update':
      return buildUpdate
    default:
      return null
  }
}

/**
 * Extract a JSON command block from AI text and return the parsed commands.
 * Returns `[]` when no block is found, the JSON is malformed, the action is
 * unknown / `none`, or no valid items survive validation.
 *
 * Supported shapes inside the ```json fence:
 *   { "action": "add", "items": [ {...}, {...} ] }     // batch
 *   { "action": "add", "payload": { ... } }            // single
 */
export function parseAICommand(text: string): AICommand[] {
  const match = JSON_BLOCK_RE.exec(text)
  if (!match) return []

  let parsed: unknown
  try {
    parsed = JSON.parse(match[1].trim())
  } catch {
    return []
  }

  if (!isObject(parsed)) return []

  const { action } = parsed
  if (action === 'none') return []

  const build = builderFor(action)
  if (!build) return []

  if (Array.isArray(parsed.items)) {
    const cmds: AICommand[] = []
    for (const item of parsed.items) {
      if (!isObject(item)) continue
      const cmd = build(item)
      if (cmd) cmds.push(cmd)
    }
    return cmds
  }

  if (isObject(parsed.payload)) {
    const cmd = build(parsed.payload)
    return cmd ? [cmd] : []
  }

  return []
}

/**
 * Remove a trailing ```json command block from AI text so it can be rendered
 * to the user without exposing internal command metadata.
 */
export function stripCommandBlock(text: string): string {
  return text.replace(/\n*```json\s*\n?[\s\S]*?```\s*$/i, '').trimEnd()
}
