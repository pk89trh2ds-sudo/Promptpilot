import { beforeEach, describe, expect, it } from 'vitest'
import {
  deletePrompt,
  duplicatePrompt,
  filterPrompts,
  loadJSON,
  saveJSON,
  upsertPrompt,
  EMPTY_FILTER,
} from '../lib/storage'
import type { SavedPrompt } from '../types'

function makePrompt(overrides: Partial<SavedPrompt> = {}): SavedPrompt {
  return {
    id: 'p1',
    title: 'Follow-up email',
    goal: 'Draft a follow-up email to a client',
    platformId: 'chatgpt',
    categoryId: 'writing-editing',
    fields: {},
    text: '## Task\nDraft a follow-up email',
    createdAt: 1,
    updatedAt: 1,
    favorite: false,
    ...overrides,
  }
}

describe('storage json helpers', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('round-trips values and falls back on corruption', () => {
    expect(loadJSON('missing.key', [1, 2])).toEqual([1, 2])
    saveJSON('pp.test', { a: 1 })
    expect(loadJSON('pp.test', { a: 0 })).toEqual({ a: 1 })
    window.localStorage.setItem('pp.bad', '{not json')
    expect(loadJSON('pp.bad', 'fallback')).toBe('fallback')
  })
})

describe('prompt list operations', () => {
  it('upserts and deletes', () => {
    let list = [makePrompt()]
    const edited = { ...makePrompt(), title: 'Edited', updatedAt: 2 }
    list = upsertPrompt(list, edited)
    expect(list).toHaveLength(1)
    expect(list[0].title).toBe('Edited')
    list = upsertPrompt(list, makePrompt({ id: 'p2' }))
    expect(list).toHaveLength(2)
    list = deletePrompt(list, 'p1')
    expect(list.map((p) => p.id)).toEqual(['p2'])
  })

  it('duplicates with a new id and resets favorite', () => {
    const list = [makePrompt({ favorite: true })]
    const next = duplicatePrompt(list, 'p1', 'copy-1', 99)
    expect(next).toHaveLength(2)
    const copy = next[0]
    expect(copy.id).toBe('copy-1')
    expect(copy.title).toBe('Follow-up email (copy)')
    expect(copy.favorite).toBe(false)
    expect(copy.text).toBe(list[0].text)
  })
})

describe('filterPrompts', () => {
  const list: SavedPrompt[] = [
    makePrompt({
      id: 'a',
      title: 'Fox watercolor',
      goal: 'A red fox asleep',
      platformId: 'midjourney',
      categoryId: 'image',
      favorite: true,
      updatedAt: 3,
    }),
    makePrompt({
      id: 'b',
      title: 'Debounce helper',
      goal: 'Write a debounce function',
      platformId: 'claude',
      categoryId: 'coding',
      text: '## Task\nWrite a debounce function in TypeScript',
      updatedAt: 2,
    }),
    makePrompt({
      id: 'c',
      title: 'Heat pump comparison',
      goal: 'Compare heating options',
      platformId: 'perplexity',
      categoryId: 'research',
      updatedAt: 1,
    }),
  ]

  it('returns everything unfiltered, newest first', () => {
    expect(filterPrompts(list, EMPTY_FILTER).map((p) => p.id)).toEqual(['a', 'b', 'c'])
  })

  it('filters by platform and category', () => {
    expect(
      filterPrompts(list, { ...EMPTY_FILTER, platformId: 'claude', categoryId: 'coding' }).map((p) => p.id),
    ).toEqual(['b'])
  })

  it('filters favorites only', () => {
    expect(filterPrompts(list, { ...EMPTY_FILTER, favoritesOnly: true }).map((p) => p.id)).toEqual(['a'])
  })

  it('searches across title, goal, and prompt text with multiple words', () => {
    expect(filterPrompts(list, { ...EMPTY_FILTER, query: 'fox' }).map((p) => p.id)).toEqual(['a'])
    expect(filterPrompts(list, { ...EMPTY_FILTER, query: 'debounce typescript' }).map((p) => p.id)).toEqual(['b'])
    expect(filterPrompts(list, { ...EMPTY_FILTER, query: 'heating options' }).map((p) => p.id)).toEqual(['c'])
    expect(filterPrompts(list, { ...EMPTY_FILTER, query: 'zzz' })).toEqual([])
  })

  it('combines search and filters', () => {
    expect(
      filterPrompts(list, { query: 'fox', platformId: 'claude', categoryId: '', favoritesOnly: false }),
    ).toEqual([])
    expect(
      filterPrompts(list, { query: 'fox', platformId: 'midjourney', categoryId: 'image', favoritesOnly: true }).map(
        (p) => p.id,
      ),
    ).toEqual(['a'])
  })
})
