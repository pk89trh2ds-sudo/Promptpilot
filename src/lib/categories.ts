import type { CategoryDef, FieldDef } from '../types'

export const STANDARD_FIELD_LABELS: Record<string, string> = {
  audience: 'Intended audience',
  context: 'Background and context',
  tone: 'Tone or style',
  outputFormat: 'Output format',
  length: 'Length or level of detail',
  constraints: 'Constraints and things to avoid',
  examples: 'Examples or reference material',
}

const audienceField: FieldDef = {
  key: 'audience',
  label: 'Intended audience',
  question: 'Who is the result for?',
  hint: 'For example: first-time customers, engineers, executives, students.',
}
const contextField: FieldDef = {
  key: 'context',
  label: 'Background and context',
  question: 'Any background the AI should know?',
  hint: 'Situation, prior decisions, relevant facts.',
  multiline: true,
}
const toneField: FieldDef = {
  key: 'tone',
  label: 'Tone or style',
  question: 'What tone or style should it have?',
  hint: 'For example: warm and professional, plain and direct, playful.',
}
const outputFormatField: FieldDef = {
  key: 'outputFormat',
  label: 'Output format',
  question: 'What format should the answer take?',
  hint: 'For example: bullet list, table, email draft, step-by-step guide.',
}
const lengthField: FieldDef = {
  key: 'length',
  label: 'Length or level of detail',
  question: 'How long or detailed should it be?',
  hint: 'For example: under 200 words, one page, a quick overview.',
}
const constraintsField: FieldDef = {
  key: 'constraints',
  label: 'Constraints and things to avoid',
  question: 'Any must-haves, limits, or things to avoid?',
  hint: 'One per line works well.',
  multiline: true,
}
const examplesField: FieldDef = {
  key: 'examples',
  label: 'Examples or reference material',
  question: 'Any examples or reference material to include?',
  hint: 'Paste text the AI should imitate, analyze, or work from.',
  multiline: true,
}

const STANDARD_FIELDS: Record<string, FieldDef> = {
  audience: audienceField,
  context: contextField,
  tone: toneField,
  outputFormat: outputFormatField,
  length: lengthField,
  constraints: constraintsField,
  examples: examplesField,
}

export function standardField(key: string): FieldDef | undefined {
  return STANDARD_FIELDS[key]
}

const languageEssential: FieldDef = {
  key: 'language',
  label: 'Language or stack',
  question: 'Which programming language, framework, or environment should this cover?',
  hint: 'Be specific, for example: TypeScript with React, Python 3 with pandas, SQL in PostgreSQL.',
}
const dataToolEssential: FieldDef = {
  key: 'dataTool',
  label: 'Analysis tool',
  question: 'Where will you do this analysis?',
  choices: ['Spreadsheet (Excel / Google Sheets)', 'Python (pandas)', 'SQL', 'Looker Studio / Power BI'],
}
const dataDescriptionEssential: FieldDef = {
  key: 'dataDescription',
  label: 'Data description',
  question: 'What data will you analyze?',
  hint: 'Describe the columns or paste a few example rows.',
  multiline: true,
}
const targetLanguageEssential: FieldDef = {
  key: 'targetLanguage',
  label: 'Target language',
  question: 'Translate into which language?',
  hint: 'For example: Brazilian Portuguese, Simplified Chinese, French.',
}
const sourceLanguageEssential: FieldDef = {
  key: 'sourceLanguage',
  label: 'Source language',
  question: 'What is the source language?',
  choices: ['Detect automatically', 'English', 'Spanish', 'French', 'German', 'Portuguese'],
}
const levelEssential: FieldDef = {
  key: 'level',
  label: 'Your level',
  question: 'How much do you already know about this topic?',
  choices: ['Completely new to the topic', 'Know some basics', 'Comfortable with the fundamentals', 'Advanced — I want depth'],
}
const visualStyleEssential: FieldDef = {
  key: 'visualStyle',
  label: 'Visual style',
  question: 'What visual style should the image have?',
  choices: ['Realistic photograph', 'Digital illustration', 'Watercolor painting', '3D render', 'Flat vector art', 'Anime style'],
}
const aspectRatioEssential: FieldDef = {
  key: 'aspectRatio',
  label: 'Aspect ratio',
  question: 'What aspect ratio do you need?',
  choices: ['1:1', '16:9', '9:16', '4:5', '3:2'],
  when: ({ platform }) => platform.kind === 'image',
}

