import { useMemo, useState } from 'react'
import { calcLumpsum, ruleOf72 } from '../lib/finance'
import { formatCompactINR, formatINR } from '../lib/format'
import { GrowthChart, Donut } from '../components/charts'
import { SliderField, ResultHero, Stat, Note, SectionTitle } from '../components/ui'

export default function LumpsumTool() {
  const [principal, setPrincipal] = useState(500000)
  const [annualReturn, setAnnualReturn] = useState(12)
  const [years, setYears] = useState(10)

  const res = useMemo(
    () => calcLumpsum({ principal, annualReturn, years }),
    [principal, annualReturn, years],
  )
  const doublingYears = ruleOf72(annualReturn)

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="card p-6 animate-fade-up">
        <SectionTitle>One-time investment</SectionTitle>
        <div className="mt-5 space-y-6">
          <SliderField
            label="Investment amount"
            value={principal}
            onChange={setPrincipal}
            min={10000}
            max={10000000}
            step={10000}
            prefix="₹"
            format={(v) => v.toLocaleString('en-IN')}
          />
          <SliderField
            label="Expected return (p.a.)"
            value={annualReturn}
            onChange={setAnnualReturn}
            min={1}
            max={25}
            step={0.5}
            suffix="%"
          />
          <SliderField
            label="Time period"
            value={years}
            onChange={setYears}
            min={1}
            max={40}
            suffix=" yrs"
          />
        </div>

        <div className="mt-6 rounded-xl border border-saffron/30 bg-saffron/[0.07] p-4">
          <p className="field-label text-saffron">Rule of 72</p>
          <p className="mt-1 text-sm text-ink-soft">
            At <strong className="text-ink">{annualReturn}%</strong>, your money doubles roughly
            every{' '}
            <strong className="nums font-mono text-saffron">{doublingYears.toFixed(1)} years</strong>.
          </p>
        </div>
        <Note>Annual compounding assumed. Equity returns are not guaranteed.</Note>
      </div>

      <div className="space-y-6">
        <div className="card p-6 animate-fade-up" style={{ animationDelay: '60ms' }}>
          <ResultHero
            label="Future value"
            value={formatINR(res.futureValue)}
            sub={
              <>
                <strong className="text-ink">{formatCompactINR(res.invested)}</strong> grows by{' '}
                <strong className="text-emerald">{formatCompactINR(res.gain)}</strong> over {years} years.
              </>
            }
          />
          <div className="mt-5 grid grid-cols-3 gap-3">
            <Stat label="Invested" value={formatCompactINR(res.invested)} />
            <Stat label="Gain" value={formatCompactINR(res.gain)} tone="good" />
            <Stat
              label="Multiple"
              value={`${(res.futureValue / Math.max(1, res.invested)).toFixed(2)}×`}
            />
          </div>
        </div>

        <div className="card p-6 animate-fade-up" style={{ animationDelay: '120ms' }}>
          <SectionTitle>Growth curve</SectionTitle>
          <div className="mt-3">
            <GrowthChart data={res.series} />
          </div>
        </div>

        <div className="card grid gap-4 p-6 animate-fade-up sm:grid-cols-[1fr_1.3fr]" style={{ animationDelay: '160ms' }}>
          <div>
            <SectionTitle>Split</SectionTitle>
            <p className="mt-1 text-sm text-ink-soft">Principal vs returns.</p>
          </div>
          <Donut
            height={180}
            data={[
              { name: 'Principal', value: res.invested, color: '#E0892E' },
              { name: 'Returns', value: res.gain, color: '#1B6B4C' },
            ]}
          />
        </div>
      </div>
    </div>
  )
}
