import { useState } from 'react'
import type { CategoryDef, Platform, PlatformKind } from '../types'
import { PLATFORM_KIND_LABEL } from '../lib/platforms'

export interface SettingsViewProps {
  customPlatforms: Platform[]
  customCategories: CategoryDef[]
  allPlatforms: Platform[]
  allCategories: CategoryDef[]
  promptsCount: number
  onAddPlatform: (name: string, kind: PlatformKind) => string | null
  onRenamePlatform: (id: string, name: string) => string | null
  onRemovePlatform: (id: string) => void
  onAddCategory: (name: string) => string | null
  onRenameCategory: (id: string, name: string) => string | null
  onRemoveCategory: (id: string) => void
  onExport: () => void
  onEraseAll: () => void
  onStatus: (message: string) => void
}

function ConfirmButton({ label, confirmLabel, onConfirm }: { label: string; confirmLabel: string; onConfirm: () => void }) {
  const [arming, setArming] = useState(false)
  if (!arming) {
    return (
      <button type="button" className="btn btn-danger-text" onClick={() => setArming(true)}>
        {label}
      </button>
    )
  }
  return (
    <span className="confirm-inline">
      <button type="button" className="btn btn-danger" onClick={onConfirm}>
        {confirmLabel}
      </button>
      <button type="button" className="btn btn-ghost" onClick={() => setArming(false)}>
        Cancel
      </button>
    </span>
  )
}

