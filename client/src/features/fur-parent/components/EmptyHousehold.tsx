import { ArrowRight, Camera, MapPin, PawPrint, Plus } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import type { ComponentType } from 'react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { FurParentRoute } from '../types'

type Icon = ComponentType<{ className?: string }>

const SHORTCUTS: Array<{
  to: FurParentRoute
  icon: Icon
  title: string
  detail: string
  /** What it costs against the shared AI allowance shown in the header. */
  cost: string
  action: string
}> = [
  {
    to: '/classify',
    icon: Camera,
    title: 'AI Checkup',
    detail: 'Snap a photo for a first read on skin and eye issues.',
    cost: 'Uses 1 analysis',
    action: 'Start a checkup',
  },
  {
    to: '/classify-breed',
    icon: PawPrint,
    title: 'Breed ID',
    detail: 'Find out who’s in your pet’s family tree from a photo.',
    cost: 'Uses 1 analysis',
    action: 'Identify a breed',
  },
  {
    to: '/nearby-vets',
    icon: MapPin,
    title: 'Nearby Vets',
    detail: 'Clinics and emergency care around you, on a map.',
    cost: 'Free',
    action: 'Find a vet',
  },
]

export function EmptyHousehold({ onAddPet }: { onAddPet: () => void }) {
  return (
    <div className="flex flex-col gap-8">
      <Card className="rounded-3xl border border-fp-border bg-white p-0 shadow-none">
        <div className="flex flex-col items-center gap-6 p-6 text-center sm:flex-row sm:p-8 sm:text-left">
          <button
            type="button"
            onClick={onAddPet}
            aria-label="Add your first pet"
            className="group flex size-20 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-fp-brand-200 bg-fp-brand-50 text-fp-brand-600 transition-colors hover:border-solid hover:border-fp-brand-600 hover:bg-fp-brand-600 hover:text-white focus-visible:ring-2 focus-visible:ring-fp-brand-500/40 focus-visible:outline-none"
          >
            <Plus className="size-8" />
          </button>

          <div className="min-w-0 flex-1">
            <h2 className="font-fp-display text-2xl font-semibold tracking-tight text-slate-900">
              Add your first pet
            </h2>
            <p className="mt-1 max-w-xl text-[15px] leading-relaxed text-slate-500">
              Just a name, species and photo — it takes about a minute. Then
              this page keeps their vaccines, doses, weights and vet visits in
              one place.
            </p>
          </div>

          <Button
            onClick={onAddPet}
            className="h-auto shrink-0 gap-2 rounded-full bg-fp-brand-600 px-6 py-3 font-fp-display text-[15px] font-medium text-white shadow-none transition-colors hover:bg-fp-brand-700 focus-visible:ring-2 focus-visible:ring-fp-brand-500/40"
          >
            <Plus className="size-4" />
            Add my first pet
          </Button>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-fp-border px-6 py-4 text-center text-sm sm:flex-row sm:px-8 sm:text-left">
          <p className="text-slate-500">
            Not ready yet? An AI checkup works without a pet profile.
          </p>
          <Link
            to="/classify"
            className="group inline-flex items-center gap-1.5 font-semibold text-fp-brand-700 hover:text-fp-brand-800"
          >
            Try an AI checkup
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </Card>

      <section
        aria-labelledby="explore-heading"
        className="flex flex-col gap-4"
      >
        <div className="px-1">
          <h3
            id="explore-heading"
            className="font-fp-display text-xl font-semibold text-slate-900"
          >
            Explore Pawmed
          </h3>
          <p className="mt-0.5 text-sm text-slate-500">
            These work right away — no pet profile needed.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {SHORTCUTS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group flex flex-col rounded-3xl border border-fp-border bg-white p-6 transition-colors hover:border-fp-brand-200 hover:bg-fp-brand-50/40 focus-visible:ring-2 focus-visible:ring-fp-brand-500/40 focus-visible:outline-none"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-fp-brand-50 text-fp-brand-600 transition-colors group-hover:bg-fp-brand-600 group-hover:text-white">
                  <item.icon className="size-[22px]" />
                </span>
                <span
                  className={
                    item.cost === 'Free'
                      ? 'rounded-full bg-lime-100 px-2.5 py-1 text-[13px] font-semibold text-lime-800'
                      : 'rounded-full bg-fp-subtle px-2.5 py-1 text-[13px] font-semibold text-slate-600'
                  }
                >
                  {item.cost}
                </span>
              </div>

              <p className="mt-5 font-fp-display text-lg font-semibold text-slate-900">
                {item.title}
              </p>
              <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-500">
                {item.detail}
              </p>

              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-fp-brand-700">
                {item.action}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