const compositionExtra: FieldDef = {
  key: 'composition',
  label: 'Composition',
  question: 'Any composition or framing in mind?',
  hint: 'For example: close-up, wide shot, subject off-center.',
  multiline: true,
}
const lightingExtra: FieldDef = {
  key: 'lighting',
  label: 'Lighting',
  question: 'What lighting or mood should the scene have?',
  hint: 'For example: soft golden-hour light, dramatic shadows.',
  multiline: true,
}
const paletteExtra: FieldDef = {
  key: 'palette',
  label: 'Color palette',
  question: 'Any color palette to stick to?',
  hint: 'For example: muted greens and warm oranges.',
  multiline: true,
}

export const BUILTIN_CATEGORIES: CategoryDef[] = [
  {
    id: 'writing-editing',
    name: 'Writing and editing',
    builtin: true,
    description: 'Drafts, rewrites, edits, and feedback on text.',
    optionalFields: ['audience', 'context', 'tone', 'length', 'constraints', 'examples'],
    optionalExtras: [],
    essentials: [],
    qualityBar: [
      'Match the requested tone consistently throughout.',
      'Use concrete, specific language; avoid filler, clichés, and vague claims.',
      'If a requested detail is genuinely ambiguous, state your interpretation briefly instead of leaving it unaddressed.',
    ],
  },
  {
    id: 'research',
    name: 'Research and fact-finding',
    builtin: true,
    description: 'Comparisons, explanations, and answers backed by sources.',
    optionalFields: ['context', 'outputFormat', 'length', 'constraints'],
    optionalExtras: [],
    essentials: [],
    factSensitive: true,
    qualityBar: [
      'Cite sources with links where available; never fabricate sources, quotes, statistics, or results.',
      'Clearly separate verified facts from inference, and say explicitly when something is uncertain or unverifiable.',
      'If key information is missing, say so rather than filling the gap.',
    ],
  },
  {
    id: 'business',
    name: 'Business strategy and operations',
    builtin: true,
    description: 'Plans, decisions, processes, and trade-offs.',
    optionalFields: ['context', 'audience', 'outputFormat', 'constraints'],
    optionalExtras: [],
    essentials: [],
    factSensitive: true,
    qualityBar: [
      'Structure recommendations with clear trade-offs.',
      'Distinguish evidence-based points from judgment calls.',
      'Flag risks, dependencies, and unknowns explicitly; do not invent data or benchmarks.',
    ],
  },
  {
    id: 'marketing',
    name: 'Marketing, sales, and social media',
    builtin: true,
    description: 'Campaigns, posts, emails, and sales material.',
    optionalFields: ['context', 'audience', 'tone', 'outputFormat', 'constraints'],
    optionalExtras: [],
    essentials: [],
    qualityBar: [
      'Focus on benefits over features.',
      'Include exactly one clear call to action per piece.',
      'Do not invent statistics, customer quotes, awards, or product capabilities.',
    ],
  },
  {
    id: 'coding',
    name: 'Coding and software development',
    builtin: true,
    description: 'Writing, reviewing, and debugging code.',
    optionalFields: ['context', 'outputFormat', 'constraints', 'examples'],
    optionalExtras: [],
    essentials: [languageEssential],
    factSensitive: true,
    qualityBar: [
      'Produce complete, runnable code — no omitted sections, no pseudo-code.',
      'State the language and runtime versions the code targets.',
      'Do not invent libraries, functions, or parameters; if unsure about an API, say so and show how to verify it.',
      'Include brief usage notes and any setup steps.',
    ],
  },
  {
    id: 'data',
    name: 'Data analysis and spreadsheets',
    builtin: true,
    description: 'Analyzing numbers, building formulas, and interpreting results.',
    optionalFields: ['context', 'outputFormat', 'constraints', 'examples'],
    optionalExtras: [],
    essentials: [dataToolEssential, dataDescriptionEssential],
    factSensitive: true,
    qualityBar: [
      'Show the formulas, queries, or reasoning you use.',
      'State assumptions about the data explicitly.',
      'Never invent numbers; if data is missing, ask for it or flag the gap.',
    ],
  },
  {
    id: 'learning',
    name: 'Learning and tutoring',
    builtin: true,
    description: 'Explaining topics, practice, and coached study.',
    optionalFields: ['context', 'outputFormat', 'length', 'tone', 'constraints'],
    optionalExtras: [],
    essentials: [levelEssential],
    qualityBar: [
      'Explain step by step, building from fundamentals to specifics.',
      'Use at least one concrete example.',
      'End with one or two short questions to check understanding.',
    ],
  },
  {
    id: 'brainstorming',
    name: 'Brainstorming and creative writing',
    builtin: true,
    description: 'Ideas, names, stories, and creative drafts.',
    optionalFields: ['context', 'tone', 'outputFormat', 'constraints'],
    optionalExtras: [],
    essentials: [],
    qualityBar: [
      'Make the ideas genuinely distinct from each other, not variations on one theme.',
      'For each idea, add a one-line note on why it could work.',
      'Favor specific and actionable over generic.',
    ],
  },
  {
    id: 'image',
    name: 'Image generation and design',
    builtin: true,
    description: 'Descriptive prompts for image generation tools.',
    optionalFields: ['constraints'],
    optionalExtras: [compositionExtra, lightingExtra, paletteExtra, { ...aspectRatioEssential, when: ({ platform }) => platform.kind === 'chat' }],
    essentials: [visualStyleEssential, aspectRatioEssential],
    qualityBar: [
      'Keep the visual description concrete: subject, composition, style, lighting, color palette, and aspect ratio.',
      'Do not add text overlays, watermarks, or extra subjects that were not requested.',
    ],
  },
  {
    id: 'video',
    name: 'Video and storyboarding',
    builtin: true,
    description: 'Shot lists, scripts, and scene planning.',
    optionalFields: ['context', 'tone', 'outputFormat', 'length', 'constraints'],
    optionalExtras: [],
    essentials: [],
    qualityBar: [
      'Describe each shot visually: framing, camera movement, action, and any on-screen text or dialogue.',
      'Number scenes and shots clearly and include rough timings.',
    ],
  },
  {
    id: 'productivity',
    name: 'Productivity and planning',
    builtin: true,
    description: 'Schedules, priorities, and workflows.',
    optionalFields: ['context', 'outputFormat', 'constraints'],
    optionalExtras: [],
    essentials: [],
    qualityBar: [
      'Make every step concrete and immediately actionable.',
      'Order items by priority and note dependencies and time estimates.',
    ],
  },
  {
    id: 'summarization',
    name: 'Summarization',
    builtin: true,
    description: 'Condensing documents, threads, and meetings.',
    optionalFields: ['context', 'audience', 'length', 'outputFormat', 'constraints'],
    optionalExtras: [],
    essentials: [],
    factSensitive: true,
    qualityBar: [
      'Use only information present in the source material.',
      'Do not add interpretation the text does not support; note where the source is ambiguous.',
    ],
  },
  {
    id: 'translation',
    name: 'Translation and localization',
    builtin: true,
    description: 'Translating and adapting text for other languages and locales.',
    optionalFields: ['context', 'tone', 'outputFormat', 'constraints'],
    optionalExtras: [],
    essentials: [targetLanguageEssential, sourceLanguageEssential],
    qualityBar: [
      'Preserve meaning, tone, and formatting of the original.',
      'Adapt idioms and culture-specific phrases naturally rather than translating literally.',
      'Flag any term you left untranslated and explain why.',
    ],
  },
  {
    id: 'roleplay',
    name: 'Roleplay and simulations',
    builtin: true,
    description: 'Practice conversations and scenario simulations.',
    optionalFields: ['context', 'audience', 'tone', 'constraints'],
    optionalExtras: [],
    essentials: [],
    qualityBar: [
      'Stay in character for the whole roleplay.',
      'If asked something outside the scenario, redirect naturally back into it.',
      'Keep the scenario realistic; do not resolve conflicts too easily.',
    ],
  },
  {
    id: 'other',
    name: 'Other / custom',
    builtin: true,
    description: 'Anything that does not fit a category above.',
    optionalFields: ['context', 'audience', 'tone', 'outputFormat', 'length', 'constraints', 'examples'],
    optionalExtras: [],
    essentials: [],
    qualityBar: [
      'Be accurate and specific; do not invent facts.',
      'If something important is ambiguous, state your interpretation briefly.',
    ],
  },
]

export function categoryById(categories: CategoryDef[], id: string): CategoryDef | undefined {
  return categories.find((c) => c.id === id)
}
