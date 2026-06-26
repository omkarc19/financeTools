// ─────────────────────────────────────────────────────────────────────────────
// Pure finance math. No UI, no side-effects. Every function is unit-testable.
// All rates are annual percentages (e.g. 12 means 12%) unless noted.
// ─────────────────────────────────────────────────────────────────────────────

export interface SeriesPoint {
  label: string
  invested: number
  value: number
}

// ── SIP (with optional annual step-up) ───────────────────────────────────────
// Contributions assumed at the START of each month (annuity-due), the convention
// most Indian SIP calculators use. Step-up raises the monthly amount every 12 mo.
export interface SipResult {
  invested: number
  futureValue: number
  gain: number
  series: SeriesPoint[]
}

export function calcSip(params: {
  monthly: number
  annualReturn: number
  years: number
  stepUpPct?: number // yearly % increase in contribution
}): SipResult {
  const { monthly, annualReturn, years } = params
  const stepUp = params.stepUpPct ?? 0
  const i = annualReturn / 100
  const totalMonths = Math.round(years * 12)

  let balance = 0
  let invested = 0
  let current = monthly
  const series: SeriesPoint[] = []

  for (let m = 1; m <= totalMonths; m++) {
    // contribute at start of month, then grow for the month
    balance = (balance + current) * (1 + i)
    invested += current
    if (m % 12 === 0) {
      series.push({
        label: `Y${m / 12}`,
        invested: Math.round(invested),
        value: Math.round(balance),
      })
      current = current * (1 + stepUp / 100) // step up for next year
    }
  }
  if (totalMonths % 12 !== 0) {
    series.push({
      label: `Y${(totalMonths / 12).toFixed(1)}`,
      invested: Math.round(invested),
      value: Math.round(balance),
    })
  }

  return {
    invested: Math.round(invested),
    futureValue: Math.round(balance),
    gain: Math.round(balance - invested),
    series,
  }
}

// ── Lumpsum (one-time investment, annual compounding) ────────────────────────
export interface LumpsumResult {
  invested: number
  futureValue: number
  gain: number
  series: SeriesPoint[]
}

export function calcLumpsum(params: {
  principal: number
  annualReturn: number
  years: number
}): LumpsumResult {
  const { principal, annualReturn, years } = params
  const r = annualReturn / 100
  const series: SeriesPoint[] = []
  const wholeYears = Math.max(1, Math.round(years))
  for (let y = 1; y <= wholeYears; y++) {
    series.push({
      label: `Y${y}`,
      invested: Math.round(principal),
      value: Math.round(principal * Math.pow(1 + r, y)),
    })
  }
  const fv = principal * Math.pow(1 + r, years)
  return {
    invested: Math.round(principal),
    futureValue: Math.round(fv),
    gain: Math.round(fv - principal),
    series,
  }
}

// ── Fixed Deposit (quarterly compounding) with TDS estimate ──────────────────
export interface FdResult {
  principal: number
  maturity: number
  interest: number
  tds: number
  maturityAfterTds: number
  series: SeriesPoint[]
}

// TDS: banks deduct 10% on interest once annual interest crosses a threshold
// (₹40,000 general, ₹50,000 senior citizens). We estimate per-year interest.
export function calcFd(params: {
  principal: number
  annualRate: number
  years: number
  isSenior?: boolean
}): FdResult {
  const { principal, annualRate, years } = params
  const tdsThreshold = params.isSenior ? 50000 : 40000
  const r = annualRate / 100
  const n = 4 // quarterly
  const series: SeriesPoint[] = []

  let tds = 0
  let prevValue = principal
  const wholeYears = Math.max(1, Math.ceil(years))
  for (let y = 1; y <= Math.min(wholeYears, Math.ceil(years)); y++) {
    const t = Math.min(y, years)
    const value = principal * Math.pow(1 + r / n, n * t)
    const yearlyInterest = value - prevValue
    if (yearlyInterest > tdsThreshold) {
      tds += (yearlyInterest - tdsThreshold) * 0.01 + 0 // 10% on amount above threshold
    }
    series.push({
      label: `Y${y}`,
      invested: Math.round(principal),
      value: Math.round(value),
    })
    prevValue = value
  }

  const maturity = principal * Math.pow(1 + r / n, n * years)
  const interest = maturity - principal
  return {
    principal: Math.round(principal),
    maturity: Math.round(maturity),
    interest: Math.round(interest),
    tds: Math.round(tds),
    maturityAfterTds: Math.round(maturity - tds),
    series,
  }
}

