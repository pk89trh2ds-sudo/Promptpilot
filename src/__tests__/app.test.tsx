import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'

const clipboardWrite = vi.fn().mockResolvedValue(undefined)

function mockClipboard() {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: clipboardWrite },
    configurable: true,
  })
}

beforeEach(() => {
  window.localStorage.clear()
  clipboardWrite.mockClear()
  clipboardWrite.mockResolvedValue(undefined)
})

function setupUser() {
  const user = userEvent.setup()
  mockClipboard()
  return user
}

async function fillTaskStep(user: ReturnType<typeof userEvent.setup>, goal: string, category: string, platform: string) {
  await user.type(screen.getByLabelText(/what do you want to accomplish/i), goal)
  await user.selectOptions(screen.getByLabelText(/^category/i), category)
  await user.selectOptions(screen.getByLabelText(/target ai platform/i), platform)
}

async function createCodingPrompt(user: ReturnType<typeof userEvent.setup>) {
  await fillTaskStep(user, 'Write a helper that debounces an async function', 'coding', 'chatgpt')
  await user.click(screen.getByRole('button', { name: 'Next' }))

  const languageInput = screen.getByLabelText(/language or stack/i)
  expect(languageInput).toHaveValue('')
  await user.click(screen.getByRole('button', { name: 'Next' }))
  expect(await screen.findByText('This answer is needed to build a complete prompt.')).toBeInTheDocument()

  await user.type(languageInput, 'TypeScript (ES2022), no external libraries')
  await user.click(screen.getByRole('button', { name: 'Next' }))

  await user.click(screen.getByRole('button', { name: /generate prompt/i }))
  await screen.findByRole('heading', { name: 'Review your prompt' })
}

describe('App: create flow', () => {
  it('shows validation errors when the task step is incomplete', async () => {
    const user = setupUser()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Describe what you want to accomplish (at least 3 characters).')).toBeInTheDocument()
    expect(screen.getByText('Choose a category.')).toBeInTheDocument()
    expect(screen.getByText('Choose an AI platform.')).toBeInTheDocument()
  })

  it('blocks image platforms for non-image categories with a useful message', async () => {
    const user = setupUser()
    render(<App />)
    await fillTaskStep(user, 'Write a blog post about composting', 'writing-editing', 'midjourney')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(
      screen.getByText(/Midjourney generates images and cannot handle/i),
    ).toBeInTheDocument()
  })

  it('asks category-specific follow-ups, then builds an editable prompt', async () => {
    const user = setupUser()
    render(<App />)
    await createCodingPrompt(user)

    const preview = screen.getByLabelText(/editable prompt preview/i) as HTMLTextAreaElement
    expect(preview.value).toContain('## Task')
    expect(preview.value).toContain('Write a helper that debounces an async function')
    expect(preview.value).toContain('Language and stack: TypeScript (ES2022), no external libraries')
    expect(preview.value).toContain('Do not invent libraries, functions, or parameters')
    expect(preview.value).toMatch(/^\s*## Task/)

    await user.clear(preview)
    await user.type(preview, 'Custom edited prompt text')

    await user.click(screen.getByRole('button', { name: /save to library/i }))
    expect(screen.getByRole('heading', { name: 'Your library' })).toBeInTheDocument()
    expect(screen.getByText('Custom edited prompt text')).toBeInTheDocument()
    expect(JSON.parse(window.localStorage.getItem('promptpilot.prompts.v1') ?? '[]')).toHaveLength(1)
  })

  it('skips the follow-up step for categories without essentials', async () => {
    const user = setupUser()
    render(<App />)
    await fillTaskStep(user, 'Draft a short welcome email for new subscribers', 'writing-editing', 'grok')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('heading', { name: 'Optional details' })).toBeInTheDocument()
    expect(screen.getByLabelText(/intended audience/i)).toBeInTheDocument()
    expect(screen.queryByLabelText(/language or stack/i)).not.toBeInTheDocument()
  })

  it('discloses that prompts are composed locally', async () => {
    const user = setupUser()
    render(<App />)
    await fillTaskStep(user, 'Draft a short welcome email', 'writing-editing', 'grok')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('button', { name: /generate prompt/i }))
    expect(
      screen.getByText(/composed locally by promptpilot/i),
    ).toBeInTheDocument()
  })
})

