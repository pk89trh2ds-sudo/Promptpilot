export type PlatformKind = 'chat' | 'image'

export interface Platform {
  id: string
  name: string
  kind: PlatformKind
  builtin: boolean
  notes: string[]
}

export interface FieldDef {
  key: string
  label: string
  question: string
  hint?: string
  choices?: string[]
  multiline?: boolean
  when?: (ctx: { platform: Platform }) => boolean
}

export interface CategoryDef {
  id: string
  name: string
  builtin: boolean
  description: string
  optionalFields: string[]
  optionalExtras: FieldDef[]
  essentials: FieldDef[]
  qualityBar: string[]
  factSensitive?: boolean
}

export interface PromptSpec {
  goal: string
  platformId: string
  categoryId: string
  fields: Record<string, string>
}

export interface SavedPrompt extends PromptSpec {
  id: string
  title: string
  text: string
  createdAt: number
  updatedAt: number
  favorite: boolean
}

export interface Prefs {
  defaultPlatformId: string
}