// ── Recurring Deposit (monthly deposits, quarterly compounding approx.) ───────
export interface RdResult {
  invested: number
  maturity: number
  interest: number
  series: SeriesPoint[]
}

export function calcRd(params: {
  monthly: number
  annualRate: number
  months: number
}): RdResult {
  const { monthly, annualRate, months } = params
  // RD in India compounds quarterly; we use the monthly-rate annuity approximation
  // which is within a fraction of a percent and standard for calculators.
  const i = annualRate / 100 / 12
  const series: SeriesPoint[] = []
  let balance = 0
  let invested = 0
  for (let m = 1; m <= months; m++) {
    balance = (balance + monthly) * (1 + i)
    invested += monthly
    if (m % 12 === 0 || m === months) {
      series.push({
        label: m % 12 === 0 ? `Y${m / 12}` : `${m}mo`,
        invested: Math.round(invested),
        value: Math.round(balance),
      })
    }
  }
  return {
    invested: Math.round(invested),
    maturity: Math.round(balance),
    interest: Math.round(balance - invested),
    series,
  }
}

// ── PPF (annual contribution, annual compounding, 15-yr lock-in) ──────────────
export interface PpfRow {
  year: number
  contribution: number
  interest: number
  balance: number
}
export interface PpfResult {
  invested: number
  maturity: number
  interest: number
  rows: PpfRow[]
}

export function calcPpf(params: {
  yearly: number
  annualRate: number // current 7.1
  years: number // typically 15
}): PpfResult {
  const { yearly, annualRate, years } = params
  const r = annualRate / 100
  let balance = 0
  let invested = 0
  const rows: PpfRow[] = []
  for (let y = 1; y <= years; y++) {
    // contribution at start of year, interest on closing balance
    const opening = balance + yearly
    const interest = opening * r
    balance = opening + interest
    invested += yearly
    rows.push({
      year: y,
      contribution: Math.round(yearly),
      interest: Math.round(interest),
      balance: Math.round(balance),
    })
  }
  return {
    invested: Math.round(invested),
    maturity: Math.round(balance),
    interest: Math.round(balance - invested),
    rows,
  }
}

// ── Home Loan EMI + amortization + prepayment ────────────────────────────────
export interface AmortRow {
  month: number
  emi: number
  principal: number
  interest: number
  prepay: number
  balance: number
}
export interface LoanResult {
  emi: number
  totalInterest: number
  totalPayment: number
  months: number
  schedule: AmortRow[]
  yearly: { year: number; principal: number; interest: number; balance: number }[]
}

export function emi(principal: number, annualRate: number, months: number): number {
  const i = annualRate / 100 / 12
  if (i === 0) return principal / months
  return (principal * i * Math.pow(1 + i, months - 1)) / (Math.pow(1 + i, months) - 1)
}

export function calcLoan(params: {
  principal: number
  annualRate: number
  years: number
  extraMonthly?: number // recurring extra principal each month
  oneTimePrepay?: number // lump sum applied after `prepayAtMonth`
  prepayAtMonth?: number
}): LoanResult {
  const { principal, annualRate, years } = params
  const extraMonthly = params.extraMonthly ?? 0
  const oneTimePrepay = params.oneTimePrepay ?? 0
  const prepayAtMonth = params.prepayAtMonth ?? 12
  const i = annualRate / 100 / 12
  const baseMonths = Math.round(years * 12)
  const scheduledEmi = emi(principal, annualRate, baseMonths)

  let balance = principal
  let totalInterest = 0
  const schedule: AmortRow[] = []
  let month = 0

  while (balance > 0.5 && month < baseMonths * 2 + 1200) {
    month++
    const interest = balance * i
    let principalPaid = scheduledEmi - interest
    let prepay = extraMonthly
    if (month === prepayAtMonth && oneTimePrepay > 0) prepay += oneTimePrepay

    // Don't overpay the final installment
    if (principalPaid + prepay >= balance) {
      principalPaid = Math.min(principalPaid, balance)
      prepay = Math.max(0, balance - principalPaid)
    }

    balance = balance - principalPaid - prepay
    totalInterest += interest
    schedule.push({
      month,
      emi: Math.round(scheduledEmi),
      principal: Math.round(principalPaid),
      interest: Math.round(interest),
      prepay: Math.round(prepay),
      balance: Math.round(Math.max(0, balance)),
    })
    if (balance <= 0.5) break
  }

  // Aggregate yearly for charts
  const yearly: LoanResult['yearly'] = []
  for (let y = 0; y * 12 < schedule.length; y++) {
    const slice = schedule.slice(y * 12, y * 12 + 12)
    yearly.push({
      year: y + 1,
      principal: Math.round(slice.reduce((s, r) => s + r.principal + r.prepay, 0)),
      interest: Math.round(slice.reduce((s, r) => s + r.interest, 0)),
      balance: slice[slice.length - 1]?.balance ?? 0,
    })
  }

  return {
    emi: Math.round(scheduledEmi),
    totalInterest: Math.round(totalInterest),
    totalPayment: Math.round(principal + totalInterest),
    months: schedule.length,
    schedule,
    yearly,
  }
}

