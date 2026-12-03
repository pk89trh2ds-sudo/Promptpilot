import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import type { CategoryDef, Platform, PromptSpec } from '../types'
import { buildPrompt, missingEssentials, type BuildResult } from '../lib/promptBuilder'
import { standardField } from '../lib/categories'
import { randomTemplate } from '../lib/templates'
import { FieldInput } from './FieldInput'
import { CopyButton } from './CopyButton'

export type WizardStep = 'task' | 'questions' | 'details' | 'review'

export interface WizardHandle {
  loadSpec: (spec: PromptSpec, note: string | null, editId?: string | null) => void
  startNew: () => void
}

export interface WizardProps {
  platforms: Platform[]
  categories: CategoryDef[]
  initialSpec: PromptSpec | null
  onSave: (spec: PromptSpec, text: string, editId: string | null) => void
  onStatus: (message: string) => void
}

const EMPTY_DRAFT: PromptSpec = { goal: '', platformId: '', categoryId: '', fields: {} }

function relevantOptionalFields(category: CategoryDef, platform: Platform) {
  const standard = category.optionalFields
    .map((key) => standardField(key))
    .filter((f): f is NonNullable<typeof f> => Boolean(f))
  const extras = category.optionalExtras.filter((f) => !f.when || f.when({ platform }))
  return [...standard, ...extras]
}