describe('App: review actions', () => {
  it('copies with confirmation and falls back gracefully', async () => {
    const user = setupUser()
    render(<App />)
    await fillTaskStep(user, 'Draft a short welcome email', 'writing-editing', 'grok')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('button', { name: /generate prompt/i }))

    await user.click(screen.getByRole('button', { name: /copy to clipboard/i }))
    expect(await screen.findByRole('button', { name: /copied ✓/i })).toBeInTheDocument()
    expect(clipboardWrite).toHaveBeenCalledTimes(1)

    clipboardWrite.mockRejectedValueOnce(new Error('denied'))
    await user.click(screen.getByRole('button', { name: /cop/i }))
    expect(
      await screen.findByText(/copy failed\. select the prompt text/i),
    ).toBeInTheDocument()
  })

  it('improves the prompt only through user answers, preserving intent', async () => {
    const user = setupUser()
    render(<App />)
    await fillTaskStep(user, 'Draft a short welcome email', 'writing-editing', 'grok')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('button', { name: /generate prompt/i }))

    await user.click(screen.getByRole('button', { name: /improve prompt/i }))
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'Improve this prompt' })).toBeInTheDocument()
    await user.type(within(dialog).getByLabelText(/^tone or style/i), 'Warm and plain-spoken')
    await user.click(within(dialog).getByRole('button', { name: /apply answers/i }))

    const preview = screen.getByLabelText(/editable prompt preview/i) as HTMLTextAreaElement
    expect(preview.value).toContain('Draft a short welcome email')
    expect(preview.value).toContain('Warm and plain-spoken')
  })

  it('preserves intent when improve is applied without new answers', async () => {
    const user = setupUser()
    render(<App />)
    await fillTaskStep(user, 'Draft a short welcome email', 'writing-editing', 'grok')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('button', { name: /generate prompt/i }))
    const before = (screen.getByLabelText(/editable prompt preview/i) as HTMLTextAreaElement).value

    await user.click(screen.getByRole('button', { name: /improve prompt/i }))
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getAllByRole('textbox').length).toBeGreaterThan(0)
    await user.click(within(dialog).getByRole('button', { name: /apply answers/i }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText(/no changes made/i)).toBeInTheDocument()
    expect((screen.getByLabelText(/editable prompt preview/i) as HTMLTextAreaElement).value).toBe(before)
  })

  it('start over resets the wizard', async () => {
    const user = setupUser()
    render(<App />)
    await fillTaskStep(user, 'Draft a short welcome email', 'writing-editing', 'grok')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('button', { name: /generate prompt/i }))
    await user.click(screen.getAllByRole('button', { name: 'Start over' })[0])
    expect(screen.getByRole('heading', { name: 'What do you need?' })).toBeInTheDocument()
    expect(screen.getByLabelText(/what do you want to accomplish/i)).toHaveValue('')
  })
})

describe('App: random idea and templates', () => {
  it('loads a complete random idea straight to review', async () => {
    const user = setupUser()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /random idea/i }))
    expect(screen.getByRole('heading', { name: 'Review your prompt' })).toBeInTheDocument()
    const preview = screen.getByLabelText(/editable prompt preview/i) as HTMLTextAreaElement
    expect(preview.value.length).toBeGreaterThan(100)
    expect(preview.value).not.toMatch(/\[[^\]]*\]|_{3,}|TODO/)
    expect(screen.getByText(/random idea loaded/i)).toBeInTheDocument()
  })

  it('lists templates and generates a complete prompt from one', async () => {
    const user = setupUser()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Templates' }))
    expect(screen.getByRole('heading', { name: 'Template library' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /use this template/i }).length).toBeGreaterThanOrEqual(15)

    await user.click(screen.getAllByRole('button', { name: /use this template/i })[0])
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Review your prompt' })).toBeInTheDocument()
    })
    const preview = screen.getByLabelText(/editable prompt preview/i) as HTMLTextAreaElement
    expect(preview.value).not.toMatch(/\[[^\]]*\]|_{3,}|TODO/)
  })
})

async function saveOne(user: ReturnType<typeof userEvent.setup>) {
    await fillTaskStep(user, 'Draft a short welcome email', 'writing-editing', 'grok')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('button', { name: /generate prompt/i }))
    await user.click(screen.getByRole('button', { name: /save to library/i }))
}