export function SettingsView({
  customPlatforms,
  customCategories,
  allPlatforms,
  allCategories,
  promptsCount,
  onAddPlatform,
  onRenamePlatform,
  onRemovePlatform,
  onAddCategory,
  onRenameCategory,
  onRemoveCategory,
  onExport,
  onEraseAll,
  onStatus,
}: SettingsViewProps) {
  const [platformName, setPlatformName] = useState('')
  const [platformKind, setPlatformKind] = useState<PlatformKind>('chat')
  const [categoryName, setCategoryName] = useState('')
  const [formError, setFormError] = useState('')
  const [editingPlatform, setEditingPlatform] = useState<string | null>(null)
  const [editPlatformName, setEditPlatformName] = useState('')
  const [editingCategory, setEditingCategory] = useState<string | null>(null)
  const [editCategoryName, setEditCategoryName] = useState('')

  function submitPlatform(e: React.FormEvent) {
    e.preventDefault()
    const error = onAddPlatform(platformName, platformKind)
    if (error) {
      setFormError(error)
      return
    }
    setFormError('')
    setPlatformName('')
    onStatus('Custom platform added.')
  }

  function submitCategory(e: React.FormEvent) {
    e.preventDefault()
    const error = onAddCategory(categoryName)
    if (error) {
      setFormError(error)
      return
    }
    setFormError('')
    setCategoryName('')
    onStatus('Custom category added.')
  }

  return (
    <section aria-label="Settings">
      <h2 className="view-title">Settings</h2>

      <div className="settings-block">
        <h3>Your custom platforms</h3>
        <p className="settings-hint">
          The built-in list is a set of popular options, not a ranking. Add any AI tool you use — PromptPilot tailors
          prompts to chat assistants and image-generation tools differently.
        </p>
        <form className="inline-form" onSubmit={submitPlatform}>
          <div className="field">
            <label className="field-label" htmlFor="new-platform-name">
              Platform name
            </label>
            <input
              id="new-platform-name"
              className="input"
              type="text"
              value={platformName}
              onChange={(e) => setPlatformName(e.target.value)}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="new-platform-kind">
              Type
            </label>
            <select
              id="new-platform-kind"
              className="input"
              value={platformKind}
              onChange={(e) => setPlatformKind(e.target.value as PlatformKind)}
            >
              <option value="chat">Chat assistant</option>
              <option value="image">Image generation</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary">
            Add platform
          </button>
        </form>
        {formError ? (
          <p className="field-error" role="alert">
            {formError}
          </p>
        ) : null}
        {customPlatforms.length === 0 ? (
          <p className="settings-hint">You have not added any custom platforms yet.</p>
        ) : (
          <ul className="settings-list">
            {customPlatforms.map((p) => (
              <li key={p.id} className="settings-row">
                {editingPlatform === p.id ? (
                  <>
                    <input
                      className="input"
                      type="text"
                      aria-label={`Edit name for ${p.name}`}
                      value={editPlatformName}
                      onChange={(e) => setEditPlatformName(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        const error = onRenamePlatform(p.id, editPlatformName)
                        if (error) {
                          setFormError(error)
                          return
                        }
                        setFormError('')
                        setEditingPlatform(null)
                        onStatus('Platform renamed.')
                      }}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => {
                        setEditingPlatform(null)
                        setFormError('')
                      }}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <span>
                      {p.name} <span className="settings-kind">({PLATFORM_KIND_LABEL[p.kind]})</span>
                    </span>
                    <span className="settings-row-actions">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => {
                          setEditingPlatform(p.id)
                          setEditPlatformName(p.name)
                        }}
                      >
                        Edit
                      </button>
                      <ConfirmButton
                        label="Remove"
                        confirmLabel="Remove for good"
                        onConfirm={() => {
                          onRemovePlatform(p.id)
                          onStatus(`${p.name} removed.`)
                        }}
                      />
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="settings-block">
        <h3>Your custom categories</h3>
        <form className="inline-form" onSubmit={submitCategory}>
          <div className="field">
            <label className="field-label" htmlFor="new-category-name">
              Category name
            </label>
            <input
              id="new-category-name"
              className="input"
              type="text"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Add category
          </button>
        </form>
        {customCategories.length === 0 ? (
          <p className="settings-hint">You have not added any custom categories yet.</p>
        ) : (
          <ul className="settings-list">
            {customCategories.map((c) => (
              <li key={c.id} className="settings-row">
                {editingCategory === c.id ? (
                  <>
                    <input
                      className="input"
                      type="text"
                      aria-label={`Edit name for ${c.name}`}
                      value={editCategoryName}
                      onChange={(e) => setEditCategoryName(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        const error = onRenameCategory(c.id, editCategoryName)
                        if (error) {
                          setFormError(error)
                          return
                        }
                        setFormError('')
                        setEditingCategory(null)
                        onStatus('Category renamed.')
                      }}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => {
                        setEditingCategory(null)
                        setFormError('')
                      }}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <span>{c.name}</span>
                    <span className="settings-row-actions">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => {
                          setEditingCategory(c.id)
                          setEditCategoryName(c.name)
                        }}
                      >
                        Edit
                      </button>
                      <ConfirmButton
                        label="Remove"
                        confirmLabel="Remove for good"
                        onConfirm={() => {
                          onRemoveCategory(c.id)
                          onStatus(`${c.name} removed.`)
                        }}
                      />
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="settings-block">
        <h3>Your data</h3>
        <p className="settings-hint">
          {promptsCount} saved prompt{promptsCount === 1 ? '' : 's'} are stored in this browser. You can download a copy
          or erase everything.
        </p>
        <div className="wizard-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              onExport()
              onStatus('Export downloaded as JSON.')
            }}
          >
            Export my data (JSON)
          </button>
          <ConfirmButton label="Erase all local data" confirmLabel="Erase everything" onConfirm={onEraseAll} />
        </div>
      </div>

      <div className="settings-block">
        <h3>Privacy</h3>
        <p className="privacy-full">
          PromptPilot runs entirely in your browser. Prompts, saved items, favorites, and custom platforms or categories
          are stored only in this browser's local storage and are never sent to a server. PromptPilot has no backend, no
          account system, no analytics, and no tracking. Prompts are composed locally on your device from the answers
          you give — PromptPilot does not call any external AI service and holds no API keys. A prompt leaves your
          device only when you personally copy it and paste it into an AI tool yourself.
        </p>
        <p className="settings-hint">Built-in platforms: {allPlatforms.filter((p) => p.builtin).length}. Built-in categories: {allCategories.filter((c) => c.builtin).length}.</p>
      </div>
    </section>
  )
}