// ── Income Tax — Old vs New regime (FY 2025-26 / AY 2026-27, individual <60) ──
export interface Slab {
  upTo: number // upper bound of slab (Infinity for top)
  rate: number // percentage
}
export interface TaxBreakdown {
  grossIncome: number
  deductions: number
  taxableIncome: number
  tax: number // before cess, after rebate
  rebate: number
  cess: number
  totalTax: number
  slabwise: { range: string; taxed: number; rate: number; tax: number }[]
}

const NEW_SLABS: Slab[] = [
  { upTo: 400000, rate: 0 },
  { upTo: 800000, rate: 5 },
  { upTo: 1200000, rate: 10 },
  { upTo: 1600000, rate: 15 },
  { upTo: 2000000, rate: 20 },
  { upTo: 2400000, rate: 25 },
  { upTo: Infinity, rate: 30 },
]

const OLD_SLABS: Slab[] = [
  { upTo: 250000, rate: 0 },
  { upTo: 500000, rate: 5 },
  { upTo: 1000000, rate: 20 },
  { upTo: Infinity, rate: 30 },
]

function applySlabs(taxable: number, slabs: Slab[]) {
  let tax = 0
  let lower = 0
  const slabwise: TaxBreakdown['slabwise'] = []
  for (const slab of slabs) {
    if (taxable <= lower) break
    const taxedInThisSlab = Math.min(taxable, slab.upTo) - lower
    if (taxedInThisSlab > 0 && slab.rate > 0) {
      const t = (taxedInThisSlab * slab.rate) / 100
      tax += t
      slabwise.push({
        range: `${(lower / 100000).toFixed(1)}L – ${slab.upTo === Infinity ? '∞' : (slab.upTo / 100000).toFixed(1) + 'L'}`,
        taxed: Math.round(taxedInThisSlab),
        rate: slab.rate,
        tax: Math.round(t),
      })
    }
    lower = slab.upTo
  }
  return { tax, slabwise }
}

export function calcTaxNew(grossIncome: number): TaxBreakdown {
  const standardDeduction = 75000
  const taxable = Math.max(0, grossIncome - standardDeduction)
  const { tax, slabwise } = applySlabs(taxable, NEW_SLABS)

  // Section 87A rebate: full rebate if taxable income ≤ ₹12,00,000 (FY25-26)
  let rebate = 0
  if (taxable <= 1200000) rebate = tax
  const taxAfterRebate = Math.max(0, tax - rebate)
  const cess = taxAfterRebate * 0.04
  return {
    grossIncome,
    deductions: standardDeduction,
    taxableIncome: Math.round(taxable),
    tax: Math.round(taxAfterRebate),
    rebate: Math.round(rebate),
    cess: Math.round(cess),
    totalTax: Math.round(taxAfterRebate + cess),
    slabwise,
  }
}

export interface OldRegimeInputs {
  grossIncome: number
  ded80C?: number // max 1.5L
  ded80D?: number // health insurance
  hra?: number // exempt HRA
  homeLoanInterest?: number // max 2L self-occupied
  nps80CCD1B?: number // max 50k
  otherDeductions?: number
}

export function calcTaxOld(inp: OldRegimeInputs): TaxBreakdown {
  const standardDeduction = 50000
  const d80c = Math.min(inp.ded80C ?? 0, 150000)
  const d80d = inp.ded80D ?? 0
  const hra = inp.hra ?? 0
  const homeLoan = Math.min(inp.homeLoanInterest ?? 0, 200000)
  const nps = Math.min(inp.nps80CCD1B ?? 0, 50000)
  const other = inp.otherDeductions ?? 0
  const deductions = standardDeduction + d80c + d80d + hra + homeLoan + nps + other

  const taxable = Math.max(0, inp.grossIncome - deductions)
  const { tax, slabwise } = applySlabs(taxable, OLD_SLABS)

  // Section 87A (old regime): rebate up to ₹12,500 if taxable ≤ ₹5,00,000
  let rebate = 0
  if (taxable <= 500000) rebate = Math.min(tax, 12500)
  const taxAfterRebate = Math.max(0, tax - rebate)
  const cess = taxAfterRebate * 0.04
  return {
    grossIncome: inp.grossIncome,
    deductions: Math.round(deductions),
    taxableIncome: Math.round(taxable),
    tax: Math.round(taxAfterRebate),
    rebate: Math.round(rebate),
    cess: Math.round(cess),
    totalTax: Math.round(taxAfterRebate + cess),
    slabwise,
  }
}

