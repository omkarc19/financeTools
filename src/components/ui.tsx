import { ReactNode } from 'react'

// ── Number input with a label and optional unit/prefix ───────────────────────
export function NumberField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = 1,
  min,
  max,
}: {
  label: string
  value: number
  onChange: (v: number) => void
  prefix?: string
  suffix?: string
  step?: number
  min?: number
  max?: number
}) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <div className="mt-1.5 flex items-center rounded-xl border border-line bg-paper focus-within:border-emerald focus-within:ring-2 focus-within:ring-emerald/15 transition">
        {prefix && <span className="pl-3 text-ink-soft font-medium">{prefix}</span>}
        <input
          type="number"
          inputMode="decimal"
          value={Number.isFinite(value) ? value : ''}
          step={step}
          min={min}
          max={max}
          onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
          className="nums w-full bg-transparent px-3 py-2.5 font-mono text-[0.95rem] text-ink outline-none placeholder:text-ink-soft/40"
        />
        {suffix && <span className="pr-3 text-ink-soft font-medium">{suffix}</span>}
      </div>
    </label>
  )
}

// ── Slider + synced number entry ─────────────────────────────────────────────
export function SliderField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  prefix,
  suffix,
  format,
}: {
  label: string
  value: number
  onChange: (v: number) => void
  min: number
  max: number
  step?: number
  prefix?: string
  suffix?: string
  format?: (v: number) => string
}) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="field-label">{label}</span>
        <span className="nums font-mono text-sm font-semibold text-forest">
          {prefix}
          {format ? format(value) : value.toLocaleString('en-IN')}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        className="mt-3 w-full"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          // filled portion of the track
          background: `linear-gradient(90deg, #1B6B4C ${pct}%, #D8CFBE ${pct}%)`,
        }}
      />
    </div>
  )
}

// ── Segmented toggle (e.g. Old vs New regime, Snowball vs Avalanche) ──────────
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div className="inline-flex rounded-full border border-line bg-paper p-1">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
            value === o.value
              ? 'bg-forest text-paper shadow-sm'
              : 'text-ink-soft hover:text-ink'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

// ── The big headline result ──────────────────────────────────────────────────
export function ResultHero({
  label,
  value,
  sub,
  accent = 'forest',
}: {
  label: string
  value: string
  sub?: ReactNode
  accent?: 'forest' | 'saffron' | 'clay'
}) {
  const color =
    accent === 'saffron' ? 'text-saffron' : accent === 'clay' ? 'text-clay' : 'text-forest'
  return (
    <div>
      <p className="field-label">{label}</p>
      <p className={`nums mt-1 font-mono text-4xl font-semibold tracking-tight ${color} md:text-5xl`}>
        {value}
      </p>
      {sub && <p className="mt-2 text-sm text-ink-soft">{sub}</p>}
    </div>
  )
}

// ── Small stat tile ──────────────────────────────────────────────────────────
export function Stat({
  label,
  value,
  tone = 'default',
}: {
  label: string
  value: string
  tone?: 'default' | 'good' | 'warn'
}) {
  const valueColor =
    tone === 'good' ? 'text-emerald' : tone === 'warn' ? 'text-clay' : 'text-ink'
  return (
    <div className="rounded-xl border border-line bg-paper/60 px-4 py-3">
      <p className="field-label">{label}</p>
      <p className={`nums mt-1 font-mono text-xl font-semibold ${valueColor}`}>{value}</p>
    </div>
  )
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="font-display text-lg font-semibold text-ink">{children}</h3>
  )
}

// ── Note / disclaimer line ───────────────────────────────────────────────────
export function Note({ children }: { children: ReactNode }) {
  return (
    <p className="text-xs leading-relaxed text-ink-soft/80">
      <span className="font-semibold text-ink-soft">Note · </span>
      {children}
    </p>
  )
}
