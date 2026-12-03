import type { SavedPrompt } from '../types'

export const STORAGE_KEYS = {
  prompts: 'promptpilot.prompts.v1',
  platforms: 'promptpilot.platforms.v1',
  categories: 'promptpilot.categories.v1',
  prefs: 'promptpilot.prefs.v1',
} as const

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fallback
    const parsed = JSON.parse(raw) as T
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

export function saveJSON(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // storage unavailable; nothing to remove
  }
}

export function upsertPrompt(prompts: SavedPrompt[], prompt: SavedPrompt): SavedPrompt[] {
  const idx = prompts.findIndex((p) => p.id === prompt.id)
  if (idx === -1) return [prompt, ...prompts]
  const next = [...prompts]
  next[idx] = prompt
  return next
}

export function deletePrompt(prompts: SavedPrompt[], id: string): SavedPrompt[] {
  return prompts.filter((p) => p.id !== id)
}

export function duplicatePrompt(prompts: SavedPrompt[], id: string, newId: string, now: number): SavedPrompt[] {
  const original = prompts.find((p) => p.id === id)
  if (!original) return prompts
  const copy: SavedPrompt = {
    ...original,
    id: newId,
    title: `${original.title} (copy)`,
    favorite: false,
    createdAt: now,
    updatedAt: now,
  }
  return [copy, ...prompts]
}

export interface LibraryFilter {
  query: string
  platformId: string
  categoryId: string
  favoritesOnly: boolean
}

export const EMPTY_FILTER: LibraryFilter = { query: '', platformId: '', categoryId: '', favoritesOnly: false }

export function filterPrompts(prompts: SavedPrompt[], filter: LibraryFilter): SavedPrompt[] {
  const q = filter.query.trim().toLowerCase()
  return prompts
    .filter((p) => {
      if (filter.favoritesOnly && !p.favorite) return false
      if (filter.platformId && p.platformId !== filter.platformId) return false
      if (filter.categoryId && p.categoryId !== filter.categoryId) return false
      if (!q) return true
      const haystack = `${p.title}\n${p.goal}\n${p.text}`.toLowerCase()
      return q.split(/\s+/).every((word) => haystack.includes(word))
    })
    .sort((a, b) => b.updatedAt - a.updatedAt)
}

export function exportAllData(data: unknown): string {
  return JSON.stringify({ app: 'PromptPilot', version: 1, exportedAt: new Date().toISOString(), data }, null, 2)
}
