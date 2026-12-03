import { chromium } from 'playwright'

const BASE = process.env.BASE_URL ?? 'http://localhost:4173'

const viewports = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'mobile', width: 375, height: 812 },
]

async function runJourney(page, { name }) {
  const errors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`)
  })
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))

  await page.goto(BASE, { waitUntil: 'networkidle' })

  // Task step
  await page.getByLabel(/what do you want to accomplish/i).fill('Write a helper that debounces an async function')
  await page.getByLabel(/^category/i).selectOption('coding')
  await page.getByLabel(/target ai platform/i).selectOption('chatgpt')
  await page.screenshot({ path: `/tmp/pp-${name}-1-task.png`, fullPage: true })

  // Essential follow-up: refuse to proceed without an answer
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('heading', { name: 'A few specifics I need' }).waitFor()
  await page.getByRole('button', { name: 'Next' }).click()
  const essentialError = await page.getByText('This answer is needed to build a complete prompt.').isVisible()
  if (!essentialError) throw new Error('essential question did not block empty answer')
  await page.getByLabel(/language or stack/i).fill('TypeScript (ES2022), no external libraries')
  await page.screenshot({ path: `/tmp/pp-${name}-2-questions.png`, fullPage: true })

  // Optional details step
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('heading', { name: 'Optional details' }).waitFor()
  await page.getByLabel('Output format').fill('Complete code with a short usage example')

  // Generate and inspect the review
  await page.getByRole('button', { name: /generate prompt/i }).click()
  await page.getByRole('heading', { name: 'Review your prompt' }).waitFor()
  const preview = await page.getByLabel(/editable prompt preview/i).inputValue()
  if (!preview.includes('## Task') || !preview.includes('debounces an async function')) {
    throw new Error('generated prompt incomplete')
  }
  if (/\[[^\]]*\]|_{3,}|TODO/.test(preview)) throw new Error('generated prompt contains placeholders')
  if (!preview.includes('not been sent to ChatGPT')) throw new Error('local composition disclosure missing')
  await page.screenshot({ path: `/tmp/pp-${name}-3-review.png`, fullPage: true })

  // Copy with confirmation
  await page.getByRole('button', { name: /copy to clipboard/i }).click()
  await page.getByRole('button', { name: /copied/i }).waitFor({ timeout: 5000 })

  // Edit the preview, then save
  await page.getByLabel(/editable prompt preview/i).fill(preview + '\n\n(Prefixed by my own note.)')
  await page.getByRole('button', { name: /save to library/i }).click()
  await page.getByRole('heading', { name: 'Your library' }).waitFor()
  await page.getByText(/prompt saved to your library/i).waitFor()
  await page.screenshot({ path: `/tmp/pp-${name}-4-library.png`, fullPage: true })

  // Search and filter
  await page.getByLabel(/search prompts/i).fill('debounce')
  const cardCount = await page.locator('.prompt-card').count()
  if (cardCount !== 1) throw new Error(`expected 1 search result, got ${cardCount}`)
  await page.getByLabel(/search prompts/i).fill('')

  // Favorite toggle
  await page.getByRole('button', { name: /add .* to favorites/i }).first().click()
  await page.getByRole('button', { name: /remove .* from favorites/i }).first().waitFor()

  // Templates -> complete prompt, no follow-ups needed
  await page.getByRole('button', { name: 'Templates' }).click()
  await page.getByRole('heading', { name: 'Template library' }).waitFor()
  const useButtons = await page.getByRole('button', { name: /use this template/i }).count()
  if (useButtons < 15) throw new Error(`expected at least 15 templates, got ${useButtons}`)
  await page.getByRole('button', { name: /use this template/i }).first().click()
  await page.getByRole('heading', { name: 'Review your prompt' }).waitFor()
  const templatePrompt = await page.getByLabel(/editable prompt preview/i).inputValue()
  if (templatePrompt.length < 200) throw new Error('template prompt too short')
  await page.screenshot({ path: `/tmp/pp-${name}-5-template.png`, fullPage: true })

  // Random idea also lands on a complete prompt
  await page.getByRole('button', { name: 'Start over' }).first().click()
  await page.getByRole('button', { name: /random idea/i }).click()
  await page.getByRole('heading', { name: 'Review your prompt' }).waitFor()

  // Settings: add a custom platform, verify privacy notice
  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByLabel('Platform name').fill('MyCorp Assistant')
  await page.getByRole('button', { name: 'Add platform' }).click()
  await page.getByText('Custom platform added.').waitFor()
  await page.getByText(/runs entirely in your browser/i).waitFor()
  await page.screenshot({ path: `/tmp/pp-${name}-6-settings.png`, fullPage: true })

  // Custom platform usable in the wizard
  await page.getByRole('button', { name: 'Create prompt' }).click()
  const options = await page.getByLabel(/target ai platform/i).locator('option').allTextContents()
  if (!options.some((o) => o.includes('MyCorp Assistant'))) throw new Error('custom platform missing from wizard')

  return errors
}

const browser = await chromium.launch()
let failed = false
for (const vp of viewports) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } })
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE })
  const page = await context.newPage()
  try {
    const errors = await runJourney(page, { name: vp.name })
    if (errors.length > 0) {
      failed = true
      console.log(`[${vp.name}] JOURNEY PASSED but console errors found:`)
      errors.forEach((e) => console.log('  ' + e))
    } else {
      console.log(`[${vp.name} ${vp.width}x${vp.height}] PASS — full journey, no console errors`)
    }
  } catch (err) {
    failed = true
    console.log(`[${vp.name}] FAIL: ${err.message}`)
    await page.screenshot({ path: `/tmp/pp-${name || vp.name}-failure.png`, fullPage: true }).catch(() => {})
  }
  await context.close()
}
await browser.close()
process.exit(failed ? 1 : 0)
