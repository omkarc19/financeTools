// Central registry: drives the nav grid, routing, and the chatbot's recommendations.
import {
  TrendingUp,
  Coins,
  Landmark,
  PiggyBank,
  Home,
  Receipt,
  PieChart,
  Snowflake,
  Sunset,
  type LucideIcon,
} from 'lucide-react'

export type ToolId =
  | 'sip'
  | 'lumpsum'
  | 'fdrd'
  | 'ppf'
  | 'loan'
  | 'tax'
  | 'budget'
  | 'debt'
  | 'retirement'

export interface ToolMeta {
  id: ToolId
  name: string
  tagline: string
  blurb: string
  icon: LucideIcon
  category: 'Invest' | 'Save' | 'Borrow' | 'Plan'
  accent: string // hex for the icon chip
  keywords: string[] // for chatbot intent matching
}

export const TOOLS: ToolMeta[] = [
  {
    id: 'sip',
    name: 'SIP Calculator',
    tagline: 'Grow wealth, month by month',
    blurb: 'Project your mutual-fund SIP, with an optional yearly step-up.',
    icon: TrendingUp,
    category: 'Invest',
    accent: '#1B6B4C',
    keywords: [
      'sip', 'mutual fund', 'monthly investment', 'systematic', 'step up', 'stepup',
      'invest every month', 'recurring investment', 'wealth', 'grow money', 'compounding',
      'how much will i have', 'future value', 'equity', 'index fund',
    ],
  },
  {
    id: 'lumpsum',
    name: 'Lumpsum Calculator',
    tagline: 'One-time investment, compounded',
    blurb: 'See what a single lump-sum investment grows to over time.',
    icon: Coins,
    category: 'Invest',
    accent: '#2E9E6E',
    keywords: [
      'lumpsum', 'lump sum', 'one time investment', 'onetime', 'bonus invest',
      'invest at once', 'cagr', 'double my money', 'rule of 72', 'one shot',
    ],
  },
  {
    id: 'fdrd',
    name: 'FD & RD Calculator',
    tagline: 'Fixed & recurring deposits, with TDS',
    blurb: 'Maturity value for FDs and RDs, with a TDS-on-interest estimate.',
    icon: Landmark,
    category: 'Save',
    accent: '#0E3A2C',
    keywords: [
      'fd', 'fixed deposit', 'rd', 'recurring deposit', 'bank deposit', 'tds',
      'interest on deposit', 'maturity', 'safe investment', 'guaranteed return',
      'term deposit', 'quarterly',
    ],
  },
  {
    id: 'ppf',
    name: 'PPF Calculator',
    tagline: 'Tax-free, 15-year compounding',
    blurb: 'Public Provident Fund maturity with a year-by-year breakdown.',
    icon: PiggyBank,
    category: 'Save',
    accent: '#E0892E',
    keywords: [
      'ppf', 'public provident fund', 'provident', 'tax free', 'tax-free',
      '80c', 'retirement safe', 'government scheme', '15 year', 'long term safe',
    ],
  },
  {
    id: 'loan',
    name: 'Home Loan & EMI',
    tagline: 'EMI, interest & prepayment savings',
    blurb: 'EMI, full amortization, and how much prepaying saves you.',
    icon: Home,
    category: 'Borrow',
    accent: '#B5482E',
    keywords: [
      'loan', 'emi', 'home loan', 'house loan', 'mortgage', 'car loan', 'personal loan',
      'amortization', 'prepay', 'prepayment', 'foreclose', 'interest saved', 'tenure',
      'monthly payment', 'installment', 'borrow',
    ],
  },
  {
    id: 'tax',
    name: 'Income Tax — Old vs New',
    tagline: 'Which regime saves you more',
    blurb: 'Compare old and new regime tax side-by-side for FY 2025-26.',
    icon: Receipt,
    category: 'Plan',
    accent: '#1B6B4C',
    keywords: [
      'tax', 'income tax', 'old regime', 'new regime', 'save tax', 'tax saving',
      'which regime', '80c', 'deduction', 'taxable', 'slab', 'salary tax', 'tds salary',
      'how much tax', 'rebate', '87a',
    ],
  },
  {
    id: 'budget',
    name: 'Budget Planner',
    tagline: '50-30-20 or your own split',
    blurb: 'Split your income into needs, wants and savings envelopes.',
    icon: PieChart,
    category: 'Plan',
    accent: '#E0892E',
    keywords: [
      'budget', 'budgeting', 'spending', 'expense', '50 30 20', '50-30-20',
      'envelope', 'where does my money go', 'monthly plan', 'salary split',
      'needs wants savings', 'how to budget', 'manage money',
    ],
  },
  {
    id: 'debt',
    name: 'Debt Payoff',
    tagline: 'Snowball vs Avalanche',
    blurb: 'Find the fastest, cheapest order to clear multiple debts.',
    icon: Snowflake,
    category: 'Borrow',
    accent: '#0E3A2C',
    keywords: [
      'debt', 'payoff', 'snowball', 'avalanche', 'multiple loans', 'credit card debt',
      'clear debt', 'pay off', 'become debt free', 'debt free', 'which loan first',
      'get out of debt', 'loans order',
    ],
  },
  {
    id: 'retirement',
    name: 'Retirement Planner',
    tagline: 'Will your corpus last a lifetime?',
    blurb: 'Calculate the corpus you need, project your savings, and find the monthly SIP to retire on time.',
    icon: Sunset,
    category: 'Plan',
    accent: '#7C3AED',
    keywords: [
      'retirement', 'retire', 'corpus', 'pension', 'retire early', 'fire',
      'how much to retire', 'retirement planning', 'retirement savings',
      'retire at 50', 'retire at 60', 'financial independence', 'post retirement',
    ],
  },
]

export function getTool(id: ToolId): ToolMeta {
  return TOOLS.find((t) => t.id === id)!
}
