import { useMemo, useState } from 'react'
import type { CategoryDef, Platform, SavedPrompt } from '../types'
import { EMPTY_FILTER, filterPrompts, type LibraryFilter } from '../lib/storage'
import { CopyButton } from './CopyButton'

export interface LibraryProps {
  prompts: SavedPrompt[]
  platforms: Platform[]
  categories: CategoryDef[]
  onEdit: (prompt: SavedPrompt) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
  onToggleFavorite: (id: string) => void
  onStatus: (message: string) => void
  onCreateClick: () => void
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

function ConfirmDeleteButton({ onConfirm, label }: { onConfirm: () => void; label: string }) {
  const [arming, setArming] = useState(false)
  if (!arming) {
    return (
      <button type="button" className="btn btn-ghost btn-danger-text" onClick={() => setArming(true)}>
        {label}
      </button>
    )
  }
  return (
    <span className="confirm-inline">
      <span className="confirm-text">Delete for good?</span>
      <button type="button" className="btn btn-danger" onClick={onConfirm}>
        Yes, delete
      </button>
      <button type="button" className="btn btn-ghost" onClick={() => setArming(false)}>
        Keep
      </button>
    </span>
  )
}

export function Library({
  prompts,
  platforms,
  categories,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleFavorite,
  onStatus,
  onCreateClick,
}: LibraryProps) {
  const [filter, setFilter] = useState<LibraryFilter>(EMPTY_FILTER)

  const platformName = (id: string) => platforms.find((p) => p.id === id)?.name ?? 'Unknown platform'
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? 'Unknown category'

  const visible = useMemo(() => filterPrompts(prompts, filter), [prompts, filter])

  return (
    <section aria-label="Prompt library">
      <h2 className="view-title">Your library</h2>
      {prompts.length === 0 ? (
        <div className="empty-state">
          <p>No saved prompts yet. Create one, and it will be stored here in your browser.</p>
          <button type="button" className="btn btn-primary" onClick={onCreateClick}>
            Create a prompt
          </button>
        </div>
      ) : (
        <>
          <div className="filter-bar">
            <div className="field filter-field">
              <label className="field-label" htmlFor="library-search">
                Search prompts
              </label>
              <input
                id="library-search"
                className="input"
                type="search"
                placeholder="Search by title, task, or prompt text"
                value={filter.query}
                onChange={(e) => setFilter((f) => ({ ...f, query: e.target.value }))}
              />
            </div>
            <div className="field filter-field">
              <label className="field-label" htmlFor="library-platform">
                Platform
              </label>
              <select
                id="library-platform"
                className="input"
                value={filter.platformId}
                onChange={(e) => setFilter((f) => ({ ...f, platformId: e.target.value }))}
              >
                <option value="">All platforms</option>
                {platforms.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field filter-field">
              <label className="field-label" htmlFor="library-category">
                Category
              </label>
              <select
                id="library-category"
                className="input"
                value={filter.categoryId}
                onChange={(e) => setFilter((f) => ({ ...f, categoryId: e.target.value }))}
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field filter-field filter-favorites">
              <input
                id="library-favorites"
                type="checkbox"
                checked={filter.favoritesOnly}
                onChange={(e) => setFilter((f) => ({ ...f, favoritesOnly: e.target.checked }))}
              />
              <label htmlFor="library-favorites">Favorites only</label>
            </div>
          </div>

          {visible.length === 0 ? (
            <p className="empty-state">No prompts match these filters. Try clearing the search or filters.</p>
          ) : (
            <ul className="prompt-list">
              {visible.map((p) => (
                <li key={p.id} className="prompt-card">
                  <div className="prompt-card-header">
                    <button
                      type="button"
                      className={`favorite-btn${p.favorite ? ' favorite-btn-active' : ''}`}
                      aria-pressed={p.favorite}
                      aria-label={p.favorite ? `Remove ${p.title} from favorites` : `Add ${p.title} to favorites`}
                      onClick={() => {
                        onToggleFavorite(p.id)
                        onStatus(p.favorite ? 'Removed from favorites.' : 'Added to favorites.')
                      }}
                    >
                      {p.favorite ? '★' : '☆'}
                    </button>
                    <h3 className="prompt-card-title">{p.title}</h3>
                  </div>
                  <p className="prompt-card-meta">
                    {platformName(p.platformId)} · {categoryName(p.categoryId)} · saved {formatDate(p.updatedAt)}
                  </p>
                  <p className="prompt-card-goal">{p.goal}</p>
                  <details className="prompt-card-details">
                    <summary>Show prompt</summary>
                    <pre className="prompt-text">{p.text}</pre>
                  </details>
                  <div className="prompt-card-actions">
                    <CopyButton text={p.text} onStatus={onStatus} />
                    <button type="button" className="btn btn-secondary" onClick={() => onEdit(p)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => onDuplicate(p.id)}>
                      Duplicate
                    </button>
                    <ConfirmDeleteButton label="Delete" onConfirm={() => onDelete(p.id)} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  )
}
