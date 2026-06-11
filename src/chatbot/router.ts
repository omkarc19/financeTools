// ─────────────────────────────────────────────────────────────────────────────
// Rule-based intent router. Maps a free-text question to the best tool(s).
//
// This is intentionally behind a single function, `routeQuery`, with the same
// shape you'd get from an LLM. To upgrade to Claude later, swap the body of
// `routeQuery` for an API call that returns { reply, suggestions } — the chat UI
// never changes. See README for the exact prompt to use.
// ─────────────────────────────────────────────────────────────────────────────
import { TOOLS, type ToolId, type ToolMeta } from '../lib/tools'

export interface Suggestion {
  tool: ToolMeta
  score: number
}
export interface RouteResult {
  reply: string
  suggestions: Suggestion[]
}

// Light stemming so "investing"/"invested" match "invest", plurals match, etc.
function normalize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.replace(/(ing|ed|s)$/,''))
}

function scoreTool(tool: ToolMeta, query: string, tokens: string[]): number {
  let score = 0
  const q = query.toLowerCase()
  for (const kw of tool.keywords) {
    // full-phrase match is strongest
    if (kw.includes(' ') && q.includes(kw)) {
      score += 5
      continue
    }
    const kwStem = kw.replace(/(ing|ed|s)$/,'')
    for (const t of tokens) {
      if (t === kwStem || t === kw) score += 3
      else if (t.length > 3 && (t.includes(kwStem) || kwStem.includes(t))) score += 1
    }
  }
  // name match bonus
  if (q.includes(tool.name.toLowerCase().split(' ')[0])) score += 2
  return score
}

const GREETINGS = ['hi', 'hello', 'hey', 'namaste', 'help', 'start']

export function routeQuery(query: string): RouteResult {
  const tokens = normalize(query)
  const trimmed = query.trim().toLowerCase()

  if (!trimmed) {
    return { reply: 'Ask me anything about your money and I’ll point you to the right tool.', suggestions: [] }
  }

  if (tokens.length <= 2 && tokens.some((t) => GREETINGS.includes(t))) {
    return {
      reply:
        'Hi! Tell me what you’re trying to figure out — e.g. “how much will my SIP grow”, “which tax regime is better”, or “how do I clear my credit-card debt”. I’ll open the right calculator.',
      suggestions: TOOLS.slice(0, 3).map((t) => ({ tool: t, score: 0 })),
    }
  }

  const ranked = TOOLS.map((tool) => ({ tool, score: scoreTool(tool, query, tokens) }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)

  if (ranked.length === 0) {
    return {
      reply:
        'I’m not sure which tool fits that yet — I cover investing (SIP, lumpsum, PPF, FD/RD), a home-loan EMI planner, the old-vs-new tax comparison, budgeting and debt payoff. Try rephrasing, or pick one below.',
      suggestions: TOOLS.slice(0, 4).map((t) => ({ tool: t, score: 0 })),
    }
  }

  const top = ranked[0]
  const others = ranked.slice(1, 3)
  const reply = buildReply(top.tool, query, others.map((o) => o.tool))

  return { reply, suggestions: ranked.slice(0, 3) }
}

function buildReply(tool: ToolMeta, query: string, others: ToolMeta[]): string {
  const lead = pickLead(tool.id, query)
  const tail =
    others.length > 0
      ? ` You might also find the ${others.map((o) => o.name).join(' and ')} handy.`
      : ''
  return `${lead}${tail}`
}

// A friendlier, intent-specific sentence per tool.
function pickLead(id: ToolId, query: string): string {
  const q = query.toLowerCase()
  switch (id) {
    case 'sip':
      return q.includes('step')
        ? 'For a SIP that grows with your salary, use the SIP Calculator and switch on the step-up — even 10% a year makes a big difference.'
        : 'To project a monthly mutual-fund investment, open the SIP Calculator.'
    case 'lumpsum':
      return q.includes('double')
        ? 'To see how long money takes to double, open the Lumpsum Calculator — it has a built-in Rule of 72.'
        : 'For a one-time investment, the Lumpsum Calculator shows what it grows to.'
    case 'fdrd':
      return 'For bank deposits and the TDS on their interest, use the FD & RD Calculator.'
    case 'ppf':
      return 'For tax-free, government-backed savings, the PPF Calculator shows your 15-year maturity.'
    case 'loan':
      return q.includes('prepay') || q.includes('prepayment')
        ? 'To see how much prepaying saves you, use the Home Loan & EMI tool and add a prepayment.'
        : 'For your EMI and total interest, open the Home Loan & EMI calculator.'
    case 'tax':
      return 'To see whether the old or new regime saves you more, use the Income Tax comparison.'
    case 'budget':
      return 'To plan where your salary goes, the Budget Planner gives you a 50-30-20 or custom split.'
    case 'debt':
      return 'To clear multiple debts in the smartest order, use the Debt Payoff tool — it pits Snowball against Avalanche.'
  }
}

// Starter prompts shown as chips in the empty chat state.
export const SAMPLE_QUERIES = [
  'How much will a ₹15k SIP grow in 15 years?',
  'Old or new tax regime for me?',
  'How do I pay off my credit card faster?',
  'What does prepaying my home loan save?',
  'How should I split my ₹80k salary?',
  'Best way to double my money?',
]
