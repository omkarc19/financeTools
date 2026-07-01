import { useMemo, useState } from 'react'
import { formatCompactINR, formatINR } from '../lib/format'
import { SliderField, ResultHero, Stat, Note, SectionTitle } from '../components/ui'
import { BalanceChart } from '../components/charts'
import type { SeriesPoint } from '../lib/finance'

interface RetirementResult {
  corpusNeeded: number
  projectedCorpus: number
  monthlyNeeded: number
  shortfall: number
  series: SeriesPoint[]
}

function calcRetirement(params: {
  currentAge: number
  retireAge: number
  lifeExpectancy: number
  currentSavings: number
  monthlyExpense: number
  inflationRate: number
  preRetireReturn: number
  postRetireReturn: number
  monthlyContribution: number
}): RetirementResult {
  const {
    currentAge, retireAge, lifeExpectancy, currentSavings,
    monthlyExpense, inflationRate, preRetireReturn, postRetireReturn,
    monthlyContribution,
  } = params

  const yearsToRetire = retireAge - currentAge
  const yearsInRetirement = lifeExpectancy - retireAge

  // Monthly expense at retirement adjusted for inflation
  const expenseAtRetire = monthlyExpense * Math.pow(1 + inflationRate / 100, yearsToRetire)

  // Corpus needed at retirement (present value of annuity)
  const monthlyPostRate = postRetireReturn / 100 / 12
  const retireMonths = yearsInRetirement * 12
  const corpusNeeded = monthlyPostRate > 0
    ? expenseAtRetire * (1 - Math.pow(1 + monthlyPostRate, -retireMonths)) / monthlyPostRate
    : expenseAtRetire * retireMonths

  // Project savings growth
  const monthlyPreRate = preRetireReturn / 100 / 12
  const preRetireMonths = yearsToRetire * 12
  let balance = currentSavings
  const series: SeriesPoint[] = []

  for (let m = 1; m <= preRetireMonths; m++) {
    balance = (balance + monthlyContribution) * (1 + monthlyPreRate)
    if (m % 12 === 0) {
      series.push({
        label: `Age ${currentAge + m / 12}`,
        invested: Math.round(currentSavings + monthlyContribution * m),
        value: Math.round(balance),
      })
    }
  }

  const projectedCorpus = Math.round(balance)
  const shortfall = Math.max(0, corpusNeeded - projectedCorpus)

  // Monthly SIP needed to fill shortfall
  let monthlyNeeded = monthlyContribution
  if (shortfall > 0 && monthlyPreRate > 0 && preRetireMonths > 0) {
    const fvFactor = (Math.pow(1 + monthlyPreRate, preRetireMonths) - 1) / monthlyPreRate * (1 + monthlyPreRate)
    monthlyNeeded = monthlyContribution + shortfall / fvFactor
  }

  return { corpusNeeded: Math.round(corpusNeeded), projectedCorpus, monthlyNeeded: Math.round(monthlyNeeded), shortfall: Math.round(shortfall), series }
}

export default function RetirementTool() {
  const [currentAge, setCurrentAge] = useState(30)
  const [retireAge, setRetireAge] = useState(60)
  const [lifeExpectancy, setLifeExpectancy] = useState(85)
  const [currentSavings, setCurrentSavings] = useState(500000)
  const [monthlyExpense, setMonthlyExpense] = useState(50000)
  const [monthlyContribution, setMonthlyContribution] = useState(20000)
  const [inflationRate, setInflationRate] = useState(6)
  const [preRetireReturn, setPreRetireReturn] = useState(12)
  const [postRetireReturn, setPostRetireReturn] = useState(7)

  const result = useMemo(() => calcRetirement({
    currentAge, retireAge, lifeExpectancy, currentSavings,
    monthlyExpense, inflationRate, preRetireReturn, postRetireReturn,
    monthlyContribution,
  }), [currentAge, retireAge, lifeExpectancy, currentSavings, monthlyExpense, monthlyContribution, inflationRate, preRetireReturn, postRetireReturn])

  const onTrack = result.shortfall === 0

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="grid gap-6 md:grid-cols-2">
        {/* Inputs */}
        <div className="card space-y-6 p-6">
          <SectionTitle>Your Profile</SectionTitle>
          <SliderField label="Current Age" value={currentAge} min={18} max={55} step={1} unit=" yrs" onChange={setCurrentAge} />
          <SliderField label="Retirement Age" value={retireAge} min={currentAge + 1} max={70} step={1} unit=" yrs" onChange={setRetireAge} />
          <SliderField label="Life Expectancy" value={lifeExpectancy} min={retireAge + 1} max={100} step={1} unit=" yrs" onChange={setLifeExpectancy} />
          <SliderField label="Current Savings" value={currentSavings} min={0} max={10000000} step={50000} format={formatCompactINR} onChange={setCurrentSavings} />
          <SliderField label="Monthly Contribution" value={monthlyContribution} min={1000} max={200000} step={1000} format={formatCompactINR} onChange={setMonthlyContribution} />
          <SliderField label="Monthly Expenses Today" value={monthlyExpense} min={10000} max={500000} step={5000} format={formatCompactINR} onChange={setMonthlyExpense} />
        </div>

        <div className="card space-y-6 p-6">
          <SectionTitle>Return & Inflation</SectionTitle>
          <SliderField label="Pre-Retirement Return" value={preRetireReturn} min={4} max={18} step={0.5} unit="%" onChange={setPreRetireReturn} />
          <SliderField label="Post-Retirement Return" value={postRetireReturn} min={3} max={12} step={0.5} unit="%" onChange={setPostRetireReturn} />
          <SliderField label="Inflation Rate" value={inflationRate} min={3} max={10} step={0.5} unit="%" onChange={setInflationRate} />
        </div>
      </div>

      {/* Result hero */}
      <ResultHero
        label={onTrack ? '🎉 You\'re on track!' : '⚠️ Shortfall detected'}
        value={onTrack ? result.projectedCorpus : result.shortfall}
        sub={onTrack
          ? `Projected corpus of ${formatCompactINR(result.projectedCorpus)} exceeds goal`
          : `Need ₹${formatCompactINR(result.monthlyNeeded)}/mo to bridge the gap`}
        accent={onTrack ? '#1B6B4C' : '#B5482E'}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Corpus Needed" value={formatCompactINR(result.corpusNeeded)} />
        <Stat label="Projected Corpus" value={formatCompactINR(result.projectedCorpus)} />
        <Stat label="Years to Retire" value={`${retireAge - currentAge} yrs`} />
        <Stat label="Retirement Duration" value={`${lifeExpectancy - retireAge} yrs`} />
      </div>

      {/* Chart */}
      <div className="card p-6">
        <SectionTitle>Savings Growth to Retirement</SectionTitle>
        <BalanceChart series={result.series} />
      </div>

      <Note>
        Corpus needed uses a present-value annuity model for your retirement years.
        Returns and inflation are illustrative — review with a financial planner before acting.
      </Note>
    </div>
  )
}
