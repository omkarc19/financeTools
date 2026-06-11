import { useMemo, useState } from 'react'
import { splitBudget, type Envelope } from '../lib/finance'
import { formatCompactINR, formatINR } from '../lib/format'
import { Donut } from '../components/charts'
import { SliderField, Stat, Note, SectionTitle, Segmented } from '../components/ui'
import { Plus, Trash2 } from 'lucide-react'

const PRESET: Envelope[] = [
  { id: 'rent', name: 'Rent / EMI', pct: 25, group: 'needs' },
  { id: 'groceries', name: 'Groceries & utilities', pct: 15, group: 'needs' },
  { id: 'transport', name: 'Transport & bills', pct: 10, group: 'needs' },
  { id: 'dining', name: 'Dining & entertainment', pct: 18, group: 'wants' },
  { id: 'shopping', name: 'Shopping & lifestyle', pct: 12, group: 'wants' },
  { id: 'invest', name: 'SIP / investments', pct: 15, group: 'savings' },
  { id: 'emergency', name: 'Emergency fund', pct: 5, group: 'savings' },
]

const GROUP_META = {
  needs: { label: 'Needs', color: '#0E3A2C', target: 50 },
  wants: { label: 'Wants', color: '#E0892E', target: 30 },
  savings: { label: 'Savings', color: '#1B6B4C', target: 20 },
} as const

