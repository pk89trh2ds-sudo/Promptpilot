import type { CategoryDef, FieldDef, Platform, PromptSpec } from '../types'

const PLACEHOLDER_PATTERNS: RegExp[] = [
  /\[[^\]\n]*\]/,
  /\{\{[^}\n]*\}\}/,
  /<[a-z][a-z0-9_-]*>/i,
  /_{3,}/,
  /\bTODO\b/,
  /\bTBD\b/,
  /\bXXX\b/,
  /\binsert (?:your|the|here)\b/i,
  /\badd details\b/i,
  /\b(?:your|the) (?:topic|subject) here\b/i,
  /\bfill in\b/i,
]

export function containsPlaceholder(text: string): boolean {
  return PLACEHOLDER_PATTERNS.some((re) => re.test(text))
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function truncate(text: string, max: number): string {
  const t = text.trim().replace(/\s+/g, ' ')
  if (t.length <= max) return t
  return `${t.slice(0, max - 1).trimEnd()}…`
}

export function suggestTitle(goal: string): string {
  return truncate(goal, 60)
}

function splitList(value: string | undefined, includeCommas = false): string[] {
  if (!value) return []
  const separator = includeCommas ? /\r?\n|;|,/ : /\r?\n|;/
  return value
    .split(separator)
    .map((s) => s.trim())
    .filter(Boolean)
}

const IMAGE_COMMAND_PREFIXES = /^\s*(?:please\s+)?(?:create|generate|make|draw|design|produce)\s+(?:me\s+)?(?:an?\s+)?(?:image|picture|illustration|artwork|photo)\s+of\s+[:,-]?\s*/i

function stripImageCommandPhrases(text: string): string {
  let t = text.trim()
  t = t.replace(IMAGE_COMMAND_PREFIXES, '')
  t = t.replace(/^image of\s*[:,-]?\s*/i, '')
  return t.replace(/[.\s]+$/, '')
}

export function missingEssentials(spec: PromptSpec, category: CategoryDef, platform: Platform): FieldDef[] {
  return category.essentials.filter((field) => {
    if (field.when && !field.when({ platform })) return false
    return !(spec.fields[field.key] ?? '').trim()
  })
}

function buildImagePrompt(spec: PromptSpec, platform: Platform, category: CategoryDef): string {
  const f = spec.fields
  const isImageTool = platform.kind === 'image'
  const subject = stripImageCommandPhrases(spec.goal)

  if (isImageTool) {
    const parts: string[] = []
    const push = (v: string | undefined) => {
      const t = (v ?? '').trim().replace(/[.\s]+$/, '')
      if (t) parts.push(t)
    }
    push(subject)
    push(f.visualStyle)
    push(f.composition)
    push(f.lighting)
    push(f.palette)
    let line = parts.join(', ')
    const params: string[] = []
    const ar = (f.aspectRatio ?? '').trim()
    if (ar) params.push(`--ar ${ar}`)
    const avoid = splitList(f.constraints, true)
    if (avoid.length > 0) params.push(`--no ${avoid.join(', ')}`)
    if (params.length > 0) line += ` ${params.join(' ')}`
    return line
  }

  const lines: string[] = []
  lines.push('## Task')
  lines.push(spec.goal.trim())
  lines.push('')
  const visual: string[] = []
  if ((f.visualStyle ?? '').trim()) visual.push(`Style: ${f.visualStyle.trim()}`)
  if ((f.composition ?? '').trim()) visual.push(`Composition: ${f.composition.trim()}`)
  if ((f.lighting ?? '').trim()) visual.push(`Lighting: ${f.lighting.trim()}`)
  if ((f.palette ?? '').trim()) visual.push(`Color palette: ${f.palette.trim()}`)
  if ((f.aspectRatio ?? '').trim()) visual.push(`Aspect ratio: ${f.aspectRatio.trim()}`)
  if (visual.length > 0) {
    lines.push('## Visual direction')
    visual.forEach((v) => lines.push(`- ${v}`))
    lines.push('')
  }
  if ((f.context ?? '').trim()) {
    lines.push('## Context')
    lines.push(f.context.trim())
    lines.push('')
  }
  const constraints = splitList(f.constraints)
  if (constraints.length > 0) {
    lines.push('## Requirements and constraints')
    constraints.forEach((c) => lines.push(`- ${c}`))
    lines.push('')
  }
  lines.push('## Quality expectations')
  category.qualityBar.forEach((q) => lines.push(`- ${q}`))
  platform.notes.forEach((n) => lines.push(`- ${n}`))
  return lines.join('\n').trim()
}

function buildChatPrompt(spec: PromptSpec, platform: Platform, category: CategoryDef): string {
  const f = spec.fields
  const lines: string[] = []

  lines.push('## Task')
  lines.push(spec.goal.trim())
  lines.push('')

  const contextParts: string[] = []
  if ((f.context ?? '').trim()) contextParts.push(f.context.trim())
  if ((f.language ?? '').trim()) contextParts.push(`Language and stack: ${f.language.trim()}`)
  if ((f.level ?? '').trim()) contextParts.push(`Current level: ${f.level.trim()}`)
  if ((f.dataTool ?? '').trim()) contextParts.push(`Tool: ${f.dataTool.trim()}`)
  if ((f.dataDescription ?? '').trim()) contextParts.push(`Data: ${f.dataDescription.trim()}`)
  if (contextParts.length > 0) {
    lines.push('## Context')
    contextParts.forEach((p) => lines.push(`- ${p}`))
    lines.push('')
  }

  if ((f.audience ?? '').trim()) {
    lines.push('## Audience')
    lines.push(f.audience.trim())
    lines.push('')
  }

  if ((f.tone ?? '').trim()) {
    lines.push('## Tone and style')
    lines.push(f.tone.trim())
    lines.push('')
  }

  const constraints = splitList(f.constraints)
  if (constraints.length > 0) {
    lines.push('## Requirements and constraints')
    constraints.forEach((c) => lines.push(`- ${c}`))
    lines.push('')
  }

  if ((f.examples ?? '').trim()) {
    lines.push('## Reference material')
    lines.push(f.examples.trim())
    lines.push('')
  }

  const outputLines: string[] = []
  if ((f.outputFormat ?? '').trim()) outputLines.push(`Format: ${f.outputFormat.trim()}`)
  if ((f.length ?? '').trim()) outputLines.push(`Length and detail: ${f.length.trim()}`)
  if ((f.targetLanguage ?? '').trim()) outputLines.push(`Target language: ${f.targetLanguage.trim()}`)
  if ((f.sourceLanguage ?? '').trim()) outputLines.push(`Source language: ${f.sourceLanguage.trim()}`)
  if (outputLines.length > 0) {
    lines.push('## Output')
    outputLines.forEach((o) => lines.push(`- ${o}`))
    lines.push('')
  }

  lines.push('## Quality expectations')
  category.qualityBar.forEach((q) => lines.push(`- ${q}`))
  platform.notes.forEach((n) => lines.push(`- ${n}`))

  return lines.join('\n').trim()
}

export interface BuildResult {
  prompt: string
  warnings: string[]
}

export function buildPrompt(spec: PromptSpec, platform: Platform, category: CategoryDef): BuildResult {
  const warnings: string[] = []
  let prompt: string

  if (category.id === 'image' || platform.kind === 'image') {
    prompt = buildImagePrompt(spec, platform, category)
  } else {
    prompt = buildChatPrompt(spec, platform, category)
  }

  const userValues = [spec.goal, ...Object.values(spec.fields)]
  if (userValues.some((v) => containsPlaceholder(v))) {
    warnings.push('Some of your own text contains bracketed placeholders like [topic] or ___. Replace them with real content so the prompt has no blanks.')
  }

  const generatedSections = prompt
    .split('\n')
    .filter((l) => !userValues.some((v) => v && v.split('\n').includes(l.trim())))
    .join('\n')
  if (containsPlaceholder(generatedSections)) {
    warnings.push('The generated prompt may contain a placeholder. Review it before using.')
  }

  return { prompt, warnings }
}
