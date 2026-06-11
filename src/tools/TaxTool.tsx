import { useMemo, useState } from 'react'
import { calcTaxNew, calcTaxOld, type TaxBreakdown } from '../lib/finance'
import { formatCompactINR, formatINR } from '../lib/format'
import { NumberField, SliderField, Note, SectionTitle } from '../components/ui'

function RegimeCard({
  title,
  subtitle,
  data,
  winner,
}: {
  title: string
  subtitle: string
  data: TaxBreakdown
  winner: boolean
}) {
  return (
    <div
      className={`card p-6 transition ${
        winner ? 'border-emerald/50 bg-emerald/[0.05] shadow-lift' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <h4 className="font-display text-lg font-semibold text-ink">{title}</h4>
          <p className="text-xs text-ink-soft">{subtitle}</p>
        </div>
        {winner && (
          <span className="rounded-full bg-emerald px-3 py-1 text-xs font-semibold text-paper">
            Saves more
          </span>
        )}
      </div>

      <p className="nums mt-4 font-mono text-3xl font-semibold tracking-tight text-forest">
        {formatINR(data.totalTax)}
      </p>
      <p className="text-xs text-ink-soft">total tax payable (incl. 4% cess)</p>

      <dl className="mt-5 space-y-2 text-sm">
        <Row label="Total deductions" value={formatCompactINR(data.deductions)} />
        <Row label="Taxable income" value={formatCompactINR(data.taxableIncome)} strong />
        <Row label="Tax before cess" value={formatCompactINR(data.tax)} />
        {data.rebate > 0 && (
          <Row label="Rebate u/s 87A" value={`– ${formatCompactINR(data.rebate)}`} good />
        )}
        <Row label="Health & edu cess" value={formatCompactINR(data.cess)} />
      </dl>

      {data.slabwise.length > 0 && (
        <div className="mt-4 border-t border-line/60 pt-3">
          <p className="field-label mb-2">Slab-wise tax</p>
          <div className="space-y-1 font-mono text-[0.78rem]">
            {data.slabwise.map((s, i) => (
              <div key={i} className="flex justify-between text-ink-soft">
                <span>
                  {s.range} <span className="text-ink-soft/60">@ {s.rate}%</span>
                </span>
                <span>{formatCompactINR(s.tax)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Row({ label, value, strong, good }: { label: string; value: string; strong?: boolean; good?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-ink-soft">{label}</dt>
      <dd className={`nums font-mono ${strong ? 'font-semibold text-ink' : good ? 'text-emerald' : 'text-ink-soft'}`}>
        {value}
      </dd>
    </div>
  )
}

export default function TaxTool() {
  const [income, setIncome] = useState(1500000)
  const [d80c, setD80c] = useState(150000)
  const [d80d, setD80d] = useState(25000)
  const [hra, setHra] = useState(0)
  const [homeLoan, setHomeLoan] = useState(0)
  const [nps, setNps] = useState(0)

  const oldT = useMemo(
    () =>
      calcTaxOld({
        grossIncome: income,
        ded80C: d80c,
        ded80D: d80d,
        hra,
        homeLoanInterest: homeLoan,
        nps80CCD1B: nps,
      }),
    [income, d80c, d80d, hra, homeLoan, nps],
  )
  const newT = useMemo(() => calcTaxNew(income), [income])

  const oldWins = oldT.totalTax < newT.totalTax
  const saving = Math.abs(oldT.totalTax - newT.totalTax)

  return (
    <div className="space-y-6">
      <div className="card p-6 animate-fade-up">
        <SectionTitle>Your income & deductions</SectionTitle>
        <div className="mt-5">
          <SliderField
            label="Gross annual income (CTC)"
            value={income}
            onChange={setIncome}
            min={300000}
            max={10000000}
            step={50000}
            prefix="₹"
            format={(v) => v.toLocaleString('en-IN')}
          />
        </div>
        <p className="field-label mt-6 mb-3">Deductions (used by the old regime only)</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <NumberField label="80C (PF, ELSS, etc.)" value={d80c} onChange={setD80c} prefix="₹" step={5000} />
          <NumberField label="80D (health insurance)" value={d80d} onChange={setD80d} prefix="₹" step={1000} />
          <NumberField label="HRA exemption" value={hra} onChange={setHra} prefix="₹" step={5000} />
          <NumberField label="Home loan interest" value={homeLoan} onChange={setHomeLoan} prefix="₹" step={10000} />
          <NumberField label="NPS 80CCD(1B)" value={nps} onChange={setNps} prefix="₹" step={5000} />
        </div>
        <div className="mt-4">
          <Note>
            FY 2025-26 (AY 2026-27), resident individual below 60. New regime: ₹75k standard
            deduction, nil tax up to ₹12L taxable (rebate u/s 87A). Old regime: ₹50k standard
            deduction + the deductions above. Surcharge for very high incomes is not modelled.
          </Note>
        </div>
      </div>

      <div
        className={`card flex flex-col items-center gap-1 p-6 text-center animate-fade-up ${
          'border-emerald/40 bg-emerald/[0.05]'
        }`}
        style={{ animationDelay: '60ms' }}
      >
        <p className="field-label">Recommendation</p>
        <p className="font-display text-2xl font-semibold text-forest">
          {saving === 0 ? 'Both regimes cost the same' : `${oldWins ? 'Old' : 'New'} regime saves you ${formatINR(saving)}`}
        </p>
        <p className="text-sm text-ink-soft">
          {saving === 0
            ? 'Pick the new regime for simpler filing.'
            : `That's ${formatCompactINR(saving)} less tax per year by choosing the ${oldWins ? 'old' : 'new'} regime.`}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="animate-fade-up" style={{ animationDelay: '100ms' }}>
          <RegimeCard title="New regime" subtitle="Lower slabs, almost no deductions" data={newT} winner={!oldWins && saving > 0} />
        </div>
        <div className="animate-fade-up" style={{ animationDelay: '140ms' }}>
          <RegimeCard title="Old regime" subtitle="Higher slabs, full deductions" data={oldT} winner={oldWins && saving > 0} />
        </div>
      </div>
    </div>
  )
}
