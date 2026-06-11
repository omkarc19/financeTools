import { useMemo, useState } from 'react'
import { simulatePayoff, type Debt } from '../lib/finance'
import { formatCompactINR, formatINR, formatMonths } from '../lib/format'
import { SliderField, Stat, Note, SectionTitle } from '../components/ui'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Plus, Trash2 } from 'lucide-react'

const SEED: Debt[] = [
  { id: 'cc', name: 'Credit card', balance: 120000, rate: 38, minPayment: 4000 },
  { id: 'personal', name: 'Personal loan', balance: 300000, rate: 14, minPayment: 8000 },
  { id: 'car', name: 'Car loan', balance: 450000, rate: 9.5, minPayment: 11000 },
]

export default function DebtTool() {
  const [debts, setDebts] = useState<Debt[]>(SEED)
  const [extra, setExtra] = useState(10000)

  const snowball = useMemo(() => simulatePayoff(debts, extra, 'snowball'), [debts, extra])
  const avalanche = useMemo(() => simulatePayoff(debts, extra, 'avalanche'), [debts, extra])

  const interestDiff = snowball.totalInterest - avalanche.totalInterest
  const avalancheCheaper = interestDiff > 0
  const totalBalance = debts.reduce((s, d) => s + d.balance, 0)

  // Merge balance series for the comparison chart
  const maxLen = Math.max(snowball.balanceSeries.length, avalanche.balanceSeries.length)
  const chart = Array.from({ length: maxLen }, (_, i) => ({
    month: i + 1,
    Snowball: snowball.balanceSeries[i]?.balance ?? 0,
    Avalanche: avalanche.balanceSeries[i]?.balance ?? 0,
  })).filter((_, i) => i % 2 === 0)

  function update(id: string, patch: Partial<Debt>) {
    setDebts((ds) => ds.map((d) => (d.id === id ? { ...d, ...patch } : d)))
  }
  function add() {
    setDebts((ds) => [...ds, { id: `d${ds.length}-${ds.reduce((s, d) => s + d.balance, 0)}`, name: 'New debt', balance: 50000, rate: 12, minPayment: 2000 }])
  }

  return (
    <div className="space-y-6">
      <div className="card p-6 animate-fade-up">
        <div className="flex items-center justify-between">
          <SectionTitle>Your debts</SectionTitle>
          <button onClick={add} className="pill hover:border-emerald hover:text-emerald transition">
            <Plus size={14} /> Add debt
          </button>
        </div>

        <div className="mt-4 hidden grid-cols-[1.4fr_1fr_0.8fr_1fr_auto] gap-3 px-2 sm:grid">
          <span className="field-label">Name</span>
          <span className="field-label">Balance</span>
          <span className="field-label">Rate %</span>
          <span className="field-label">Min / mo</span>
          <span />
        </div>
        <div className="mt-2 space-y-2">
          {debts.map((d) => (
            <div key={d.id} className="grid grid-cols-2 items-center gap-3 rounded-xl border border-line bg-paper/50 p-2 sm:grid-cols-[1.4fr_1fr_0.8fr_1fr_auto]">
              <input
                value={d.name}
                onChange={(e) => update(d.id, { name: e.target.value })}
                className="col-span-2 bg-transparent px-2 py-1 text-sm font-medium text-ink outline-none sm:col-span-1"
              />
              <NumCell value={d.balance} onChange={(v) => update(d.id, { balance: v })} prefix="₹" />
              <NumCell value={d.rate} onChange={(v) => update(d.id, { rate: v })} suffix="%" />
              <NumCell value={d.minPayment} onChange={(v) => update(d.id, { minPayment: v })} prefix="₹" />
              <button onClick={() => setDebts((ds) => ds.filter((x) => x.id !== d.id))} className="justify-self-end text-ink-soft/50 hover:text-clay">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-5 max-w-md">
          <SliderField
            label="Extra you can pay monthly (above minimums)"
            value={extra}
            onChange={setExtra}
            min={0}
            max={100000}
            step={1000}
            prefix="₹"
            format={(v) => v.toLocaleString('en-IN')}
          />
        </div>
        <div className="mt-4">
          <Note>
            Both methods pay every minimum, then throw the extra at one debt. <strong>Avalanche</strong> targets
            the highest interest rate (cheapest overall); <strong>Snowball</strong> clears the smallest balance first
            (fastest wins for motivation). Total to clear: {formatINR(totalBalance)}.
          </Note>
        </div>
      </div>

      {/* Winner */}
      <div className="card border-emerald/40 bg-emerald/[0.05] p-6 text-center animate-fade-up" style={{ animationDelay: '60ms' }}>
        <p className="field-label">Verdict</p>
        <p className="font-display text-2xl font-semibold text-forest">
          {interestDiff === 0
            ? 'Both clear your debt around the same time'
            : `Avalanche saves ${formatINR(Math.abs(interestDiff))} in interest`}
        </p>
        <p className="text-sm text-ink-soft">
          {avalancheCheaper
            ? `Avalanche is cheaper; Snowball clears your first debt faster for momentum.`
            : `They're close — pick Snowball for quicker early wins.`}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <StrategyCard title="Avalanche" subtitle="Highest interest first" res={avalanche} highlight={avalancheCheaper} />
        <StrategyCard title="Snowball" subtitle="Smallest balance first" res={snowball} highlight={!avalancheCheaper && interestDiff !== 0} />
      </div>

      <div className="card p-6 animate-fade-up" style={{ animationDelay: '140ms' }}>
        <SectionTitle>Total balance over time</SectionTitle>
        <div className="mt-3">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chart} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="#D8CFBE" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#33473D' }} tickLine={false} axisLine={{ stroke: '#D8CFBE' }} />
              <YAxis tick={{ fontSize: 11, fill: '#33473D' }} tickLine={false} axisLine={false} width={52} tickFormatter={(v) => formatCompactINR(v).replace('₹', '')} />
              <Tooltip
                formatter={(v: number) => formatCompactINR(v)}
                contentStyle={{ borderRadius: 10, border: '1px solid #D8CFBE', background: '#FBF8F1', fontSize: 12 }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="Avalanche" stroke="#1B6B4C" fill="#1B6B4C" fillOpacity={0.12} strokeWidth={2.5} />
              <Area type="monotone" dataKey="Snowball" stroke="#E0892E" fill="#E0892E" fillOpacity={0.1} strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

function StrategyCard({
  title,
  subtitle,
  res,
  highlight,
}: {
  title: string
  subtitle: string
  res: ReturnType<typeof simulatePayoff>
  highlight: boolean
}) {
  return (
    <div className={`card p-6 animate-fade-up ${highlight ? 'border-emerald/50 shadow-lift' : ''}`} style={{ animationDelay: '100ms' }}>
      <div className="flex items-start justify-between">
        <div>
          <h4 className="font-display text-lg font-semibold text-ink">{title}</h4>
          <p className="text-xs text-ink-soft">{subtitle}</p>
        </div>
        {highlight && <span className="rounded-full bg-emerald px-3 py-1 text-xs font-semibold text-paper">Cheaper</span>}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Stat label="Debt-free in" value={formatMonths(res.months)} />
        <Stat label="Total interest" value={formatCompactINR(res.totalInterest)} tone="warn" />
      </div>
      {res.order.length > 0 && (
        <div className="mt-4">
          <p className="field-label mb-2">Payoff order</p>
          <ol className="flex flex-wrap gap-2">
            {res.order.map((name, i) => (
              <li key={name} className="pill">
                <span className="font-mono text-emerald">{i + 1}</span> {name}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}

function NumCell({ value, onChange, prefix, suffix }: { value: number; onChange: (v: number) => void; prefix?: string; suffix?: string }) {
  return (
    <div className="flex items-center rounded-lg border border-line bg-paper">
      {prefix && <span className="pl-2 text-xs text-ink-soft">{prefix}</span>}
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="nums w-full bg-transparent px-2 py-1 font-mono text-sm text-ink outline-none"
      />
      {suffix && <span className="pr-2 text-xs text-ink-soft">{suffix}</span>}
    </div>
  )
}
