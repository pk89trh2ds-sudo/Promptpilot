import type { Platform } from '../types'

export const BUILTIN_PLATFORMS: Platform[] = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    kind: 'chat',
    builtin: true,
    notes: ['If anything essential is ambiguous, ask me a clarifying question before producing the main output.'],
  },
  {
    id: 'claude',
    name: 'Claude',
    kind: 'chat',
    builtin: true,
    notes: ['Think through the problem step by step where it helps, and structure the answer with clear headings.'],
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    kind: 'chat',
    builtin: true,
    notes: ['Use clear headings and bullet points, and keep the response focused on the task.'],
  },
  {
    id: 'copilot',
    name: 'Microsoft Copilot',
    kind: 'chat',
    builtin: true,
    notes: ['Keep the response practical and concise, and note where up-to-date web information would change the answer.'],
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    kind: 'chat',
    builtin: true,
    notes: ['Search the web for current information and cite sources with links.', 'Clearly separate sourced facts from your own synthesis.'],
  },
  {
    id: 'grok',
    name: 'Grok',
    kind: 'chat',
    builtin: true,
    notes: ['Be direct and concise; skip the preamble.'],
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    kind: 'chat',
    builtin: true,
    notes: ['Work through the problem step by step before the final answer, keeping the reasoning visible but tight.'],
  },
  {
    id: 'mistral',
    name: 'Mistral Le Chat',
    kind: 'chat',
    builtin: true,
    notes: ['Be concise and direct; use bullet points for any list.'],
  },
  {
    id: 'meta',
    name: 'Meta AI',
    kind: 'chat',
    builtin: true,
    notes: ['Keep the tone conversational and easy to skim.'],
  },
  {
    id: 'midjourney',
    name: 'Midjourney',
    kind: 'image',
    builtin: true,
    notes: [],
  },
]

export const PLATFORM_KIND_LABEL: Record<Platform['kind'], string> = {
  chat: 'Chat assistant',
  image: 'Image generation',
}
