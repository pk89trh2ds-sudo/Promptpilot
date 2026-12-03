import type { FieldDef } from '../types'

interface FieldInputProps {
  field: FieldDef
  value: string
  onChange: (value: string) => void
  error?: string
  required?: boolean
  idPrefix: string
}

export function FieldInput({ field, value, onChange, error, required, idPrefix }: FieldInputProps) {
  const id = `${idPrefix}-${field.key}`
  const errorId = `${id}-error`
  const describedBy = [field.hint ? `${id}-hint` : null, error ? errorId : null].filter(Boolean).join(' ') || undefined

  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {field.label}
        {required ? (
          <span className="required-mark" aria-hidden="true">
            {' '}
            *
          </span>
        ) : null}
        {required ? <span className="visually-hidden"> (required)</span> : null}
      </label>
      {field.choices && field.choices.length > 0 ? (
        <div className="choice-row" role="group" aria-label={field.label}>
          {field.choices.map((choice) => (
            <button
              key={choice}
              type="button"
              className={`choice-chip${value === choice ? ' choice-chip-active' : ''}`}
              aria-pressed={value === choice}
              onClick={() => onChange(value === choice ? '' : choice)}
            >
              {choice}
            </button>
          ))}
        </div>
      ) : null}
      {field.multiline ? (
        <textarea
          id={id}
          className="input"
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          placeholder={field.hint ? undefined : ''}
        />
      ) : (
        <input
          id={id}
          className="input"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
        />
      )}
      {field.hint ? (
        <p className="field-hint" id={`${id}-hint`}>
          {field.hint}
        </p>
      ) : null}
      {error ? (
        <p className="field-error" id={errorId}>
          {error}
        </p>
      ) : null}
    </div>
  )
}
