import { describe, expect, it } from 'vitest'

import { parseAICommand, stripCommandBlock } from './aiCommandParser'

const FENCE = '```'
const wrap = (json: string): string => `${FENCE}json\n${json}\n${FENCE}`

describe('parseAICommand', () => {
  describe('no commands', () => {
    it('returns [] when no json block is present', () => {
      expect(parseAICommand('hello world')).toEqual([])
    })

    it('returns [] when json block is malformed', () => {
      expect(parseAICommand(wrap('{ not valid }'))).toEqual([])
    })

    it('returns [] for an unknown action', () => {
      expect(parseAICommand(wrap('{"action":"foo","payload":{}}'))).toEqual([])
    })

    it('returns [] for action:"none"', () => {
      expect(parseAICommand(wrap('{"action":"none"}'))).toEqual([])
    })

    it('returns [] when payload is missing', () => {
      expect(parseAICommand(wrap('{"action":"add"}'))).toEqual([])
    })
  })

  describe('single payload shape', () => {
    it('parses a minimal add command', () => {
      expect(
        parseAICommand(wrap('{"action":"add","payload":{"text":"Buy milk"}}')),
      ).toEqual([{ action: 'add', payload: { text: 'Buy milk' } }])
    })

    it('parses an add command with optional fields', () => {
      const json = JSON.stringify({
        action: 'add',
        payload: {
          text: 'Read book',
          priority: 'high',
          category: 'study',
          dueDate: '2026-07-01',
        },
      })
      expect(parseAICommand(wrap(json))).toEqual([
        {
          action: 'add',
          payload: {
            text: 'Read book',
            priority: 'high',
            category: 'study',
            dueDate: '2026-07-01',
          },
        },
      ])
    })

    it('rejects add with invalid priority', () => {
      expect(
        parseAICommand(
          wrap('{"action":"add","payload":{"text":"x","priority":"super"}}'),
        ),
      ).toEqual([])
    })

    it('parses complete by id', () => {
      expect(
        parseAICommand(wrap('{"action":"complete","payload":{"id":"abc"}}')),
      ).toEqual([{ action: 'complete', payload: { id: 'abc' } }])
    })

    it('parses delete by text', () => {
      expect(
        parseAICommand(
          wrap('{"action":"delete","payload":{"text":"walk dog"}}'),
        ),
      ).toEqual([{ action: 'delete', payload: { text: 'walk dog' } }])
    })

    it('parses update with changes', () => {
      const json = JSON.stringify({
        action: 'update',
        payload: { id: 'x', changes: { done: true, priority: 'low' } },
      })
      expect(parseAICommand(wrap(json))).toEqual([
        {
          action: 'update',
          payload: { id: 'x', changes: { done: true, priority: 'low' } },
        },
      ])
    })

    it('rejects update without id', () => {
      expect(
        parseAICommand(
          wrap('{"action":"update","payload":{"changes":{"done":true}}}'),
        ),
      ).toEqual([])
    })
  })

  describe('batch items shape', () => {
    it('expands an add batch into one command per item', () => {
      const json = JSON.stringify({
        action: 'add',
        items: [
          { text: 'A', priority: 'high' },
          { text: 'B' },
        ],
      })
      expect(parseAICommand(wrap(json))).toEqual([
        { action: 'add', payload: { text: 'A', priority: 'high' } },
        { action: 'add', payload: { text: 'B' } },
      ])
    })

    it('skips invalid items but keeps valid ones', () => {
      const json = JSON.stringify({
        action: 'add',
        items: [{ text: 'good' }, { priority: 'high' }, { text: 'also good' }],
      })
      expect(parseAICommand(wrap(json))).toEqual([
        { action: 'add', payload: { text: 'good' } },
        { action: 'add', payload: { text: 'also good' } },
      ])
    })

    it('expands a complete batch', () => {
      const json = JSON.stringify({
        action: 'complete',
        items: [{ id: 'a' }, { text: 'walk dog' }],
      })
      expect(parseAICommand(wrap(json))).toEqual([
        { action: 'complete', payload: { id: 'a' } },
        { action: 'complete', payload: { text: 'walk dog' } },
      ])
    })

    it('returns [] for an empty items array', () => {
      expect(
        parseAICommand(wrap('{"action":"add","items":[]}')),
      ).toEqual([])
    })
  })

  it('extracts the json block from surrounding chat text', () => {
    const chat = `Sure, I'll add that.\n\n${wrap('{"action":"add","items":[{"text":"hi"}]}')}\n\n끝!`
    expect(parseAICommand(chat)).toEqual([
      { action: 'add', payload: { text: 'hi' } },
    ])
  })
})

describe('stripCommandBlock', () => {
  it('removes a trailing ```json block', () => {
    const text = `네, 추가할게요.\n\n${wrap('{"action":"add","items":[{"text":"x"}]}')}\n`
    expect(stripCommandBlock(text)).toBe('네, 추가할게요.')
  })

  it('returns text unchanged when no block is present', () => {
    expect(stripCommandBlock('plain reply')).toBe('plain reply')
  })

  it('does not strip non-json fenced blocks', () => {
    const text = '실행 결과:\n```\nconsole.log("hi")\n```'
    expect(stripCommandBlock(text)).toBe(text)
  })
})
