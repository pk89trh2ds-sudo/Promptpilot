import { preview } from 'vite'

const server = await preview({ preview: { port: 4173, strictPort: true } })
const base = 'http://localhost:4173'

async function check(path, expectIncludes) {
  const res = await fetch(base + path)
  if (!res.ok) throw new Error(`${path} -> ${res.status}`)
  const text = await res.text()
  for (const needle of expectIncludes) {
    if (!text.includes(needle)) throw new Error(`${path} is missing "${needle}"`)
  }
  console.log(`OK ${path} (${res.status}, ${text.length} bytes)`)
  return text
}

const html = await check('/', [
  '<title>PromptPilot',
  'id="root"',
  'name="description"',
])
const assetMatch = html.match(/src="(\/assets\/[^"]+\.js)"/)
if (!assetMatch) throw new Error('no JS asset reference found in index.html')
const js = await check(assetMatch[1], [
  'PromptPilot',
  'Quality expectations',
  'promptpilot.prompts.v1',
  'Midjourney',
])
if (!js.includes('--ar')) throw new Error('image prompt builder missing from bundle')
const cssMatch = html.match(/href="(\/assets\/[^"]+\.css)"/)
if (cssMatch) {
  const css = await check(cssMatch[1], ['@media (max-width: 720px)', 'max-width: 720px'])
  console.log('responsive breakpoint present:', css.includes('@media (max-width: 720px)'))
}

await server.close()
console.log('PRODUCTION BUILD SERVES CORRECTLY')
