# SwiftScaleSoftwareDemo — Indian personal-finance tools

A beautiful, single-page suite of personal-finance calculators tuned to Indian rules,
plus a guide chatbot that routes a plain-English question to the right tool.

All calculations run **client-side** — no backend, no data leaves the browser.
Deployable as a static site (Vercel / Netlify / GitHub Pages).

## Tools

| Tool | What it does |
|------|--------------|
| **SIP Calculator** | Monthly mutual-fund SIP with an optional annual step-up |
| **Lumpsum Calculator** | One-time investment growth + built-in Rule of 72 |
| **FD & RD Calculator** | Deposit maturity with a TDS-on-interest estimate |
| **PPF Calculator** | 15-year tax-free maturity, year-by-year table |
| **Home Loan & EMI** | EMI, amortization, and prepayment savings |
| **Income Tax — Old vs New** | Side-by-side regime comparison (FY 2025-26) |
| **Budget Planner** | 50-30-20 or custom envelopes |
| **Debt Payoff** | Snowball vs Avalanche, fastest/cheapest order |

## Stack

- **Vite + React + TypeScript**
- **Tailwind CSS** — design tokens in `tailwind.config.js`
- **Recharts** — charts · **Framer Motion** — chat animations · **lucide-react** — icons
- Fonts: *Fraunces* (display), *Hanken Grotesk* (body), *Geist Mono* (numbers)

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run preview  # preview the build
```

## Project layout

```
src/
  lib/
    finance.ts     # all pure calculation formulas (unit-testable, no UI)
    format.ts      # INR / lakh-crore / month formatting
    tools.ts       # tool registry: metadata + keywords (drives nav + chatbot)
  components/
    ui.tsx         # inputs, sliders, stat cards, segmented control
    charts.tsx     # Recharts wrappers (growth, balance, donut)
  tools/           # one component per calculator
  chatbot/
    router.ts      # rule-based intent router  ← swap point for Claude
    Chatbot.tsx    # floating chat widget
  App.tsx          # shell: landing, tool grid, tool view
```

## Upgrading the chatbot to Claude (optional)

Today the guide is a **rule-based router** (`src/chatbot/router.ts`) — free, instant,
offline, no API key. The UI only depends on `routeQuery(q) → { reply, suggestions }`,
so you can replace the engine without touching `Chatbot.tsx`.

To use Claude for natural-language understanding, run a small backend endpoint
(keep the API key server-side — never ship it to the browser) that calls the
Anthropic API with the tool list from `tools.ts` and asks it to pick a tool id.
Have `routeQuery` `fetch()` that endpoint and map the returned id back through
`getTool(id)`. The current router stays as the offline fallback.

## Disclaimer

Educational estimates only — not financial advice. Tax logic reflects FY 2025-26
(AY 2026-27) for a resident individual below 60. Verify with a professional before acting.

## Deployment

Static site — deployable to Vercel, Netlify, or GitHub Pages.
Build with `npm run build`; output goes to `dist/`.
