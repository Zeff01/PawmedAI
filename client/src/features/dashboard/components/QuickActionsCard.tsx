import { Link } from '@tanstack/react-router'
import { ChevronRightIcon } from '@heroicons/react/24/solid'
import { FlaskConical, MapPin, PawPrint, Stethoscope } from 'lucide-react'

const ACTIONS = [
  {
    to: '/cbc-analyzer',
    label: 'Analyze a CBC',
    hint: 'Upload a panel, get a brief',
    icon: FlaskConical,
  },
  {
    to: '/classify',
    label: 'Classify a disease',
    hint: 'From a clinical photo',
    icon: Stethoscope,
  },
  {
    to: '/classify-breed',
    label: 'Classify a breed',
    hint: 'Identify from an image',
    icon: PawPrint,
  },
  {
    to: '/nearby-vets',
    label: 'Find nearby vets',
    hint: 'Referral and clinic lookup',
    icon: MapPin,
  },
] as const

export function QuickActionsCard() {
  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
      <header className="px-6 pt-6 pb-2">
        <h2 className="text-lg font-semibold text-slate-900">Quick actions</h2>
      </header>

      <ul className="flex flex-col gap-1 px-3 pb-3">
        {ACTIONS.map((action) => {
          const Icon = action.icon
          return (
            <li key={action.to}>
              <Link
                to={action.to}
                className="group flex items-center gap-3.5 rounded-2xl px-3 py-3 transition-colors hover:bg-blue-50/60"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-[15px] font-medium text-slate-900">
                    {action.label}
                  </p>
                  <p className="truncate text-[13px] text-slate-500">
                    {action.hint}
                  </p>
                </div>
                <ChevronRightIcon className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600" />
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
