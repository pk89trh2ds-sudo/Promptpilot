import type { PromptSpec } from '../types'

export interface Template {
  id: string
  title: string
  spec: PromptSpec
}

export const TEMPLATES: Template[] = [
  {
    id: 'tpl-writing-followup-email',
    title: 'Polite follow-up email to a quiet client',
    spec: {
      goal: 'Draft a polite follow-up email to a client who has not replied to my last two messages about the project timeline',
      platformId: 'chatgpt',
      categoryId: 'writing-editing',
      fields: {
        audience: 'A long-time client at a mid-size company who is friendly but slow to respond',
        tone: 'Warm, professional, and brief',
        length: 'Under 150 words',
        constraints: 'No pressure tactics; end with one clear, easy question they can answer quickly',
      },
    },
  },
  {
    id: 'tpl-writing-blog-intro',
    title: 'Tighten a blog post introduction',
    spec: {
      goal: 'Rewrite the introduction of my blog post so it hooks the reader in the first two sentences and states what they will learn',
      platformId: 'claude',
      categoryId: 'writing-editing',
      fields: {
        audience: 'Small-business owners who are new to bookkeeping software',
        tone: 'Plain, direct, no hype',
        constraints: 'Keep it under 120 words; do not use the phrases "in today’s world" or "look no further"',
        examples:
          'Current introduction:\nBookkeeping is important for every business. Many people struggle with it. In this post we will talk about software that can help you with your bookkeeping needs.',
      },
    },
  },
  {
    id: 'tpl-research-heat-pumps',
    title: 'Heat pumps vs gas boilers for a cold climate',
    spec: {
      goal: 'Compare air-source heat pumps and gas boilers for home heating in a cold climate, including running costs and lifespan',
      platformId: 'perplexity',
      categoryId: 'research',
      fields: {
        context: 'For a homeowner in a region with winters that regularly drop below freezing, deciding on a heating replacement this year',
        outputFormat: 'A short comparison table followed by three bullet takeaways',
        length: 'About 300 words',
        constraints: 'Use typical ranges rather than single precise numbers, and state what the ranges depend on',
      },
    },
  },
  {
    id: 'tpl-research-market-entry',
    title: 'Research question checklist before entering a market',
    spec: {
      goal: 'List the key questions I should answer before selling my software product in a new country, grouped by theme',
      platformId: 'gemini',
      categoryId: 'research',
      fields: {
        context: 'A small B2B SaaS company with 4 employees, no legal or tax staff, considering its first market outside its home country',
        outputFormat: 'Grouped checklist with 4 to 6 questions per group',
        constraints: 'Flag which questions need local professional advice, such as tax or employment law',
      },
    },
  },
  {
    id: 'tpl-business-support-sla',
    title: '90-day plan to cut support response times',
    spec: {
      goal: 'Outline a 90-day plan to reduce our customer support first-response time',
      platformId: 'gemini',
      categoryId: 'business',
      fields: {
        context: 'Team of 6 support agents, average first reply is currently 9 hours, tickets arrive by email and a shared inbox',
        outputFormat: 'Prioritized list of actions with an owner role and a success metric for each',
        constraints: 'Assume no new hires; prefer process and tooling changes over headcount',
      },
    },
  },
  {
    id: 'tpl-business-pricing-review',
    title: 'Decide between two pricing changes',
    spec: {
      goal: 'Help me decide whether to raise prices by 15% for all customers or introduce a higher tier only for new customers',
      platformId: 'claude',
      categoryId: 'business',
      fields: {
        context: 'B2B service with 40 customers on flat monthly contracts; most signed 2 or more years ago; churn in the last year was 2 customers',
        audience: 'Me and my co-founder making the decision this month',
        outputFormat: 'A short comparison of risks and upside for each option, then a recommendation with reasoning',
        constraints: 'Distinguish what we know from our own data versus general assumptions',
      },
    },
  },
  {
    id: 'tpl-marketing-linkedin-webinar',
    title: 'LinkedIn posts for an onboarding webinar',
    spec: {
      goal: 'Write five LinkedIn post ideas announcing a free 30-minute onboarding webinar for our scheduling software',
      platformId: 'copilot',
      categoryId: 'marketing',
      fields: {
        audience: 'Office managers at companies with 20 to 200 employees who juggle shift scheduling',
        tone: 'Practical and low-hype',
        outputFormat: 'Five post drafts, each under 120 words, each with a hook line and a call to action',
        constraints: 'No exclamation marks; do not invent statistics, quotes, or customer names',
      },
    },
  },
  {
    id: 'tpl-marketing-cold-email',
    title: 'Cold email to local restaurants',
    spec: {
      goal: 'Write a cold email introducing my POS inventory add-on to independent restaurant owners',
      platformId: 'grok',
      categoryId: 'marketing',
      fields: {
        audience: 'Owner-operators of single-location restaurants who handle ordering themselves',
        tone: 'Respectful of their time, concrete, no corporate language',
        length: 'Under 120 words',
        outputFormat: 'Subject line plus email body',
        constraints: 'One specific benefit instead of a feature list; a low-commitment call to action such as a 15-minute call',
      },
    },
  },
  {
    id: 'tpl-coding-debounce',
    title: 'Debounce an async function in TypeScript',
    spec: {
      goal: 'Write a function that debounces an async function so that rapid calls cancel the pending previous call',
      platformId: 'claude',
      categoryId: 'coding',
      fields: {
        language: 'TypeScript targeting ES2022, standard library only, no external packages',
        outputFormat: 'Complete code with a short usage example and a note on the returned types',
        constraints: 'Preserve the wrapped function’s parameter types; a rejected call must not crash later calls',
      },
    },
  },
  {
    id: 'tpl-coding-sql-report',
    title: 'SQL query for monthly signups by plan',
    spec: {
      goal: 'Write a query that reports monthly signups broken down by subscription plan for the last 12 months',
      platformId: 'chatgpt',
      categoryId: 'coding',
      fields: {
        language: 'PostgreSQL 15',
        context: 'Tables: users (id, email, created_at), subscriptions (user_id, plan_name, started_at, canceled_at)',
        outputFormat: 'One query, plus one sentence explaining how to read each column of the result',
        constraints: 'Count a signup in the month the user was created; include months with zero signups',
      },
    },
  },
  {
    id: 'tpl-data-sales-spreadsheet',
    title: 'Find growing and shrinking product categories',
    spec: {
      goal: 'Analyze my monthly sales spreadsheet to find which product categories are growing and which are shrinking',
      platformId: 'chatgpt',
      categoryId: 'data',
      fields: {
        dataTool: 'Spreadsheet (Excel / Google Sheets)',
        dataDescription: 'One sheet, columns: Month (YYYY-MM), Category, Units sold, Revenue. One row per category per month, 24 months of history',
        outputFormat: 'Step-by-step instructions with the exact formulas to type, then a short plain-English explanation of how to interpret the results',
        constraints: 'Use formulas that work in both Excel and Google Sheets',
      },
    },
  },
  {
    id: 'tpl-data-survey-results',
    title: 'Interpret survey results honestly',
    spec: {
      goal: 'Help me interpret results from a customer satisfaction survey and decide what to fix first',
      platformId: 'deepseek',
      categoryId: 'data',
      fields: {
        dataTool: 'Python (pandas)',
        dataDescription:
          'CSV with 312 responses: rating_1_to_5 for overall satisfaction, plus columns for plan type, tenure in months, and one free-text comment',
        outputFormat: 'Analysis plan first, then code, then guidance on which findings would be strong versus weak evidence',
        constraints: 'Point out where the sample size is too small to draw conclusions',
      },
    },
  },
  {
    id: 'tpl-learning-cookies-sessions',
    title: 'Learn how cookies and sessions work',
    spec: {
      goal: 'Explain how HTTP cookies and server sessions work together to keep a user logged in',
      platformId: 'mistral',
      categoryId: 'learning',
      fields: {
        level: 'Know some basics',
        length: 'Under 500 words',
        outputFormat: 'Plain-English explanation with a small text diagram of the request flow, then two review questions',
        tone: 'Patient and concrete, with a real-world analogy',
      },
    },
  },
  {
    id: 'tpl-learning-interview-prep',
    title: 'Practice explaining a project in an interview',
    spec: {
      goal: 'Help me practice explaining a project I led in a job interview, and give feedback on my answers',
      platformId: 'chatgpt',
      categoryId: 'learning',
      fields: {
        level: 'Comfortable with the fundamentals',
        context: 'Project: migrated a hand-built reporting spreadsheet to a small internal web tool for a 12-person operations team',
        outputFormat: 'You play the interviewer; after three questions, stop and give structured feedback on clarity and structure',
        tone: 'Realistic interview setting, constructive feedback',
      },
    },
  },
  {
    id: 'tpl-brainstorm-offsite',
    title: 'Unusual team offsite activities',
    spec: {
      goal: 'Give me 10 unusual team-offsite activities for a remote-first company of 25 people meeting in person for two days',
      platformId: 'grok',
      categoryId: 'brainstorming',
      fields: {
        context: 'Mixed ages and fitness levels; people are flying in, so nothing that needs special equipment',
        constraints: 'Budget of 150 per person; nothing physically demanding; avoid trust falls and escape rooms',
        outputFormat: 'Numbered list, one line per idea plus a one-line note on why it works for this group',
      },
    },
  },
  {
    id: 'tpl-brainstorm-product-names',
    title: 'Product name candidates',
    spec: {
      goal: 'Suggest 12 name candidates for a note-taking app aimed at PhD students',
      platformId: 'gemini',
      categoryId: 'brainstorming',
      fields: {
        tone: 'Serious but memorable; no made-up vowel-heavy startup names',
        constraints: 'Each name must be easy to spell out loud on a call; flag any name you suspect is already a well-known product',
        outputFormat: 'Table with columns: name, one-line rationale',
      },
    },
  },
  {
    id: 'tpl-image-fox-watercolor',
    title: 'Watercolor fox at dawn',
    spec: {
      goal: 'A red fox curled up asleep on a mossy stone wall',
      platformId: 'midjourney',
      categoryId: 'image',
      fields: {
        visualStyle: 'Watercolor painting',
        composition: 'Close-up, fox positioned off-center to the right, soft open space on the left',
        lighting: 'Soft golden dawn light with light mist',
        palette: 'Muted greens, warm oranges, soft grey',
        aspectRatio: '3:2',
      },
    },
  },
  {
    id: 'tpl-image-office-isometric',
    title: 'Isometric home office illustration',
    spec: {
      goal: 'A small home office corner with a desk, a cat asleep on the windowsill, and a plant shelf',
      platformId: 'midjourney',
      categoryId: 'image',
      fields: {
        visualStyle: 'Flat vector art',
        composition: 'Isometric view, whole room visible from above at an angle',
        lighting: 'Even, bright daylight',
        palette: 'Warm cream walls, teal and mustard accents',
        aspectRatio: '1:1',
        constraints: 'people, text',
      },
    },
  },
  {
    id: 'tpl-video-meal-prep-teaser',
    title: '30-second storyboard for a meal-prep app',
    spec: {
      goal: 'Storyboard a 30-second teaser video for a meal-prep app',
      platformId: 'chatgpt',
      categoryId: 'video',
      fields: {
        context: 'The app shows a weekly meal plan and builds a grocery list automatically; target audience is busy parents',
        tone: 'Bright and energetic',
        outputFormat: 'Six numbered shots; for each shot give framing, camera movement, on-screen text, and timing in seconds',
        constraints: 'No dialogue; music-driven',
      },
    },
  },
  {
    id: 'tpl-video-onboarding-video',
    title: 'Script for a 60-second onboarding video',
    spec: {
      goal: 'Write a script for a 60-second onboarding video that shows new users their first three actions in our expense-tracking tool',
      platformId: 'claude',
      categoryId: 'video',
      fields: {
        context: 'First three actions: connect a bank feed, snap a receipt, approve a pending report',
        audience: 'New users who signed up through a team invitation and did not choose the tool themselves',
        outputFormat: 'Two-column script: narration on the left, on-screen action on the right',
        length: 'About 130 spoken words',
        tone: 'Calm, reassuring, jargon-free',
      },
    },
  },
  {
    id: 'tpl-productivity-today-plan',
    title: 'Turn a messy list into a plan for today',
    spec: {
      goal: 'Turn my to-do list into a realistic schedule for today',
      platformId: 'meta',
      categoryId: 'productivity',
      fields: {
        examples:
          'My list:\n1. Finish quarterly report draft\n2. Reply to Rachel about the contract\n3. Book dentist appointment\n4. Review pull request #214\n5. Buy a birthday gift for Sam',
        context: 'Workday runs 9:00 to 17:30; one hour midday is reserved for a team meeting',
        outputFormat: 'Time-blocked schedule with the hardest task first and a short priority note for each block',
        constraints: 'Keep 30 minutes for lunch; leave 20 minutes of buffer at the end of the day',
      },
    },
  },
  {
    id: 'tpl-summarize-postmortem',
    title: 'Executive summary of a project post-mortem',
    spec: {
      goal: 'Summarize the attached 12-page project post-mortem for executives who will not read the full document',
      platformId: 'claude',
      categoryId: 'summarization',
      fields: {
        audience: 'Non-technical executives deciding on next quarter’s priorities',
        length: 'Under 200 words',
        outputFormat: 'Three bullet headline findings, then one short paragraph of recommended actions',
        constraints: 'Only use information present in the document; mark anything the document leaves ambiguous',
      },
    },
  },
  {
    id: 'tpl-translate-onboarding-emails',
    title: 'Translate onboarding emails to Brazilian Portuguese',
    spec: {
      goal: 'Translate my product’s four onboarding emails from English into Brazilian Portuguese',
      platformId: 'deepseek',
      categoryId: 'translation',
      fields: {
        targetLanguage: 'Brazilian Portuguese',
        sourceLanguage: 'English',
        tone: 'Friendly and encouraging',
        constraints: 'Keep product names and UI strings untranslated; adapt idioms naturally instead of translating them literally; keep placeholders like the user’s first name exactly as they are',
      },
    },
  },
  {
    id: 'tpl-roleplay-procurement',
    title: 'Practice handling price objections',
    spec: {
      goal: 'Play a skeptical procurement manager so I can practice handling price objections about my analytics software',
      platformId: 'chatgpt',
      categoryId: 'roleplay',
      fields: {
        audience: 'Me, an account executive selling to mid-size companies',
        tone: 'Realistic and a bit tough, but constructive',
        outputFormat: 'Stay in character; after I say "end roleplay", give specific feedback on how I handled each objection',
        constraints: 'Push back the way a real buyer would; do not accept vague answers',
      },
    },
  },
  {
    id: 'tpl-other-wedding-toast',
    title: 'Wedding toast for a best friend',
    spec: {
      goal: 'Help me write a wedding toast for my best friend of fifteen years',
      platformId: 'chatgpt',
      categoryId: 'other',
      fields: {
        audience: 'Wedding guests of mixed ages, most of whom do not know me',
        tone: 'Heartfelt with light humor',
        length: 'About 2 minutes when spoken aloud',
        constraints: 'No inside jokes that only we would understand; no embarrassing stories; end with a toast line',
      },
    },
  },
]

export function randomTemplate(excludeId?: string): Template {
  const pool = excludeId && TEMPLATES.length > 1 ? TEMPLATES.filter((t) => t.id !== excludeId) : TEMPLATES
  return pool[Math.floor(Math.random() * pool.length)]
}
