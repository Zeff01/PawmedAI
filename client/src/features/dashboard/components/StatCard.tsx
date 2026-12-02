import type { ComponentType, SVGProps } from 'react'

type StatCardProps = {
  label: string
  value: number | undefined
  loading: boolean
  icon: ComponentType<SVGProps<SVGSVGElement>>
  /** Percent change against the previous window, when the API supplies one. */
  change?: number | null
  /** How to read a positive change — abnormal results going up is not good news. */
  changeIntent?: 'more-is-good' | 'more-is-bad' | 'neutral'
  hint?: string
  accent?: 'blue' | 'emerald' | 'amber' | 'slate'
}

const ACCENTS = {
  blue: 'bg-blue-50 text-blue-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  slate: 'bg-slate-100 text-slate-500',
} as const

export function StatCard({
  label,
  value,
  loading,
  icon: Icon,
  change,
  changeIntent = 'neutral',
  hint,
  accent = 'slate',
}: StatCardProps) {
  const hasChange = !loading && change !== null && change !== undefined
  const positive = (change ?? 0) >= 0

  const changeTone =
    changeIntent === 'neutral'
      ? 'text-slate-500'
      : (changeIntent === 'more-is-good') === positive
        ? 'text-emerald-600'
        : 'text-red-500'

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-[15px] font-medium text-slate-600">
          {label}
        </p>
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${ACCENTS[accent]}`}
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>

      <div className="mt-5 flex items-baseline gap-2.5">
        {loading ? (
          <span className="inline-block h-10 w-16 animate-pulse rounded-lg bg-slate-100" />
        ) : (
          <span className="font-display text-[2.5rem] leading-none font-semibold text-slate-900 tabular-nums">
            {value ?? 0}
          </span>
        )}
        {hasChange ? (
          <span
            className={`rounded-full bg-slate-50 px-2 py-0.5 text-sm font-bold ${changeTone}`}
          >
            {positive ? '+' : '−'}
            {Math.abs(change)}%
          </span>
        ) : null}
      </div>

      {hint ? (
        <p className="mt-3 text-[13px] leading-relaxed text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
