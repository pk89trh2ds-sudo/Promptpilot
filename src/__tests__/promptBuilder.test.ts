import { describe, expect, it } from 'vitest'
import { BUILTIN_PLATFORMS } from '../lib/platforms'
import { BUILTIN_CATEGORIES } from '../lib/categories'
import { TEMPLATES } from '../lib/templates'
import { buildPrompt, containsPlaceholder, missingEssentials, suggestTitle, uid } from '../lib/promptBuilder'
import type { PromptSpec } from '../types'

const platform = (id: string) => {
  const p = BUILTIN_PLATFORMS.find((x) => x.id === id)
  if (!p) throw new Error(`unknown platform ${id}`)
  return p
}
const category = (id: string) => {
  const c = BUILTIN_CATEGORIES.find((x) => x.id === id)
  if (!c) throw new Error(`unknown category ${id}`)
  return c
}

describe('placeholder guard', () => {
  it('detects common fill-in-the-blank markers', () => {
    expect(containsPlaceholder('[ADD DETAILS]')).toBe(true)
    expect(containsPlaceholder('[INSERT TOPIC]')).toBe(true)
    expect(containsPlaceholder('{{name}}')).toBe(true)
    expect(containsPlaceholder('<topic>')).toBe(true)
    expect(containsPlaceholder('write about ____ here')).toBe(true)
    expect(containsPlaceholder('TODO later')).toBe(true)
    expect(containsPlaceholder('A calm lake at dawn')).toBe(false)
    expect(containsPlaceholder('## Quality expectations')).toBe(false)
  })
})

describe('buildPrompt for chat platforms', () => {
  const spec: PromptSpec = {
    goal: 'Draft a follow-up email to a client',
    platformId: 'chatgpt',
    categoryId: 'writing-editing',
    fields: {
      audience: 'A long-time client',
      tone: 'Warm, professional, brief',
      outputFormat: 'Email draft with a subject line',
      length: 'Under 150 words',
      constraints: 'No pressure tactics\nOne clear question at the end',
      examples: 'Previous email thread pasted below',
      context: 'Project timeline is the open question',
    },
  }

  it('includes every supplied answer and the structure sections', () => {
    const { prompt, warnings } = buildPrompt(spec, platform('chatgpt'), category('writing-editing'))
    expect(warnings).toEqual([])
    expect(prompt).toContain('## Task')
    expect(prompt).toContain('Draft a follow-up email to a client')
    expect(prompt).toContain('A long-time client')
    expect(prompt).toContain('Warm, professional, brief')
    expect(prompt).toContain('Email draft with a subject line')
    expect(prompt).toContain('Under 150 words')
    expect(prompt).toContain('- No pressure tactics')
    expect(prompt).toContain('- One clear question at the end')
    expect(prompt).toContain('Previous email thread pasted below')
    expect(prompt).toContain('## Quality expectations')
  })

  it('omits sections the user did not fill in', () => {
    const { prompt } = buildPrompt(
      { goal: 'Summarize my meeting notes', platformId: 'grok', categoryId: 'summarization', fields: {} },
      platform('grok'),
      category('summarization'),
    )
    expect(prompt).not.toContain('## Audience')
    expect(prompt).not.toContain('## Output')
    expect(prompt).not.toContain('## Reference material')
    expect(prompt).toContain('## Task')
    expect(prompt).toContain('Use only information present in the source material.')
  })

  it('adds platform-specific guidance for Perplexity and fact-safety for research', () => {
    const { prompt } = buildPrompt(
      { goal: 'Compare heat pumps and gas boilers', platformId: 'perplexity', categoryId: 'research', fields: {} },
      platform('perplexity'),
      category('research'),
    )
    expect(prompt).toContain('cite sources with links')
    expect(prompt).toContain('never fabricate sources')
    expect(prompt).toContain('Clearly separate verified facts from inference')
  })

  it('carries coding essentials and fact-safety rules into the prompt', () => {
    const { prompt } = buildPrompt(
      {
        goal: 'Write a debounce helper',
        platformId: 'claude',
        categoryId: 'coding',
        fields: { language: 'TypeScript (ES2022), no external libraries' },
      },
      platform('claude'),
      category('coding'),
    )
    expect(prompt).toContain('Language and stack: TypeScript (ES2022), no external libraries')
    expect(prompt).toContain('Produce complete, runnable code')
    expect(prompt).toContain('Do not invent libraries, functions, or parameters')
  })

  it('never emits placeholder markers for any template on any platform', () => {
    for (const template of TEMPLATES) {
      for (const p of BUILTIN_PLATFORMS) {
        const cat = category(template.spec.categoryId)
        if (p.kind === 'image' && cat.id !== 'image') continue
        const { prompt } = buildPrompt(template.spec, p, cat)
        expect(containsPlaceholder(prompt)).toBe(false)
        expect(prompt.trim().length).toBeGreaterThan(40)
      }
    }
  })
})