// ── Budget planner (50-30-20 and custom envelopes) ───────────────────────────
export interface Envelope {
  id: string
  name: string
  pct: number
  group: 'needs' | 'wants' | 'savings'
}

export function splitBudget(income: number, envelopes: Envelope[]) {
  const rows = envelopes.map((e) => ({ ...e, amount: Math.round((income * e.pct) / 100) }))
  const totalPct = envelopes.reduce((s, e) => s + e.pct, 0)
  const groups = {
    needs: rows.filter((r) => r.group === 'needs'),
    wants: rows.filter((r) => r.group === 'wants'),
    savings: rows.filter((r) => r.group === 'savings'),
  }
  const groupTotals = {
    needs: groups.needs.reduce((s, r) => s + r.amount, 0),
    wants: groups.wants.reduce((s, r) => s + r.amount, 0),
    savings: groups.savings.reduce((s, r) => s + r.amount, 0),
  }
  return { rows, totalPct, groups, groupTotals, unallocated: Math.round(income * (100 - totalPct) / 100) }
}

// ── Debt payoff — Snowball vs Avalanche ──────────────────────────────────────
export interface Debt {
  id: string
  name: string
  balance: number
  rate: number // annual %
  minPayment: number
}
export interface PayoffResult {
  strategy: 'snowball' | 'avalanche'
  months: number
  totalInterest: number
  totalPaid: number
  order: string[] // names in payoff order
  balanceSeries: { month: number; balance: number }[]
}

export function simulatePayoff(
  debts: Debt[],
  extra: number,
  strategy: 'snowball' | 'avalanche',
): PayoffResult {
  // Clone so we never mutate caller data
  let working = debts.map((d) => ({ ...d }))
  const order: string[] = []
  let month = 0
  let totalInterest = 0
  let totalPaid = 0
  const balanceSeries: { month: number; balance: number }[] = []

  const sortFn = (a: Debt, b: Debt) =>
    strategy === 'snowball' ? a.balance - b.balance : b.rate - a.rate

  const safety = 1200 // 100 years guard
  while (working.some((d) => d.balance > 0.5) && month < safety) {
    month++
    // accrue interest
    for (const d of working) {
      if (d.balance <= 0) continue
      const interest = (d.balance * d.rate) / 100 / 12
      d.balance += interest
      totalInterest += interest
    }
    // budget = sum of all minimums + extra (snowball/avalanche reuse freed minimums)
    let budget = working.reduce((s, d) => s + (d.balance > 0 ? d.minPayment : 0), 0) + extra

    // pay minimums first
    const active = working.filter((d) => d.balance > 0)
    for (const d of active) {
      const pay = Math.min(d.minPayment, d.balance)
      d.balance -= pay
      budget -= pay
      totalPaid += pay
    }
    // throw the rest at the priority debt
    const queue = active.filter((d) => d.balance > 0).sort(sortFn)
    for (const d of queue) {
      if (budget <= 0) break
      const pay = Math.min(budget, d.balance)
      d.balance -= pay
      budget -= pay
      totalPaid += pay
    }
    // record any newly cleared debts in order
    for (const d of working) {
      if (d.balance <= 0.5 && !order.includes(d.name)) order.push(d.name)
    }
    const totalBal = working.reduce((s, d) => s + Math.max(0, d.balance), 0)
    balanceSeries.push({ month, balance: Math.round(totalBal) })
    working = working.map((d) => ({ ...d, balance: Math.max(0, d.balance) }))
  }

  return {
    strategy,
    months: month,
    totalInterest: Math.round(totalInterest),
    totalPaid: Math.round(totalPaid),
    order,
    balanceSeries,
  }
}

// ── Rule of 72 helper (used by the chatbot + a mini widget) ───────────────────
export function ruleOf72(rate: number): number {
  return rate > 0 ? 7.2 / rate : Infinity
}