export const Wizard = forwardRef<WizardHandle, WizardProps>(function Wizard(
  { platforms, categories, initialSpec, onSave, onStatus },
  ref,
) {
  const [step, setStep] = useState<WizardStep>('task')
  const [draft, setDraft] = useState<PromptSpec>(() => initialSpec ?? EMPTY_DRAFT)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [result, setResult] = useState<BuildResult | null>(null)
  const [previewText, setPreviewText] = useState('')
  const [improveOpen, setImproveOpen] = useState(false)
  const [improveValues, setImproveValues] = useState<Record<string, string>>({})
  const [editingId, setEditingId] = useState<string | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  const platform = useMemo(() => platforms.find((p) => p.id === draft.platformId), [platforms, draft.platformId])
  const category = useMemo(() => categories.find((c) => c.id === draft.categoryId), [categories, draft.categoryId])

  useEffect(() => {
    headingRef.current?.focus()
  }, [step])

  const optionalFields = useMemo(
    () => (platform && category ? relevantOptionalFields(category, platform) : []),
    [platform, category],
  )

  const applicableEssentials = useMemo(
    () => (platform && category ? category.essentials.filter((f) => !f.when || f.when({ platform })) : []),
    [platform, category],
  )

  useEffect(() => {
    if (step !== 'task' && (!platform || !category)) {
      setStep('task')
    }
  }, [step, platform, category])

  const generate = useCallback(
    (spec: PromptSpec, targetPlatform: Platform, targetCategory: CategoryDef) => {
      const built = buildPrompt(spec, targetPlatform, targetCategory)
      setResult(built)
      setPreviewText(built.prompt)
      setStep('review')
    },
    [],
  )

  const goToDetailsOrReview = useCallback(
    (spec: PromptSpec, targetPlatform: Platform, targetCategory: CategoryDef) => {
      const stillMissing = missingEssentials(spec, targetCategory, targetPlatform)
      if (stillMissing.length > 0) {
        setStep('questions')
        return
      }
      const optionals = relevantOptionalFields(targetCategory, targetPlatform)
      if (optionals.length > 0) {
        setStep('details')
      } else {
        generate(spec, targetPlatform, targetCategory)
      }
    },
    [generate],
  )

  function handleTaskNext() {
    const selectedPlatform = platforms.find((p) => p.id === draft.platformId)
    const selectedCategory = categories.find((c) => c.id === draft.categoryId)
    const nextErrors: Record<string, string> = {}
    if (draft.goal.trim().length < 3) {
      nextErrors.goal = 'Describe what you want to accomplish (at least 3 characters).'
    }
    if (!selectedCategory) nextErrors.categoryId = 'Choose a category.'
    if (!selectedPlatform) {
      nextErrors.platformId = 'Choose an AI platform.'
    } else if (selectedCategory && selectedPlatform.kind === 'image' && selectedCategory.id !== 'image') {
      nextErrors.platformId = `${selectedPlatform.name} generates images and cannot handle “${selectedCategory.name}” tasks. Choose a chat platform or the image category.`
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0 || !selectedPlatform || !selectedCategory) return
    goToDetailsOrReview(draft, selectedPlatform, selectedCategory)
  }

  function handleQuestionsNext() {
    if (!platform || !category) return
    const nextErrors: Record<string, string> = {}
    for (const field of missingEssentials(draft, category, platform)) {
      nextErrors[field.key] = 'This answer is needed to build a complete prompt.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    const optionals = relevantOptionalFields(category, platform)
    if (optionals.length > 0) {
      setStep('details')
    } else {
      generate(draft, platform, category)
    }
  }

  function handleDetailsGenerate() {
    if (!platform || !category) return
    const stillMissing = missingEssentials(draft, category, platform)
    if (stillMissing.length > 0) {
      setStep('questions')
      return
    }
    generate(draft, platform, category)
  }

  function updateField(key: string, value: string) {
    setDraft((d) => ({ ...d, fields: { ...d.fields, [key]: value } }))
    setErrors((e) => {
      if (!(key in e)) return e
      const next = { ...e }
      delete next[key]
      return next
    })
  }

  function startNew() {
    setDraft(EMPTY_DRAFT)
    setErrors({})
    setResult(null)
    setPreviewText('')
    setEditingId(null)
    setStep('task')
  }

  useImperativeHandle(ref, () => ({
    loadSpec(spec, note, editId = null) {
      const targetPlatform = platforms.find((p) => p.id === spec.platformId)
      const targetCategory = categories.find((c) => c.id === spec.categoryId)
      setEditingId(editId)
      setDraft({ ...spec, fields: { ...spec.fields } })
      setErrors({})
      setResult(null)
      setPreviewText('')
      if (targetPlatform && targetCategory && missingEssentials(spec, targetCategory, targetPlatform).length === 0) {
        generate(spec, targetPlatform, targetCategory)
      } else {
        setStep('task')
      }
      if (note) onStatus(note)
    },
    startNew,
  }))

  function loadRandomIdea() {
    const template = randomTemplate()
    const spec: PromptSpec = { ...template.spec, fields: { ...template.spec.fields } }
    const targetPlatform = platforms.find((p) => p.id === spec.platformId)
    const targetCategory = categories.find((c) => c.id === spec.categoryId)
    setDraft(spec)
    setErrors({})
    if (targetPlatform && targetCategory && missingEssentials(spec, targetCategory, targetPlatform).length === 0) {
      generate(spec, targetPlatform, targetCategory)
      onStatus(`Random idea loaded: “${template.title}”. It is a complete example — edit anything before copying.`)
    } else {
      setStep('task')
      onStatus(`Random idea loaded: “${template.title}”. Answer the questions to finish it.`)
    }
  }

  const improveCandidates = useMemo(() => {
    if (!platform || !category) return []
    const missing = [...missingEssentials(draft, category, platform), ...relevantOptionalFields(category, platform)]
    return missing.filter((f) => !(draft.fields[f.key] ?? '').trim()).slice(0, 5)
  }, [draft, platform, category])

  function openImprove() {
    if (improveCandidates.length === 0) {
      onStatus('Nothing obvious is missing. Edit the prompt directly, or go back and change an answer.')
      return
    }
    setImproveValues({})
    setImproveOpen(true)
  }

  function applyImprove() {
    const updates: Record<string, string> = {}
    for (const field of improveCandidates) {
      const value = (improveValues[field.key] ?? '').trim()
      if (value) updates[field.key] = value
    }
    setImproveOpen(false)
    if (Object.keys(updates).length === 0) {
      onStatus('No changes made. The prompt keeps your original intent.')
      return
    }
    const nextDraft: PromptSpec = { ...draft, fields: { ...draft.fields, ...updates } }
    setDraft(nextDraft)
    if (!platform || !category) return
    generate(nextDraft, platform, category)
    onStatus('Prompt improved with your new answers. Your original intent is preserved.')
  }

  const stepTitles: Record<WizardStep, string> = {
    task: 'What do you need?',
    questions: 'A few specifics I need',
    details: 'Optional details',
    review: 'Review your prompt',
  }

  return (
    <div className="wizard">
      <div className="wizard-topbar">
        <p className="step-count">Step {step === 'task' ? 1 : step === 'questions' ? 2 : step === 'details' ? 3 : 4} of 4</p>
        <button type="button" className="btn btn-ghost" onClick={startNew}>
          Start over
        </button>
      </div>

      <h2 ref={headingRef} tabIndex={-1} className="step-title">
        {stepTitles[step]}
      </h2>

      {step === 'task' && (
        <section aria-label="Task details">
          <div className="field">
            <label className="field-label" htmlFor="wizard-goal">
              What do you want to accomplish?
              <span className="required-mark" aria-hidden="true">
                {' '}
                *
              </span>
              <span className="visually-hidden"> (required)</span>
            </label>
            <textarea
              id="wizard-goal"
              className="input"
              rows={3}
              value={draft.goal}
              onChange={(e) => {
                setDraft((d) => ({ ...d, goal: e.target.value }))
                setErrors((prev) => {
                  if (!prev.goal) return prev
                  const { goal: _dropped, ...rest } = prev
                  return rest
                })
              }}
              aria-describedby={errors.goal ? 'wizard-goal-error' : 'wizard-goal-hint'}
              aria-invalid={errors.goal ? true : undefined}
            />
            <p className="field-hint" id="wizard-goal-hint">
              One or two sentences is enough. Be concrete about the outcome you want.
            </p>
            {errors.goal ? (
              <p className="field-error" id="wizard-goal-error">
                {errors.goal}
              </p>
            ) : null}
          </div>

          <div className="field">
            <label className="field-label" htmlFor="wizard-category">
              Category
              <span className="required-mark" aria-hidden="true">
                {' '}
                *
              </span>
              <span className="visually-hidden"> (required)</span>
            </label>
            <select
              id="wizard-category"
              className="input"
              value={draft.categoryId}
              onChange={(e) => {
                const value = e.target.value
                setDraft((d) => ({ ...d, categoryId: value }))
                setErrors((prev) => {
                  if (!prev.categoryId) return prev
                  const { categoryId: _dropped, ...rest } = prev
                  return rest
                })
              }}
              aria-describedby={errors.categoryId ? 'wizard-category-error' : undefined}
              aria-invalid={errors.categoryId ? true : undefined}
            >
              <option value="">Choose a category…</option>
              <optgroup label="Built-in categories">
                {categories
                  .filter((c) => c.builtin)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </optgroup>
              {categories.some((c) => !c.builtin) && (
                <optgroup label="Your categories">
                  {categories
                    .filter((c) => !c.builtin)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </optgroup>
              )}
            </select>
            {errors.categoryId ? (
              <p className="field-error" id="wizard-category-error">
                {errors.categoryId}
              </p>
            ) : null}
          </div>

          <div className="field">
            <label className="field-label" htmlFor="wizard-platform">
              Target AI platform
              <span className="required-mark" aria-hidden="true">
                {' '}
                *
              </span>
              <span className="visually-hidden"> (required)</span>
            </label>
            <select
              id="wizard-platform"
              className="input"
              value={draft.platformId}
              onChange={(e) => {
                const value = e.target.value
                setDraft((d) => ({ ...d, platformId: value }))
                setErrors((prev) => {
                  if (!prev.platformId) return prev
                  const { platformId: _dropped, ...rest } = prev
                  return rest
                })
              }}
              aria-describedby={errors.platformId ? 'wizard-platform-error' : undefined}
              aria-invalid={errors.platformId ? true : undefined}
            >
              <option value="">Choose a platform…</option>
              <optgroup label="Popular platforms">
                {platforms
                  .filter((p) => p.builtin)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {p.kind === 'image' ? 'image generation' : 'chat'}
                    </option>
                  ))}
              </optgroup>
              {platforms.some((p) => !p.builtin) && (
                <optgroup label="Your platforms">
                  {platforms
                    .filter((p) => !p.builtin)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {p.kind === 'image' ? 'image generation' : 'chat'}
                      </option>
                    ))}
                </optgroup>
              )}
            </select>
            {errors.platformId ? (
              <p className="field-error" id="wizard-platform-error">
                {errors.platformId}
              </p>
            ) : null}
          </div>

          <div className="wizard-actions">
            <button type="button" className="btn btn-primary" onClick={handleTaskNext}>
              Next
            </button>
            <button type="button" className="btn btn-secondary" onClick={loadRandomIdea}>
              Random idea
            </button>
          </div>
        </section>
      )}

      {step === 'questions' && platform && category && (
        <section aria-label="Required follow-up questions">
          <p className="step-intro">
            To write a complete <strong>{category.name}</strong> prompt for <strong>{platform.name}</strong>, I need these
            specifics about your task:
          </p>
          <p className="task-context">
            Your task: <em>{draft.goal.trim().length > 120 ? `${draft.goal.trim().slice(0, 119)}…` : draft.goal.trim()}</em>
          </p>
          {applicableEssentials.map((field) => (
            <FieldInput
              key={field.key}
              field={field}
              value={draft.fields[field.key] ?? ''}
              onChange={(v) => updateField(field.key, v)}
              error={errors[field.key]}
              required
              idPrefix="wizard-q"
            />
          ))}
          <div className="wizard-actions">
            <button type="button" className="btn btn-primary" onClick={handleQuestionsNext}>
              Next
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setStep('task')}>
              Back
            </button>
          </div>
        </section>
      )}

      {step === 'details' && platform && category && (
        <section aria-label="Optional details">
          <p className="step-intro">
            These details sharpen the prompt for <strong>{category.name}</strong>. Skip anything that is not relevant —
            nothing here is required.
          </p>
          {optionalFields.map((field) => (
            <FieldInput
              key={field.key}
              field={field}
              value={draft.fields[field.key] ?? ''}
              onChange={(v) => updateField(field.key, v)}
              idPrefix="wizard-d"
            />
          ))}
          <div className="wizard-actions">
            <button type="button" className="btn btn-primary" onClick={handleDetailsGenerate}>
              Generate prompt
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setStep(applicableEssentials.length > 0 ? 'questions' : 'task')}
            >
              Back
            </button>
          </div>
        </section>
      )}

      {step === 'review' && platform && category && result && (
        <section aria-label="Prompt review">
          <p className="step-intro">
            Ready to use. Edit the text directly if you want changes — then copy or save it.
          </p>
          <p className="local-disclosure">
            Composed locally by PromptPilot from your answers. It has not been sent to {platform.name} or any other AI
            service.
          </p>
          {result.warnings.length > 0 && (
            <ul className="warning-list" role="alert">
              {result.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          )}
          <div className="field">
            <label className="field-label" htmlFor="wizard-preview">
              Editable prompt preview
            </label>
            <textarea
              id="wizard-preview"
              className="input prompt-preview"
              rows={16}
              value={previewText}
              onChange={(e) => setPreviewText(e.target.value)}
            />
          </div>
          <div className="wizard-actions">
            <CopyButton text={previewText} onStatus={onStatus} />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onSave({ ...draft, fields: { ...draft.fields } }, previewText, editingId)
              }}
            >
              {editingId ? 'Save changes' : 'Save to library'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={openImprove}>
              Improve prompt
            </button>
            <button type="button" className="btn btn-ghost" onClick={handleDetailsGenerate}>
              Back
            </button>
          </div>
        </section>
      )}

      {improveOpen && (
        <div className="modal-backdrop" role="presentation">
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="improve-title">
            <h3 id="improve-title">Improve this prompt</h3>
            <p className="step-intro">
              Answer any of these to sharpen the prompt. Leave blank to keep that part unchanged — your intent stays as
              it is.
            </p>
            {improveCandidates.map((field) => (
              <FieldInput
                key={field.key}
                field={field}
                value={improveValues[field.key] ?? ''}
                onChange={(v) => setImproveValues((prev) => ({ ...prev, [field.key]: v }))}
                idPrefix="improve"
              />
            ))}
            <div className="wizard-actions">
              <button type="button" className="btn btn-primary" onClick={applyImprove}>
                Apply answers
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setImproveOpen(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
})
