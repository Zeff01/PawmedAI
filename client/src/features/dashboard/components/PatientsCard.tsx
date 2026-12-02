import { UserGroupIcon } from '@heroicons/react/24/solid'

import { formatAge } from '@/features/cbc-analyzer/utils/format'
import type { Pet } from '@/features/cbc-analyzer/types'

const MAX_ROWS = 5

export function PatientsCard({
  pets,
  isLoading,
}: {
  pets: Array<Pet>
  isLoading: boolean
}) {
  // The API returns pets in its own order, so rank by workload here.
  const busiest = [...pets]
    .sort((a, b) => b.log_count - a.log_count)
    .slice(0, MAX_ROWS)

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
      <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
        <h2 className="text-lg font-semibold text-slate-900">Patients</h2>
        {!isLoading && pets.length > 0 ? (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-[13px] font-semibold text-slate-600 tabular-nums">
            {pets.length} on file
          </span>
        ) : null}
      </header>

      {isLoading ? (
        <ul className="divide-y divide-slate-100" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <li key={index} className="flex items-center gap-4 px-6 py-4">
              <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-slate-100" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
                <div className="h-2.5 w-36 animate-pulse rounded bg-slate-100" />
              </div>
            </li>
          ))}
        </ul>
      ) : busiest.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <UserGroupIcon className="h-5 w-5" />
          </div>
          <p className="mt-4 font-display text-lg font-semibold text-slate-800">
            No patients yet
          </p>
          <p className="mx-auto mt-1 max-w-xs text-sm leading-relaxed text-slate-500">
            Patients are created when you save an analysis against a new pet.
          </p>
        </div>
      ) : (
        <ul className="grid divide-y divide-slate-100 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3">
          {busiest.map((pet) => (
            <li key={pet.id} className="flex items-center gap-4 px-6 py-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 font-display text-sm font-semibold text-blue-700 uppercase">
                {(pet.name || '?').charAt(0)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-[15px] font-medium text-slate-900">
                  {pet.name}
                </p>
                <p className="truncate text-[13px] text-slate-500">
                  {pet.species_display}
                  {pet.breed ? ` · ${pet.breed}` : ''} ·{' '}
                  {formatAge(pet.age_years)}
                </p>
              </div>
              <span className="shrink-0 text-[13px] font-semibold text-slate-500 tabular-nums">
                {pet.log_count} record{pet.log_count === 1 ? '' : 's'}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
