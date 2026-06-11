// Indian-style number + currency formatting (lakh / crore grouping).

export function formatINR(value: number, opts: { decimals?: number } = {}): string {
  const { decimals = 0 } = opts
  if (!isFinite(value)) return '—'
  const rounded = Number(value.toFixed(decimals))
  return '₹' + new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  }).format(rounded)
}

// Compact: ₹1.25 Cr, ₹4.50 L, ₹85.0 K
export function formatCompactINR(value: number): string {
  if (!isFinite(value)) return '—'
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''
  if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`
  if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)} L`
  if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)} K`
  return `${sign}₹${Math.round(abs)}`
}

export function formatNumber(value: number, decimals = 0): string {
  if (!isFinite(value)) return '—'
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  }).format(value)
}

export function formatPercent(value: number, decimals = 1): string {
  if (!isFinite(value)) return '—'
  return `${value.toFixed(decimals)}%`
}

// "3 yrs 4 mo" from a month count
export function formatMonths(months: number): string {
  if (!isFinite(months) || months <= 0) return '0 mo'
  const y = Math.floor(months / 12)
  const m = Math.round(months % 12)
  const parts: string[] = []
  if (y > 0) parts.push(`${y} yr${y > 1 ? 's' : ''}`)
  if (m > 0) parts.push(`${m} mo`)
  return parts.join(' ') || '0 mo'
}
