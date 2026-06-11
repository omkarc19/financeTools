import { useMemo, useState } from 'react'
import { calcSip } from '../lib/finance'
import { formatCompactINR, formatINR } from '../lib/format'
import { GrowthChart, Donut } from '../components/charts'
import { NumberField, SliderField, ResultHero, Stat, Note, SectionTitle } from '../components/ui'

export default function SipTool() {
  const [monthly, setMonthly] = useState(15000)
  const [annualReturn, setAnnualReturn] = useState(12)
  const [years, setYears] = useState(15)
  const [stepUp, setStepUp] = useState(10)
  const [stepOn, setStepOn] = useState(true)

  const res = useMemo(
    () => calcSip({ monthly, annualReturn, years, stepUpPct: stepOn ? stepUp : 0 }),
    [monthly, annualReturn, years, stepUp, stepOn],
  )

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      {/* Inputs */}
      <div className="card p-6 animate-fade-up">
        <SectionTitle>Your plan</SectionTitle>
        <div className="mt-5 space-y-6">
          <SliderField
            label="Monthly investment"
            value={monthly}
            onChange={setMonthly}
            min={500}
            max={200000}
            step={500}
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

          <div className="rounded-xl border border-line bg-paper/50 p-4">
            <label className="flex cursor-pointer items-center justify-between">
              <span className="field-label">Annual step-up</span>
              <button
                onClick={() => setStepOn((s) => !s)}
                className={`relative h-6 w-11 rounded-full transition ${stepOn ? 'bg-emerald' : 'bg-line'}`}
                aria-pressed={stepOn}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    stepOn ? 'left-[1.375rem]' : 'left-0.5'
                  }`}
                />
              </button>
            </label>
            {stepOn && (
              <div className="mt-4">
                <SliderField
                  label="Increase contribution yearly by"
                  value={stepUp}
                  onChange={setStepUp}
                  min={0}
                  max={25}
                  suffix="%"
                />
                <p className="mt-2 text-xs text-ink-soft">
                  Raises your SIP as your salary grows — a small step-up dramatically lifts the
                  final corpus.
                </p>
              </div>
            )}
          </div>
        </div>
        <Note>
          Returns are assumed constant and compounded monthly; actual market returns vary
          year to year. Step-up applies on each anniversary.
        </Note>
      </div>

      {/* Results */}
      <div className="space-y-6">
        <div className="card p-6 animate-fade-up" style={{ animationDelay: '60ms' }}>
          <ResultHero
            label="Projected corpus"
            value={formatINR(res.futureValue)}
            sub={
              <>
                You invest <strong className="text-ink">{formatCompactINR(res.invested)}</strong>{' '}
                and gain <strong className="text-emerald">{formatCompactINR(res.gain)}</strong>.
              </>
            }
          />
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat label="Invested" value={formatCompactINR(res.invested)} />
            <Stat label="Est. returns" value={formatCompactINR(res.gain)} tone="good" />
            <Stat
              label="Wealth ratio"
              value={`${(res.futureValue / Math.max(1, res.invested)).toFixed(2)}×`}
            />
          </div>
        </div>

        <div className="card p-6 animate-fade-up" style={{ animationDelay: '120ms' }}>
          <div className="mb-3 flex items-center justify-between">
            <SectionTitle>Growth over time</SectionTitle>
            <div className="flex gap-3 text-xs">
              <span className="pill">● Invested</span>
              <span className="pill" style={{ color: '#1B6B4C' }}>● Value</span>
            </div>
          </div>
          <GrowthChart data={res.series} />
        </div>

        <div className="card grid gap-4 p-6 animate-fade-up sm:grid-cols-[1fr_1.3fr]" style={{ animationDelay: '160ms' }}>
          <div>
            <SectionTitle>Split</SectionTitle>
            <p className="mt-1 text-sm text-ink-soft">Invested vs returns at maturity.</p>
          </div>
          <Donut
            height={180}
            data={[
              { name: 'Invested', value: res.invested, color: '#E0892E' },
              { name: 'Returns', value: res.gain, color: '#1B6B4C' },
            ]}
          />
        </div>
      </div>
    </div>
  )
}
