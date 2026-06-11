import { useMemo, useState } from 'react'
import { calcPpf } from '../lib/finance'
import { formatCompactINR, formatINR } from '../lib/format'
import { GrowthChart } from '../components/charts'
import { SliderField, ResultHero, Stat, Note, SectionTitle } from '../components/ui'

export default function PpfTool() {
  const [yearly, setYearly] = useState(150000)
  const [rate, setRate] = useState(7.1)
  const [years, setYears] = useState(15)

  const res = useMemo(() => calcPpf({ yearly, annualRate: rate, years }), [yearly, rate, years])
  const series = res.rows.map((r) => ({
    label: `Y${r.year}`,
    invested: r.contribution * r.year,
    value: r.balance,
  }))

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="card p-6 animate-fade-up">
        <SectionTitle>PPF contribution</SectionTitle>
        <div className="mt-5 space-y-6">
          <SliderField
            label="Yearly contribution"
            value={yearly}
            onChange={setYearly}
            min={500}
            max={150000}
            step={500}
            prefix="₹"
            format={(v) => v.toLocaleString('en-IN')}
          />
          <SliderField label="Interest rate (p.a.)" value={rate} onChange={setRate} min={6} max={9} step={0.1} suffix="%" />
          <SliderField label="Duration" value={years} onChange={setYears} min={15} max={50} suffix=" yrs" />
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-emerald/25 bg-emerald/[0.06] px-4 py-3">
            <p className="field-label text-emerald">Tax status</p>
            <p className="mt-1 text-sm font-semibold text-ink">EEE — fully tax-free</p>
          </div>
          <div className="rounded-xl border border-line bg-paper/50 px-4 py-3">
            <p className="field-label">80C eligible</p>
            <p className="mt-1 text-sm font-semibold text-ink">up to ₹1.5 L</p>
          </div>
        </div>
        <Note>
          PPF has a 15-year lock-in (extendable in 5-year blocks). Max ₹1.5 L/year. Rate is set
          by the government quarterly — currently 7.1%.
        </Note>
      </div>

      <div className="space-y-6">
        <div className="card p-6 animate-fade-up" style={{ animationDelay: '60ms' }}>
          <ResultHero
            label="Maturity value"
            value={formatINR(res.maturity)}
            sub={
              <>
                Invest <strong className="text-ink">{formatCompactINR(res.invested)}</strong>, earn{' '}
                <strong className="text-emerald">{formatCompactINR(res.interest)}</strong> tax-free.
              </>
            }
          />
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Stat label="Total invested" value={formatCompactINR(res.invested)} />
            <Stat label="Interest earned" value={formatCompactINR(res.interest)} tone="good" />
          </div>
        </div>

        <div className="card p-6 animate-fade-up" style={{ animationDelay: '120ms' }}>
          <SectionTitle>Balance growth</SectionTitle>
          <div className="mt-3">
            <GrowthChart data={series} />
          </div>
        </div>

        <div className="card p-6 animate-fade-up" style={{ animationDelay: '160ms' }}>
          <SectionTitle>Year-by-year</SectionTitle>
          <div className="thin-scroll mt-3 max-h-64 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-[#FBF8F1] text-left">
                <tr className="field-label">
                  <th className="py-2 pr-2 font-semibold">Year</th>
                  <th className="py-2 px-2 text-right font-semibold">Deposit</th>
                  <th className="py-2 px-2 text-right font-semibold">Interest</th>
                  <th className="py-2 pl-2 text-right font-semibold">Balance</th>
                </tr>
              </thead>
              <tbody className="nums font-mono text-[0.82rem]">
                {res.rows.map((r) => (
                  <tr key={r.year} className="border-t border-line/60">
                    <td className="py-1.5 pr-2 text-ink-soft">{r.year}</td>
                    <td className="py-1.5 px-2 text-right">{formatCompactINR(r.contribution)}</td>
                    <td className="py-1.5 px-2 text-right text-emerald">{formatCompactINR(r.interest)}</td>
                    <td className="py-1.5 pl-2 text-right font-semibold">{formatCompactINR(r.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
