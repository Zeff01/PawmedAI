import {
  Moon,
  PawPrint,
  Pencil,
  Share2,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react'
import type { ComponentType } from 'react'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { HouseholdHighlights } from '../care-priorities'

function today() {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date())
}

function dayPart(): {
  greeting: string
  icon: ComponentType<{ className?: string }>
} {
  const hour = new Date().getHours()
  if (hour < 5) return { greeting: 'Good evening', icon: Moon }
  if (hour < 12) return { greeting: 'Good morning', icon: Sunrise }
  if (hour < 17) return { greeting: 'Good afternoon', icon: Sun }
  if (hour < 21) return { greeting: 'Good evening', icon: Sunset }
  return { greeting: 'Good evening', icon: Moon }
}

export function WelcomeBanner({
  firstName,
  petCount,
  attached = false,
  onEditProfile,
  onShareRecords,
}: {
  firstName: string
  petCount: number
  highlights: HouseholdHighlights
  /** True when the attention panel docks underneath, so the bottom corners square off. */
  attached?: boolean
  onEditProfile: () => void
  onShareRecords: () => void
}) {
  const { greeting, icon: DayIcon } = dayPart()

  return (
    <Card
      className={cn(
        'relative overflow-hidden border border-fp-brand-100 bg-fp-brand-50 p-0 shadow-none',
        attached ? 'rounded-t-3xl rounded-b-none' : 'rounded-3xl',
      )}
    >
      <div className="flex items-stretch justify-between gap-6">
        <div className="min-w-0 flex-1 p-6 sm:p-8 lg:p-10">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-fp-brand-600">
            <DayIcon className="size-4" />
            {today()}
          </p>

          <h1 className="mt-2 font-fp-display text-[1.9rem] leading-tight font-semibold tracking-tight text-balance text-fp-brand-900 sm:text-[2.6rem]">
            {greeting}, <span className="text-fp-brand-500">{firstName}</span>
          </h1>

          <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-slate-600">
            Records, reminders and AI checkups for your pets — all in one calm
            place.
          </p>

          {/* With no pets, the card below is the one place to start, so the
              banner only carries the account actions (from `md`; on a phone
              the account drawer holds those). */}
          <div
            className={cn(
              'mt-6 flex-wrap items-center gap-2.5',
              petCount > 0 ? 'flex' : 'hidden md:flex',
            )}
          >
            {petCount > 0 ? (
              <>
                <HouseholdChip petCount={petCount} />
                <span
                  aria-hidden
                  className="mx-1 hidden h-6 w-px bg-fp-brand-200 md:block"
                />
              </>
            ) : null}
            <HeroAction
              icon={Pencil}
              label="Edit profile"
              onClick={onEditProfile}
            />
            <HeroAction
              icon={Share2}
              label="Share records"
              onClick={onShareRecords}
              primary
            />
          </div>
        </div>

        {/* The mascot framed in a flat arch, sitting on the bottom edge. The
            photo is 4:3, wider than the arch, so it is allowed to overflow it
            evenly (`max-w-none`) instead of being squeezed to the arch width. */}
        <div
          aria-hidden
          className="relative mt-8 mr-10 hidden w-52 shrink-0 justify-center self-end sm:flex lg:mr-14 lg:w-60"
        >
          <div className="absolute inset-x-0 bottom-0 h-[85%] rounded-t-full bg-fp-brand-600" />
          <img
            src="/images/pawmed-character/mascot-vet-dog.png"
            alt=""
            width={900}
            height={675}
            loading="lazy"
            className="relative aspect-[4/3] h-48 w-auto max-w-none -scale-x-100 object-contain select-none lg:h-56"
          />
        </div>
      </div>
    </Card>
  )
}

function HouseholdChip({ petCount }: { petCount: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-fp-brand-700 ring-1 ring-fp-brand-100 ring-inset">
      <PawPrint className="size-4" />
      {petCount} {petCount === 1 ? 'pet' : 'pets'} in your care
    </span>
  )
}

function HeroAction({
  icon: Icon,
  label,
  onClick,
  primary = false,
}: {
  icon: ComponentType<{ className?: string }>
  label: string
  onClick: () => void
  primary?: boolean
}) {
  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className={cn(
        'hidden h-auto gap-1.5 rounded-full px-4 py-2 text-xs font-semibold shadow-none transition-colors focus-visible:ring-2 focus-visible:ring-fp-brand-500/40 md:inline-flex',
        primary
          ? 'bg-fp-brand-600 text-white hover:bg-fp-brand-700 hover:text-white'
          : 'border border-fp-brand-200 bg-white text-fp-brand-700 hover:border-fp-brand-500 hover:bg-white hover:text-fp-brand-800',
      )}
    >
      <Icon className="size-4" />
      {label}
    </Button>
  )
}
