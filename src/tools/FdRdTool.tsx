import { useMemo, useState } from 'react'
import { calcFd, calcRd } from '../lib/finance'
import { formatCompactINR, formatINR } from '../lib/format'
import { GrowthChart } from '../components/charts'
import { SliderField, ResultHero, Stat, Note, SectionTitle, Segmented } from '../components/ui'

export default function FdRdTool() {
  const [mode, setMode] = useState<'fd' | 'rd'>('fd')

  // FD state
  const [principal, setPrincipal] = useState(500000)
  const [fdRate, setFdRate] = useState(7)
  const [fdYears, setFdYears] = useState(5)
  const [isSenior, setIsSenior] = useState(false)

  // RD state
  const [monthly, setMonthly] = useState(10000)
  const [rdRate, setRdRate] = useState(7)
  const [rdMonths, setRdMonths] = useState(60)

  const fd = useMemo(
    () => calcFd({ principal, annualRate: fdRate, years: fdYears, isSenior }),
    [principal, fdRate, fdYears, isSenior],
  )
  const rd = useMemo(
    () => calcRd({ monthly, annualRate: rdRate, months: rdMonths }),
    [monthly, rdRate, rdMonths],
  )

  return (
    <div className="space-y-6">
      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { value: 'fd', label: 'Fixed Deposit' },
          { value: 'rd', label: 'Recurring Deposit' },
        ]}
      />

      {mode === 'fd' ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div className="card p-6 animate-fade-up">
            <SectionTitle>Fixed deposit</SectionTitle>
            <div className="mt-5 space-y-6">
              <SliderField
                label="Deposit amount"
                value={principal}
                onChange={setPrincipal}
                min={10000}
                max={10000000}
                step={10000}
                prefix="₹"
                format={(v) => v.toLocaleString('en-IN')}
              />
              <SliderField label="Interest rate (p.a.)" value={fdRate} onChange={setFdRate} min={1} max={12} step={0.05} suffix="%" />
              <SliderField label="Tenure" value={fdYears} onChange={setFdYears} min={1} max={10} suffix=" yrs" />
              <label className="flex cursor-pointer items-center gap-3 text-sm text-ink-soft">
                <input type="checkbox" checked={isSenior} onChange={(e) => setIsSenior(e.target.checked)} className="h-4 w-4 accent-emerald" />
                Senior citizen (₹50,000 TDS threshold)
              </label>
            </div>
            <Note>
              Quarterly compounding. TDS estimated at 10% on yearly interest above ₹
              {isSenior ? '50,000' : '40,000'}; submit Form 15G/15H to avoid it if eligible.
            </Note>
          </div>

          <div className="space-y-6">
            <div className="card p-6 animate-fade-up" style={{ animationDelay: '60ms' }}>
              <ResultHero
                label="Maturity value"
                value={formatINR(fd.maturity)}
                sub={<>Interest earned: <strong className="text-emerald">{formatCompactINR(fd.interest)}</strong></>}
              />
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Stat label="Principal" value={formatCompactINR(fd.principal)} />
                <Stat label="Est. TDS" value={formatCompactINR(fd.tds)} tone="warn" />
                <Stat label="After TDS" value={formatCompactINR(fd.maturityAfterTds)} tone="good" />
              </div>
            </div>
            <div className="card p-6 animate-fade-up" style={{ animationDelay: '120ms' }}>
              <SectionTitle>Year-by-year value</SectionTitle>
              <div className="mt-3">
                <GrowthChart data={fd.series} />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div className="card p-6 animate-fade-up">
            <SectionTitle>Recurring deposit</SectionTitle>
            <div className="mt-5 space-y-6">
              <SliderField
                label="Monthly deposit"
                value={monthly}
                onChange={setMonthly}
                min={500}
                max={100000}
                step={500}
                prefix="₹"
                format={(v) => v.toLocaleString('en-IN')}
              />
              <SliderField label="Interest rate (p.a.)" value={rdRate} onChange={setRdRate} min={1} max={12} step={0.05} suffix="%" />
              <SliderField label="Tenure" value={rdMonths} onChange={setRdMonths} min={6} max={120} suffix=" mo" />
            </div>
            <Note>Monthly-compounding approximation of the bank quarterly method — accurate to a fraction of a percent.</Note>
          </div>

          <div className="space-y-6">
            <div className="card p-6 animate-fade-up" style={{ animationDelay: '60ms' }}>
              <ResultHero
                label="Maturity value"
                value={formatINR(rd.maturity)}
                sub={<>You deposit <strong className="text-ink">{formatCompactINR(rd.invested)}</strong>, earn <strong className="text-emerald">{formatCompactINR(rd.interest)}</strong></>}
              />
              <div className="mt-5 grid grid-cols-2 gap-3">
                <Stat label="Total deposited" value={formatCompactINR(rd.invested)} />
                <Stat label="Interest earned" value={formatCompactINR(rd.interest)} tone="good" />
              </div>
            </div>
            <div className="card p-6 animate-fade-up" style={{ animationDelay: '120ms' }}>
              <SectionTitle>Growth over time</SectionTitle>
              <div className="mt-3">
                <GrowthChart data={rd.series} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
