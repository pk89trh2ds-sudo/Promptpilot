import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CategoryDef, Platform, Prefs, PromptSpec, SavedPrompt } from './types'
import { BUILTIN_PLATFORMS } from './lib/platforms'
import { BUILTIN_CATEGORIES } from './lib/categories'
import { suggestTitle, uid } from './lib/promptBuilder'
import type { Template } from './lib/templates'
import {
  STORAGE_KEYS,
  deletePrompt,
  duplicatePrompt,
  exportAllData,
  loadJSON,
  removeKey,
  saveJSON,
  upsertPrompt,
} from './lib/storage'
import { Wizard, type WizardHandle } from './components/Wizard'
import { Library } from './components/Library'
import { TemplatesView } from './components/TemplatesView'
import { SettingsView } from './components/SettingsView'

type View = 'create' | 'library' | 'templates' | 'settings'

const DEFAULT_PREFS: Prefs = { defaultPlatformId: '' }

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export default function App() {
  const [view, setView] = useState<View>('create')
  const [prompts, setPrompts] = useState<SavedPrompt[]>(() => loadJSON<SavedPrompt[]>(STORAGE_KEYS.prompts, []))
  const [customPlatforms, setCustomPlatforms] = useState<Platform[]>(() =>
    loadJSON<Platform[]>(STORAGE_KEYS.platforms, []),
  )
  const [customCategories, setCustomCategories] = useState<CategoryDef[]>(() =>
    loadJSON<CategoryDef[]>(STORAGE_KEYS.categories, []),
  )
  const [prefs, setPrefs] = useState<Prefs>(() => loadJSON<Prefs>(STORAGE_KEYS.prefs, DEFAULT_PREFS))
  const [status, setStatus] = useState('')
  const wizardRef = useRef<WizardHandle>(null)

  const platforms = useMemo(() => [...BUILTIN_PLATFORMS, ...customPlatforms], [customPlatforms])
  const categories = useMemo(() => [...BUILTIN_CATEGORIES, ...customCategories], [customCategories])

  useEffect(() => {
    saveJSON(STORAGE_KEYS.prompts, prompts)
  }, [prompts])
  useEffect(() => {
    saveJSON(STORAGE_KEYS.platforms, customPlatforms)
  }, [customPlatforms])
  useEffect(() => {
    saveJSON(STORAGE_KEYS.categories, customCategories)
  }, [customCategories])
  useEffect(() => {
    saveJSON(STORAGE_KEYS.prefs, prefs)
  }, [prefs])

  const showStatus = useCallback((message: string) => {
    setStatus(message)
  }, [])

  const handleSave = useCallback(
    (spec: PromptSpec, text: string, editId: string | null) => {
      const now = Date.now()
      if (editId) {
        setPrompts((prev) => {
          const existing = prev.find((p) => p.id === editId)
          if (!existing) return prev
          return upsertPrompt(prev, {
            ...existing,
            ...spec,
            title: suggestTitle(spec.goal),
            text,
            updatedAt: now,
          })
        })
        setPrefs((prev) => ({ ...prev, defaultPlatformId: spec.platformId }))
        setView('library')
        showStatus('Prompt updated in your library.')
        wizardRef.current?.startNew()
        return
      }
      const saved: SavedPrompt = {
        ...spec,
        id: uid(),
        title: suggestTitle(spec.goal),
        text,
        createdAt: now,
        updatedAt: now,
        favorite: false,
      }
      setPrompts((prev) => upsertPrompt(prev, saved))
      setPrefs((prev) => ({ ...prev, defaultPlatformId: spec.platformId }))
      setView('library')
      showStatus('Prompt saved to your library. It is stored only in this browser.')
      wizardRef.current?.startNew()
    },
    [showStatus],
  )

  const handleEdit = useCallback(
    (prompt: SavedPrompt) => {
      const spec: PromptSpec = {
        goal: prompt.goal,
        platformId: prompt.platformId,
        categoryId: prompt.categoryId,
        fields: { ...prompt.fields },
      }
      wizardRef.current?.loadSpec(spec, 'Editing a saved prompt. Changes apply when you save again.', prompt.id)
      setView('create')
    },
    [],
  )

  const handleUseTemplate = useCallback(
    (template: Template) => {
      const spec: PromptSpec = { ...template.spec, fields: { ...template.spec.fields } }
      wizardRef.current?.loadSpec(spec, `Template loaded: “${template.title}”. A complete prompt is ready below — edit or save it.`)
      setView('create')
    },
    [],
  )

  const navItems: { id: View; label: string }[] = [
    { id: 'create', label: 'Create prompt' },
    { id: 'library', label: `Library${prompts.length > 0 ? ` (${prompts.length})` : ''}` },
    { id: 'templates', label: 'Templates' },
    { id: 'settings', label: 'Settings' },
  ]

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="app-header">
        <div className="app-brand">
          <span className="app-logo" aria-hidden="true">
            P
          </span>
          <h1 className="app-title">PromptPilot</h1>
        </div>
        <p className="app-tagline">Complete, ready-to-use prompts for popular AI tools — built with you, step by step.</p>
        <nav aria-label="Main navigation">
          <ul className="nav-list">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`nav-btn${view === item.id ? ' nav-btn-active' : ''}`}
                  aria-current={view === item.id ? 'page' : undefined}
                  onClick={() => setView(item.id)}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <p className="status-region" role="status" aria-live="polite">
        {status}
      </p>

      <main id="main-content" className="app-main">
        <div hidden={view !== 'create'}>
          <Wizard
            ref={wizardRef}
            platforms={platforms}
            categories={categories}
            initialSpec={null}
            onSave={handleSave}
            onStatus={showStatus}
          />
        </div>
        {view === 'library' && (
          <Library
            prompts={prompts}
            platforms={platforms}
            categories={categories}
            onEdit={handleEdit}
            onDuplicate={(id) => {
              setPrompts((prev) => duplicatePrompt(prev, id, uid(), Date.now()))
              showStatus('Prompt duplicated.')
            }}
            onDelete={(id) => {
              setPrompts((prev) => deletePrompt(prev, id))
              showStatus('Prompt deleted.')
            }}
            onToggleFavorite={(id) => {
              setPrompts((prev) => prev.map((p) => (p.id === id ? { ...p, favorite: !p.favorite } : p)))
            }}
            onStatus={showStatus}
            onCreateClick={() => setView('create')}
          />
        )}
        {view === 'templates' && <TemplatesView platforms={platforms} categories={categories} onUse={handleUseTemplate} />}
        {view === 'settings' && (
          <SettingsView
            customPlatforms={customPlatforms}
            customCategories={customCategories}
            allPlatforms={platforms}
            allCategories={categories}
            promptsCount={prompts.length}
            onAddPlatform={(name, kind) => {
              const trimmed = name.trim()
              if (trimmed.length < 2) return 'Give the platform a name of at least 2 characters.'
              if (platforms.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())) {
                return 'A platform with this name already exists.'
              }
              const platform: Platform = { id: `custom-${slugify(trimmed)}-${uid().slice(0, 8)}`, name: trimmed, kind, builtin: false, notes: [] }
              setCustomPlatforms((prev) => [...prev, platform])
              return null
            }}
            onRenamePlatform={(id, name) => {
              const trimmed = name.trim()
              if (trimmed.length < 2) return 'Give the platform a name of at least 2 characters.'
              if (platforms.some((p) => p.id !== id && p.name.toLowerCase() === trimmed.toLowerCase())) {
                return 'A platform with this name already exists.'
              }
              setCustomPlatforms((prev) => prev.map((p) => (p.id === id ? { ...p, name: trimmed } : p)))
              return null
            }}
            onRemovePlatform={(id) => setCustomPlatforms((prev) => prev.filter((p) => p.id !== id))}
            onAddCategory={(name) => {
              const trimmed = name.trim()
              if (trimmed.length < 2) return 'Give the category a name of at least 2 characters.'
              if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
                return 'A category with this name already exists.'
              }
              const category: CategoryDef = {
                id: `custom-${slugify(trimmed)}-${uid().slice(0, 8)}`,
                name: trimmed,
                builtin: false,
                description: 'Your custom category.',
                optionalFields: ['context', 'audience', 'tone', 'outputFormat', 'length', 'constraints', 'examples'],
                optionalExtras: [],
                essentials: [],
                qualityBar: ['Be accurate and specific; do not invent facts.', 'If something important is ambiguous, state your interpretation briefly.'],
              }
              setCustomCategories((prev) => [...prev, category])
              return null
            }}
            onRenameCategory={(id, name) => {
              const trimmed = name.trim()
              if (trimmed.length < 2) return 'Give the category a name of at least 2 characters.'
              if (categories.some((c) => c.id !== id && c.name.toLowerCase() === trimmed.toLowerCase())) {
                return 'A category with this name already exists.'
              }
              setCustomCategories((prev) => prev.map((c) => (c.id === id ? { ...c, name: trimmed } : c)))
              return null
            }}
            onRemoveCategory={(id) => setCustomCategories((prev) => prev.filter((c) => c.id !== id))}
            onExport={() => {
              const payload = exportAllData({ prompts, customPlatforms, customCategories, prefs })
              const blob = new Blob([payload], { type: 'application/json' })
              const url = URL.createObjectURL(blob)
              const link = document.createElement('a')
              link.href = url
              link.download = 'promptpilot-export.json'
              document.body.appendChild(link)
              link.click()
              document.body.removeChild(link)
              URL.revokeObjectURL(url)
            }}
            onEraseAll={() => {
              setPrompts([])
              setCustomPlatforms([])
              setCustomCategories([])
              setPrefs(DEFAULT_PREFS)
              removeKey(STORAGE_KEYS.prompts)
              removeKey(STORAGE_KEYS.platforms)
              removeKey(STORAGE_KEYS.categories)
              removeKey(STORAGE_KEYS.prefs)
              showStatus('All local data erased.')
            }}
            onStatus={showStatus}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>
          <strong>Privacy:</strong> everything runs and stays in your browser. Prompts are composed locally from your
          answers and saved only in this browser's local storage — nothing is sent to PromptPilot or any AI service
          until you copy a prompt yourself. See Settings for the full notice.
        </p>
      </footer>
    </div>
  )
}