export default function BudgetTool() {
  const [income, setIncome] = useState(80000)
  const [mode, setMode] = useState<'simple' | 'custom'>('simple')
  const [envelopes, setEnvelopes] = useState<Envelope[]>(PRESET)

  const simple = useMemo(() => {
    const b = {
      needs: Math.round(income * 0.5),
      wants: Math.round(income * 0.3),
      savings: Math.round(income * 0.2),
    }
    return b
  }, [income])

  const custom = useMemo(() => splitBudget(income, envelopes), [income, envelopes])

  function updateEnvelope(id: string, patch: Partial<Envelope>) {
    setEnvelopes((es) => es.map((e) => (e.id === id ? { ...e, ...patch } : e)))
  }
  function removeEnvelope(id: string) {
    setEnvelopes((es) => es.filter((e) => e.id !== id))
  }
  function addEnvelope() {
    setEnvelopes((es) => [
      ...es,
      { id: `c${es.length}-${es.reduce((s, e) => s + e.pct, 0)}`, name: 'New category', pct: 5, group: 'wants' },
    ])
  }

  return (
    <div className="space-y-6">
      <div className="card p-6 animate-fade-up">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionTitle>Monthly take-home</SectionTitle>
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'simple', label: '50-30-20' },
              { value: 'custom', label: 'Custom envelopes' },
            ]}
          />
        </div>
        <div className="mt-5">
          <SliderField
            label="In-hand income per month"
            value={income}
            onChange={setIncome}
            min={10000}
            max={1000000}
            step={1000}
            prefix="₹"
            format={(v) => v.toLocaleString('en-IN')}
          />
        </div>
      </div>

      {mode === 'simple' ? (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="card p-6 animate-fade-up" style={{ animationDelay: '60ms' }}>
            <SectionTitle>The 50-30-20 split</SectionTitle>
            <div className="mt-5 space-y-4">
              {(['needs', 'wants', 'savings'] as const).map((g) => {
                const meta = GROUP_META[g]
                return (
                  <div key={g}>
                    <div className="flex items-baseline justify-between">
                      <span className="font-semibold text-ink">
                        <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ background: meta.color }} />
                        {meta.label} <span className="text-ink-soft">· {meta.target}%</span>
                      </span>
                      <span className="nums font-mono text-lg font-semibold text-forest">{formatINR(simple[g])}</span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-paper-dim">
                      <div className="h-full rounded-full" style={{ width: `${meta.target}%`, background: meta.color }} />
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="mt-6">
              <Note>
                A starting guideline: 50% on needs (rent, food, bills), 30% on wants, 20% to savings &
                investments. Adjust to your reality — in high-rent cities, needs often run higher.
              </Note>
            </div>
          </div>

          <div className="card flex flex-col justify-center p-6 animate-fade-up" style={{ animationDelay: '120ms' }}>
            <Donut
              height={240}
              data={[
                { name: 'Needs', value: simple.needs, color: GROUP_META.needs.color },
                { name: 'Wants', value: simple.wants, color: GROUP_META.wants.color },
                { name: 'Savings', value: simple.savings, color: GROUP_META.savings.color },
              ]}
            />
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="card p-6 animate-fade-up" style={{ animationDelay: '60ms' }}>
            <div className="flex items-center justify-between">
              <SectionTitle>Your envelopes</SectionTitle>
              <button onClick={addEnvelope} className="pill hover:border-emerald hover:text-emerald transition">
                <Plus size={14} /> Add
              </button>
            </div>
            <div className="mt-4 space-y-2">
              {envelopes.map((e) => (
                <div key={e.id} className="flex items-center gap-2 rounded-xl border border-line bg-paper/50 p-2">
                  <input
                    value={e.name}
                    onChange={(ev) => updateEnvelope(e.id, { name: ev.target.value })}
                    className="min-w-0 flex-1 bg-transparent px-2 py-1 text-sm font-medium text-ink outline-none"
                  />
                  <select
                    value={e.group}
                    onChange={(ev) => updateEnvelope(e.id, { group: ev.target.value as Envelope['group'] })}
                    className="rounded-lg border border-line bg-paper px-2 py-1 text-xs text-ink-soft outline-none"
                  >
                    <option value="needs">Needs</option>
                    <option value="wants">Wants</option>
                    <option value="savings">Savings</option>
                  </select>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      value={e.pct}
                      onChange={(ev) => updateEnvelope(e.id, { pct: Number(ev.target.value) })}
                      className="nums w-14 rounded-lg border border-line bg-paper px-2 py-1 text-right font-mono text-sm outline-none"
                    />
                    <span className="text-xs text-ink-soft">%</span>
                  </div>
                  <span className="nums hidden w-20 text-right font-mono text-xs text-forest sm:block">
                    {formatCompactINR((income * e.pct) / 100)}
                  </span>
                  <button onClick={() => removeEnvelope(e.id)} className="text-ink-soft/50 hover:text-clay">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
            <div
              className={`mt-4 flex items-center justify-between rounded-xl border px-4 py-3 ${
                custom.totalPct > 100 ? 'border-clay/40 bg-clay/[0.06]' : 'border-line bg-paper/50'
              }`}
            >
              <span className="text-sm font-semibold text-ink">Allocated {custom.totalPct}%</span>
              <span className={`nums font-mono text-sm font-semibold ${custom.unallocated < 0 ? 'text-clay' : 'text-emerald'}`}>
                {custom.unallocated >= 0
                  ? `${formatCompactINR(custom.unallocated)} unallocated`
                  : `Over budget by ${formatCompactINR(-custom.unallocated)}`}
              </span>
            </div>
          </div>

          <div className="space-y-6">
            <div className="card p-6 animate-fade-up" style={{ animationDelay: '120ms' }}>
              <SectionTitle>By group</SectionTitle>
              <div className="mt-4 grid grid-cols-3 gap-3">
                <Stat label="Needs" value={formatCompactINR(custom.groupTotals.needs)} />
                <Stat label="Wants" value={formatCompactINR(custom.groupTotals.wants)} />
                <Stat label="Savings" value={formatCompactINR(custom.groupTotals.savings)} tone="good" />
              </div>
              <div className="mt-4">
                <Donut
                  height={200}
                  data={[
                    { name: 'Needs', value: custom.groupTotals.needs, color: GROUP_META.needs.color },
                    { name: 'Wants', value: custom.groupTotals.wants, color: GROUP_META.wants.color },
                    { name: 'Savings', value: custom.groupTotals.savings, color: GROUP_META.savings.color },
                  ]}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
