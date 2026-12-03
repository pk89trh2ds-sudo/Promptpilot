import type { CategoryDef, Platform } from '../types'
import { TEMPLATES, type Template } from '../lib/templates'
import { STANDARD_FIELD_LABELS } from '../lib/categories'

export interface TemplatesViewProps {
  platforms: Platform[]
  categories: CategoryDef[]
  onUse: (template: Template) => void
}

export function TemplatesView({ platforms, categories, onUse }: TemplatesViewProps) {
  const platformName = (id: string) => platforms.find((p) => p.id === id)?.name ?? id
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? id

  return (
    <section aria-label="Template library">
      <h2 className="view-title">Template library</h2>
      <p className="view-intro">
        Each template is a complete, real task with every answer filled in. Open one to see the finished prompt, then
        edit it or generate a variation for your own situation.
      </p>
      <ul className="template-list">
        {TEMPLATES.map((t) => {
          const filled = Object.entries(t.spec.fields).filter(([, v]) => v.trim().length > 0)
          return (
            <li key={t.id} className="template-card">
              <h3 className="template-title">{t.title}</h3>
              <p className="prompt-card-meta">
                {categoryName(t.spec.categoryId)} · for {platformName(t.spec.platformId)}
              </p>
              <p className="template-goal">{t.spec.goal}</p>
              <details className="template-details">
                <summary>What it includes</summary>
                <dl className="template-fields">
                  {filled.map(([key, value]) => (
                    <div key={key} className="template-field-row">
                      <dt>{STANDARD_FIELD_LABELS[key] ?? key}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </details>
              <div className="prompt-card-actions">
                <button type="button" className="btn btn-primary" onClick={() => onUse(t)}>
                  Use this template
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