describe('buildPrompt for image generation', () => {
  it('builds a single descriptive Midjourney line with parameters and --no', () => {
    const { prompt } = buildPrompt(
      {
        goal: 'Create an image of a red fox asleep on a stone wall.',
        platformId: 'midjourney',
        categoryId: 'image',
        fields: {
          visualStyle: 'Watercolor painting',
          composition: 'Close-up, fox off-center',
          lighting: 'Soft golden dawn light',
          palette: 'Muted greens and warm oranges',
          aspectRatio: '3:2',
          constraints: 'people, text',
        },
      },
      platform('midjourney'),
      category('image'),
    )
    expect(prompt).toContain('red fox asleep on a stone wall')
    expect(prompt).not.toContain('Create an image of')
    expect(prompt).toContain('Watercolor painting')
    expect(prompt).toContain('--ar 3:2')
    expect(prompt).toContain('--no people, text')
    expect(prompt).not.toContain('## ')
  })

  it('builds a structured image prompt for chat platforms', () => {
    const { prompt } = buildPrompt(
      {
        goal: 'A cozy reading nook by a window',
        platformId: 'chatgpt',
        categoryId: 'image',
        fields: { visualStyle: 'Digital illustration', aspectRatio: '16:9' },
      },
      platform('chatgpt'),
      category('image'),
    )
    expect(prompt).toContain('## Visual direction')
    expect(prompt).toContain('- Style: Digital illustration')
    expect(prompt).toContain('- Aspect ratio: 16:9')
  })
})

describe('missingEssentials', () => {
  it('asks for coding language when missing', () => {
    const spec: PromptSpec = { goal: 'Write a scraper', platformId: 'chatgpt', categoryId: 'coding', fields: {} }
    const missing = missingEssentials(spec, category('coding'), platform('chatgpt'))
    expect(missing.map((f) => f.key)).toEqual(['language'])
    expect(missing[0].question).toContain('programming language')
  })

  it('stops asking once essentials are answered', () => {
    const spec: PromptSpec = {
      goal: 'Write a scraper',
      platformId: 'chatgpt',
      categoryId: 'coding',
      fields: { language: 'Python 3' },
    }
    expect(missingEssentials(spec, category('coding'), platform('chatgpt'))).toEqual([])
  })

  it('asks for data tool and data description for data analysis', () => {
    const spec: PromptSpec = { goal: 'Find my best-selling month', platformId: 'chatgpt', categoryId: 'data', fields: {} }
    expect(missingEssentials(spec, category('data'), platform('chatgpt')).map((f) => f.key)).toEqual([
      'dataTool',
      'dataDescription',
    ])
  })

  it('asks for target language for translation', () => {
    const spec: PromptSpec = { goal: 'Translate my emails', platformId: 'deepseek', categoryId: 'translation', fields: {} }
    expect(missingEssentials(spec, category('translation'), platform('deepseek')).map((f) => f.key)).toEqual([
      'targetLanguage',
      'sourceLanguage',
    ])
  })

  it('requires aspect ratio only for image platforms', () => {
    const spec: PromptSpec = {
      goal: 'A fox in a forest',
      platformId: 'midjourney',
      categoryId: 'image',
      fields: { visualStyle: 'Watercolor' },
    }
    const onMidjourney = missingEssentials(spec, category('image'), platform('midjourney')).map((f) => f.key)
    const onChatGpt = missingEssentials(spec, category('image'), platform('chatgpt')).map((f) => f.key)
    expect(onMidjourney).toContain('aspectRatio')
    expect(onMidjourney).not.toContain('visualStyle')
    expect(onChatGpt).not.toContain('aspectRatio')
  })

  it('has no essentials for writing tasks', () => {
    const spec: PromptSpec = { goal: 'Draft an email', platformId: 'chatgpt', categoryId: 'writing-editing', fields: {} }
    expect(missingEssentials(spec, category('writing-editing'), platform('chatgpt'))).toEqual([])
  })
})

describe('misc helpers', () => {
  it('suggests short titles', () => {
    expect(suggestTitle('Short goal')).toBe('Short goal')
    expect(suggestTitle('word '.repeat(30)).length).toBeLessThanOrEqual(60)
  })

  it('generates unique ids', () => {
    expect(uid()).not.toBe(uid())
  })
})
