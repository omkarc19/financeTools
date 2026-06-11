import { useMemo, useState } from 'react'
import { calcLoan } from '../lib/finance'
import { formatCompactINR, formatINR, formatMonths } from '../lib/format'
import { BalanceChart } from '../components/charts'
import { SliderField, ResultHero, Stat, Note, SectionTitle } from '../components/ui'

export default function LoanTool() {
  const [principal, setPrincipal] = useState(5000000)
  const [rate, setRate] = useState(8.5)
  const [years, setYears] = useState(20)
  const [extraMonthly, setExtraMonthly] = useState(0)
  const [oneTime, setOneTime] = useState(0)

  const base = useMemo(() => calcLoan({ principal, annualRate: rate, years }), [principal, rate, years])
  const withPrepay = useMemo(
    () =>
      calcLoan({
        principal,
        annualRate: rate,
        years,
        extraMonthly,
        oneTimePrepay: oneTime,
        prepayAtMonth: 12,
      }),
    [principal, rate, years, extraMonthly, oneTime],
  )

  const hasPrepay = extraMonthly > 0 || oneTime > 0
  const interestSaved = base.totalInterest - withPrepay.totalInterest
  const monthsSaved = base.months - withPrepay.months

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="card p-6 animate-fade-up">
        <SectionTitle>Loan details</SectionTitle>
        <div className="mt-5 space-y-6">
          <SliderField
            label="Loan amount"
            value={principal}
            onChange={setPrincipal}
            min={100000}
            max={50000000}
            step={100000}
            prefix="₹"
            format={(v) => v.toLocaleString('en-IN')}
          />
          <SliderField label="Interest rate (p.a.)" value={rate} onChange={setRate} min={5} max={18} step={0.05} suffix="%" />
          <SliderField label="Tenure" value={years} onChange={setYears} min={1} max={30} suffix=" yrs" />
        </div>

        <div className="mt-6 rounded-xl border border-saffron/30 bg-saffron/[0.06] p-4">
          <p className="field-label text-saffron">Prepayment — see what you save</p>
          <div className="mt-4 space-y-5">
            <SliderField
              label="Extra every month"
              value={extraMonthly}
              onChange={setExtraMonthly}
              min={0}
              max={100000}
              step={1000}
              prefix="₹"
              format={(v) => v.toLocaleString('en-IN')}
            />
            <SliderField
              label="One-time prepayment (after 1 yr)"
              value={oneTime}
              onChange={setOneTime}
              min={0}
              max={5000000}
              step={50000}
              prefix="₹"
              format={(v) => v.toLocaleString('en-IN')}
            />
          </div>
        </div>
        <Note>Amortization assumes a fixed rate for the full tenure. Most lenders allow penalty-free prepayment on floating-rate home loans.</Note>
      </div>

      <div className="space-y-6">
        <div className="card p-6 animate-fade-up" style={{ animationDelay: '60ms' }}>
          <ResultHero
            label="Monthly EMI"
            value={formatINR(base.emi)}
            sub={
              <>
                Over {years} years you repay{' '}
                <strong className="text-ink">{formatCompactINR(base.totalPayment)}</strong> —{' '}
                <strong className="text-clay">{formatCompactINR(base.totalInterest)}</strong> of it interest.
              </>
            }
          />
          <div className="mt-5 grid grid-cols-3 gap-3">
            <Stat label="Principal" value={formatCompactINR(principal)} />
            <Stat label="Total interest" value={formatCompactINR(base.totalInterest)} tone="warn" />
            <Stat label="Total payment" value={formatCompactINR(base.totalPayment)} />
          </div>
        </div>

        {hasPrepay && (
          <div className="card border-emerald/30 bg-emerald/[0.04] p-6 animate-fade-up">
            <SectionTitle>With prepayment</SectionTitle>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Stat label="Interest saved" value={formatCompactINR(interestSaved)} tone="good" />
              <Stat label="Loan-free sooner by" value={formatMonths(monthsSaved)} tone="good" />
              <Stat label="New total interest" value={formatCompactINR(withPrepay.totalInterest)} />
              <Stat label="New payoff time" value={formatMonths(withPrepay.months)} />
            </div>
          </div>
        )}

        <div className="card p-6 animate-fade-up" style={{ animationDelay: '120ms' }}>
          <SectionTitle>Outstanding balance</SectionTitle>
          <div className="mt-3">
            <BalanceChart
              data={(hasPrepay ? withPrepay : base).schedule.filter((_, i) => i % 3 === 0)}
              color="#B5482E"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
