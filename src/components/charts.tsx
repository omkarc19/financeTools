import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCompactINR } from '../lib/format'

const axis = { fontSize: 11, fill: '#33473D', fontFamily: '"Geist Mono", monospace' }

function TooltipBox({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-line bg-[#FBF8F1] px-3 py-2 shadow-lift">
      <p className="mb-1 font-mono text-xs font-semibold text-ink">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="nums font-mono text-xs" style={{ color: p.color }}>
          {p.name}: {formatCompactINR(p.value)}
        </p>
      ))}
    </div>
  )
}

// Invested vs Value area chart (SIP, lumpsum, RD)
export function GrowthChart({
  data,
  height = 240,
}: {
  data: { label: string; invested: number; value: number }[]
  height?: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="gValue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2E9E6E" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#2E9E6E" stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="gInvested" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E0892E" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#E0892E" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="2 4" stroke="#D8CFBE" vertical={false} />
        <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={{ stroke: '#D8CFBE' }} />
        <YAxis
          tick={axis}
          tickLine={false}
          axisLine={false}
          width={52}
          tickFormatter={(v) => formatCompactINR(v).replace('₹', '')}
        />
        <Tooltip content={<TooltipBox />} />
        <Area
          type="monotone"
          dataKey="invested"
          name="Invested"
          stroke="#E0892E"
          strokeWidth={2}
          fill="url(#gInvested)"
        />
        <Area
          type="monotone"
          dataKey="value"
          name="Value"
          stroke="#1B6B4C"
          strokeWidth={2.5}
          fill="url(#gValue)"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

// Single-series declining balance (loan, debt payoff)
export function BalanceChart({
  data,
  dataKey = 'balance',
  xKey = 'month',
  color = '#B5482E',
  height = 220,
}: {
  data: any[]
  dataKey?: string
  xKey?: string
  color?: string
  height?: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="gBal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="2 4" stroke="#D8CFBE" vertical={false} />
        <XAxis dataKey={xKey} tick={axis} tickLine={false} axisLine={{ stroke: '#D8CFBE' }} />
        <YAxis
          tick={axis}
          tickLine={false}
          axisLine={false}
          width={52}
          tickFormatter={(v) => formatCompactINR(v).replace('₹', '')}
        />
        <Tooltip content={<TooltipBox />} />
        <Area
          type="monotone"
          dataKey={dataKey}
          name="Balance"
          stroke={color}
          strokeWidth={2.5}
          fill="url(#gBal)"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

// Donut for budgets and invested-vs-gain splits
export function Donut({
  data,
  height = 220,
}: {
  data: { name: string; value: number; color: string }[]
  height?: number
}) {
  const total = data.reduce((s, d) => s + d.value, 0)
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius="58%"
          outerRadius="92%"
          paddingAngle={2}
          stroke="none"
        >
          {data.map((d) => (
            <Cell key={d.name} fill={d.color} />
          ))}
        </Pie>
        <Tooltip
          content={({ active, payload }: any) => {
            if (!active || !payload?.length) return null
            const p = payload[0]
            const pct = total ? ((p.value / total) * 100).toFixed(0) : 0
            return (
              <div className="rounded-lg border border-line bg-[#FBF8F1] px-3 py-2 shadow-lift">
                <p className="nums font-mono text-xs" style={{ color: p.payload.color }}>
                  {p.name}: {formatCompactINR(p.value)} ({pct}%)
                </p>
              </div>
            )
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
