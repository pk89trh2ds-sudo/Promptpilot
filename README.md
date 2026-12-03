# PromptPilot

PromptPilot helps you create complete, ready-to-use prompts for popular AI tools through a short guided workflow. It runs entirely in your browser: no backend, no accounts, no API keys, and no external AI calls.

## What it does

- **Guided creation** — you provide the goal, target platform, and category; PromptPilot asks only the category-specific follow-up questions it needs (for example, the language/stack for coding tasks, or visual style and aspect ratio for image tools), then optional details you can skip.
- **10 popular built-in platforms** (ChatGPT, Claude, Google Gemini, Microsoft Copilot, Perplexity, Grok, DeepSeek, Mistral Le Chat, Meta AI, Midjourney) plus unlimited custom platforms you can add, rename, and remove. Midjourney (and any custom image tool) gets a descriptive image prompt with parameters such as `--ar` and `--no`; chat tools get a structured prompt tailored per platform.
- **15 categories** (writing, research, business, marketing, coding, data analysis, learning, brainstorming, image generation, video, productivity, summarization, translation, roleplay, other/custom) plus custom categories.
- **No blanks, ever** — prompts are composed only from your answers plus fixed quality instructions. If required information is missing, you are asked before generation. A placeholder detector warns if your own text looks like a fill-in-the-blank.
- **Editable preview** before you copy or save; copy-to-clipboard with confirmation and an accessible manual-copy fallback.
- **Improve prompt** asks you targeted follow-up questions and rebuilds while preserving your original answers.
- **Library** with favorites, full-text search, and platform/category filters; duplicate, edit (updates in place), and delete (with confirmation).
- **Template library** with 25 complete real-world examples, and a **Random idea** button that loads a complete example straight to review.
- **Local persistence** — saved prompts, favorites, custom platforms/categories, and preferences live in your browser's localStorage, with JSON export and a one-click erase.

## Privacy

Everything runs in your browser. Prompts are composed locally on your device and stored only in this browser's localStorage. PromptPilot does not call any AI service, has no server, and no analytics. See the in-app Settings for the full notice.

## Development

```bash
npm install
npm run dev        # start dev server
npm test           # run the Vitest suite (unit + integration)
npm run build      # type-check and build for production
npm run preview    # serve the production build
npm run e2e        # optional Playwright browser smoke test (see below)
```

### Tests

`npm test` runs 41 tests covering:

- the prompt builder (structure, platform tailoring, image prompts, placeholder detection, essentials/follow-up logic for every template across every platform)
- storage operations and search/filter behavior
- full UI journeys: validation errors, required follow-ups, editable preview, copy confirmation and failure fallback, improve flow, start over, random idea, templates, library edit/duplicate/favorite/delete, search and filters, custom platform management, persistence, and privacy notice.

### Optional browser smoke test

`npm run e2e` walks the entire user journey with Playwright in Chromium at 1280×800 and 375×812, asserting behavior and the absence of console errors. It requires browser system dependencies: `npx playwright install --with-deps chromium` (needs root/sudo for the system packages).

## Stack

Vite + React 18 + TypeScript, plain CSS, Vitest + Testing Library, Playwright (optional E2E). No runtime dependencies beyond React.