describe('App: library management', () => {
  it('edits, duplicates, favorites, and deletes saved prompts', async () => {
    const user = setupUser()
    render(<App />)
    await saveOne(user)

    await user.click(screen.getByRole('button', { name: 'Edit' }))
    expect(screen.getByRole('heading', { name: 'Review your prompt' })).toBeInTheDocument()
    expect(
      (screen.getByLabelText(/editable prompt preview/i) as HTMLTextAreaElement).value.length,
    ).toBeGreaterThan(50)
    await user.click(screen.getByRole('button', { name: /save changes/i }))
    expect(screen.getByText(/prompt updated in your library\./i)).toBeInTheDocument()
    expect(document.querySelectorAll('.prompt-card')).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Duplicate' }))
    expect(screen.getByText(/prompt duplicated\./i)).toBeInTheDocument()
    expect(screen.getByText(/welcome email \(copy\)/i)).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: /add .* to favorites/i })[0])
    expect(screen.getAllByRole('button', { name: /remove .* from favorites/i })[0]).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0])
    await user.click(screen.getByRole('button', { name: /yes, delete/i }))
    expect(screen.getByText('Prompt deleted.')).toBeInTheDocument()
    expect(document.querySelectorAll('.prompt-card')).toHaveLength(1)
  })

  it('searches and filters the library', async () => {
    const user = setupUser()
    render(<App />)
    await saveOne(user)
    await user.click(screen.getByRole('button', { name: 'Create prompt' }))
    await fillTaskStep(user, 'Build a watercolor fox image', 'image', 'midjourney')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.type(screen.getByRole('textbox', { name: /visual style/i }), 'Watercolor painting')
    await user.click(screen.getByRole('button', { name: '3:2' }))
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('button', { name: /generate prompt/i }))
    await user.click(screen.getByRole('button', { name: /save to library/i }))

    await user.type(screen.getByLabelText(/search prompts/i), 'watercolor')
    expect(document.querySelectorAll('.prompt-card')).toHaveLength(1)
    expect(screen.queryAllByText('Draft a short welcome email')).toHaveLength(0)

    await user.clear(screen.getByLabelText(/search prompts/i))
    await user.selectOptions(screen.getByLabelText('Platform'), 'grok')
    expect(document.querySelectorAll('.prompt-card')).toHaveLength(1)
    expect(screen.getAllByText('Draft a short welcome email').length).toBeGreaterThan(0)
    expect(screen.queryByText(/watercolor fox image/i)).not.toBeInTheDocument()
  })
})

describe('App: settings and persistence', () => {
  it('adds a custom platform and offers it in the wizard', async () => {
    const user = setupUser()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Settings' }))
    await user.type(screen.getByLabelText('Platform name'), 'MyCorp Assistant')
    await user.click(screen.getByRole('button', { name: 'Add platform' }))
    expect(screen.getByText('Custom platform added.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Create prompt' }))
    const platformSelect = screen.getByLabelText(/target ai platform/i) as HTMLSelectElement
    const option = Array.from(platformSelect.options).find((o) => o.value.startsWith('custom-'))
    expect(option?.textContent).toContain('MyCorp Assistant')
    expect(window.localStorage.getItem('promptpilot.platforms.v1')).toContain('MyCorp Assistant')
  })

  it('rejects duplicate custom platforms with a visible error', async () => {
    const user = setupUser()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Settings' }))
    await user.type(screen.getByLabelText('Platform name'), 'Grok')
    await user.click(screen.getByRole('button', { name: 'Add platform' }))
    expect(screen.getByText('A platform with this name already exists.')).toBeInTheDocument()
  })

  it('shows the full privacy notice', async () => {
    const user = setupUser()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Settings' }))
    expect(screen.getByText(/runs entirely in your browser/i)).toBeInTheDocument()
    expect(screen.getByText(/no backend, no account system, no analytics/i)).toBeInTheDocument()
  })

  it('erases all local data', async () => {
    const user = setupUser()
    render(<App />)
    await saveOne(user)
    await user.click(screen.getByRole('button', { name: 'Settings' }))
    await user.click(screen.getByRole('button', { name: /erase all local data/i }))
    await user.click(screen.getByRole('button', { name: /erase everything/i }))
    expect(screen.getByText('All local data erased.')).toBeInTheDocument()
    expect(JSON.parse(window.localStorage.getItem('promptpilot.prompts.v1') ?? '"x"')).toEqual([])
  })
})
