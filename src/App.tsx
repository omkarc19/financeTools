import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { TOOLS, getTool, type ToolId } from './lib/tools'
import Chatbot from './chatbot/Chatbot'

import SipTool from './tools/SipTool'
import LumpsumTool from './tools/LumpsumTool'
import FdRdTool from './tools/FdRdTool'
import PpfTool from './tools/PpfTool'
import LoanTool from './tools/LoanTool'
import TaxTool from './tools/TaxTool'
import BudgetTool from './tools/BudgetTool'
import DebtTool from './tools/DebtTool'
import RetirementTool from './tools/RetirementTool'

const TOOL_COMPONENTS: Record<ToolId, () => JSX.Element> = {
  sip: SipTool,
  lumpsum: LumpsumTool,
  fdrd: FdRdTool,
  ppf: PpfTool,
  loan: LoanTool,
  tax: TaxTool,
  budget: BudgetTool,
  debt: DebtTool,
  retirement: RetirementTool,
}

const CATEGORIES = ['Invest', 'Save', 'Borrow', 'Plan'] as const

export default function App() {
  const [active, setActive] = useState<ToolId | null>(null)

  function open(id: ToolId) {
    setActive(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen">
      <Header onHome={() => setActive(null)} />

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-8 sm:px-6">
        {active ? (
          <ToolView id={active} onBack={() => setActive(null)} />
        ) : (
          <Landing onOpen={open} />
        )}
      </main>

      <Footer />
      <Chatbot onSelectTool={open} />
    </div>
  )
}

function Header({ onHome }: { onHome: () => void }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <button onClick={onHome} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest font-display text-lg font-semibold text-paper">
            ₹
          </span>
          <span className="font-display text-base font-semibold tracking-tight text-ink sm:text-xl">
            SwiftScaleSoftwareDemo<span className="text-saffron">.</span>
          </span>
        </button>
        <nav className="hidden items-center gap-1 text-sm sm:flex">
          {CATEGORIES.map((c) => (
            <a key={c} href={`#${c.toLowerCase()}`} className="rounded-full px-3 py-1.5 font-medium text-ink-soft transition hover:bg-paper-dim hover:text-ink">
              {c}
            </a>
          ))}
        </nav>
        <span className="pill">🇮🇳 FY 2025-26</span>
      </div>
    </header>
  )
}

function Landing({ onOpen }: { onOpen: (id: ToolId) => void }) {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden rounded-xl2 border border-line bg-gradient-to-br from-[#FBF8F1] to-[#F1EADb] px-6 py-14 text-center shadow-card sm:px-10 sm:py-20 animate-fade-up">
        <span className="pill mx-auto mb-5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald" /> 8 tools · built for India
        </span>
        <h1 className="mx-auto max-w-3xl font-display text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl">
          Your money,{' '}
          <span className="relative whitespace-nowrap text-forest">
            made clear
            <svg className="absolute -bottom-2 left-0 w-full" height="10" viewBox="0 0 200 10" preserveAspectRatio="none">
              <path d="M2 7 Q 50 2 100 6 T 198 5" stroke="#E0892E" strokeWidth="3" fill="none" strokeLinecap="round" />
            </svg>
          </span>
          .
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-base text-ink-soft sm:text-lg">
          Beautiful, no-nonsense calculators for SIPs, deposits, loans, tax and budgets —
          tuned to Indian rules. Not sure where to start? Ask the guide in the corner.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => onOpen('sip')}
            className="rounded-full bg-forest px-6 py-3 text-sm font-semibold text-paper shadow-card transition hover:bg-emerald"
          >
            Try the SIP calculator
          </button>
          <button
            onClick={() => onOpen('tax')}
            className="rounded-full border border-line bg-paper px-6 py-3 text-sm font-semibold text-ink transition hover:border-ink"
          >
            Old vs New tax →
          </button>
        </div>
      </section>

      {/* Tool grid, grouped by category */}
      {CATEGORIES.map((cat) => {
        const tools = TOOLS.filter((t) => t.category === cat)
        return (
          <section key={cat} id={cat.toLowerCase()} className="mt-12 scroll-mt-20">
            <div className="mb-4 flex items-baseline gap-3">
              <h2 className="font-display text-2xl font-semibold text-ink">{cat}</h2>
              <span className="h-px flex-1 bg-line" />
              <span className="text-sm text-ink-soft">{tools.length} tools</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tools.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onOpen(t.id)}
                  className="group card flex flex-col items-start p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <span
                    className="flex h-11 w-11 items-center justify-center rounded-xl text-paper shadow-sm transition group-hover:scale-105"
                    style={{ background: t.accent }}
                  >
                    <t.icon size={20} />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-ink">{t.name}</h3>
                  <p className="mt-1 text-sm text-ink-soft">{t.blurb}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald opacity-0 transition group-hover:opacity-100">
                    Open <span className="transition group-hover:translate-x-0.5">→</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function ToolView({ id, onBack }: { id: ToolId; onBack: () => void }) {
  const meta = getTool(id)
  const Tool = TOOL_COMPONENTS[id]
  return (
    <div>
      <button onClick={onBack} className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition hover:text-ink">
        <ArrowLeft size={16} /> All tools
      </button>
      <div className="mb-6 flex items-center gap-4 animate-fade-up">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-paper shadow-card" style={{ background: meta.accent }}>
          <meta.icon size={22} />
        </span>
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{meta.name}</h1>
          <p className="text-sm text-ink-soft">{meta.tagline}</p>
        </div>
      </div>
      <Tool />
    </div>
  )
}

function Footer() {
  return (
    <footer className="border-t border-line/70">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <p className="text-xs leading-relaxed text-ink-soft/80">
          <strong className="text-ink-soft">SwiftScaleSoftwareDemo</strong> · Educational estimates only, not
          financial advice. Tax logic reflects FY 2025-26 (AY 2026-27) for a resident individual
          below 60; verify with a professional before acting. Investment returns are illustrative
          and not guaranteed.
        </p>
      </div>
    </footer>
  )
}
