import { Link } from '@tanstack/react-router'
import {
  ArrowRightIcon,
  BookOpenIcon,
  CameraIcon,
  ClipboardDocumentListIcon,
  DocumentTextIcon,
  MapPinIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline'
import { PawPrint } from 'lucide-react'
import type { ComponentType } from 'react'

import { Button } from '@/components/ui/button'
import { FadeIn } from '@/components/motion/FadeIn'
import { cn } from '@/lib/utils'

type Icon = ComponentType<{ className?: string }>

const PawIcon: Icon = ({ className }) => (
  <PawPrint className={className} strokeWidth={1.5} />
)

const TOOLS: Array<{
  to: '/classify' | '/classify-breed' | '/nearby-vets' | '/animals'
  icon: Icon
  title: string
  detail: string
  action: string
}> = [
  {
    to: '/classify',
    icon: CameraIcon,
    title: 'Classify Disease',
    detail:
      'Upload a photo of a skin, eye or other visible problem and get a structured brief.',
    action: 'Start a checkup',
  },
  {
    to: '/classify-breed',
    icon: PawIcon,
    title: 'Classify Breed',
    detail:
      'Find out which breed a pet most likely is, with an at-a-glance profile.',
    action: 'Identify a breed',
  },
  {
    to: '/nearby-vets',
    icon: MapPinIcon,
    title: 'Nearby Vets',
    detail: 'See veterinary clinics around you on a map, with directions.',
    action: 'Find a vet',
  },
  {
    to: '/animals',
    icon: BookOpenIcon,
    title: 'Animal Profiles',
    detail: 'Size, lifespan, diet and behavior for dog breeds, pets and more.',
    action: 'Browse profiles',
  },
]

const STEPS: Array<{ icon: Icon; title: string; detail: string }> = [
  {
    icon: CameraIcon,
    title: 'Capture',
    detail:
      'Take a clear photo of the problem and add context: species, age and how long it has been going on.',
  },
  {
    icon: ClipboardDocumentListIcon,
    title: 'Review',
    detail:
      'Read what the AI observed, the possible conditions it suggests and the next steps.',
  },
  {
    icon: DocumentTextIcon,
    title: 'Share',
    detail:
      'Download or share the brief so the conversation with your vet or team starts organised.',
  },
]

const AUDIENCES: Array<{
  label: string
  title: string
  detail: string
  points: string[]
  tone: 'blue' | 'dark' | 'green'
}> = [
  {
    label: 'Veterinary students',
    title: 'Practise how you think.',
    detail:
      'Work through cases and compare your differentials with a structured breakdown.',
    points: [
      'Simulated cases with step-by-step feedback',
      'Differentials laid out for self-study',
      'Animal profiles for quick reference',
    ],
    tone: 'blue',
  },
  {
    label: 'Veterinary professionals',
    title: 'Start every case organised.',
    detail:
      'Get a structured first summary from a photo or a blood count, then apply your judgement.',
    points: [
      'Photo briefs and CBC analysis in one place',
      'A medical log for patients and results',
      'Consistent notes you can share',
    ],
    tone: 'dark',
  },
  {
    label: 'Fur parents',
    title: 'Know what to ask, sooner.',
    detail:
      'A clear, friendly summary helps you decide how soon to see a vet and what to mention.',
    points: [
      'Plain-language explanations and urgency',
      'Pet records, vaccines and reminders',
      'A report to bring to the vet visit',
    ],
    tone: 'green',
  },
]

const AUDIENCE_TONES = {
  blue: {
    card: 'border-blue-100 bg-blue-50/60',
    label: 'text-blue-700',
    title: 'text-slate-900',
    text: 'text-slate-600',
    dot: 'bg-blue-500',
  },
  dark: {
    card: 'border-slate-800 bg-slate-900',
    label: 'text-blue-300',
    title: 'text-white',
    text: 'text-slate-300',
    dot: 'bg-blue-400',
  },
  green: {
    card: 'border-emerald-100 bg-emerald-50/60',
    label: 'text-emerald-700',
    title: 'text-slate-900',
    text: 'text-slate-600',
    dot: 'bg-emerald-500',
  },
} as const

function SectionHeading({
  eyebrow,
  title,
  detail,
  center = false,
}: {
  eyebrow: string
  title: string
  detail?: string
  center?: boolean
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3',
        center && 'items-center text-center',
      )}
    >
      <p className="font-display text-sm font-semibold text-blue-600">
        {eyebrow}
      </p>
      <h2 className="text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
        {title}
      </h2>
      {detail && (
        <p className="max-w-2xl text-base leading-relaxed text-slate-600">
          {detail}
        </p>
      )}
    </div>
  )
}

/**
 * The landing page for visitors. Calm and flat: one hero, the four tools,
 * how it works, who it's for and a closing call to action. Claims stay to
 * what the product does; the prerendered copy (scripts/prerender-routes.ts →
 * homeBody) carries the same H1 and intro.
 */
function HomeView() {
  return (
    <div className="bg-white text-slate-900">
      {/* ── Hero ── */}
      <section className="px-4 pt-10 pb-20 sm:px-6 md:pt-16 lg:px-8">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <FadeIn trigger="mount" className="flex flex-col items-start gap-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 font-display text-sm font-medium text-blue-700">
              <PawIcon className="h-4 w-4" />
              Free AI help for pet health
            </span>

            <h1 className="text-4xl leading-[1.1] font-semibold tracking-tight text-slate-900 md:text-[3.4rem]">
              <span className="text-blue-600">Diagnose faster</span> with
              AI-crafted clinical briefs for pets.
            </h1>

            <p className="max-w-xl text-lg leading-relaxed text-slate-600">
              Pawmed AI transforms clinical photos into structured diagnostic
              guidance so you can focus on care, not paperwork.
            </p>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Button
                asChild
                size="lg"
                className="h-auto gap-2 rounded-full bg-blue-600 px-6 py-3 font-display text-base font-medium hover:bg-blue-700"
              >
                <Link to="/classify">
                  Try an AI checkup
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="ghost"
                className="h-auto rounded-full px-6 py-3 font-display text-base font-medium text-blue-700 hover:bg-blue-50 hover:text-blue-800"
              >
                <Link to="/nearby-vets">Find a vet near you</Link>
              </Button>
            </div>

            <p className="flex items-center gap-2 text-sm text-slate-500">
              <ShieldCheckIcon className="h-4 w-4 text-blue-600" />
              Decision support, not a diagnosis. Always confirm with a vet.
            </p>
          </FadeIn>

          <FadeIn trigger="mount" delay={0.1} className="relative">
            {/* The LCP element: WebP at two widths, fetched first (the
                prerendered <head> also preloads it), with intrinsic size so
                the layout doesn't shift while it loads. */}
            <img
              src="/images/hero_image.jpg"
              srcSet="/images/hero_image-720.webp 720w, /images/hero_image.webp 1200w"
              sizes="(min-width: 1024px) 45vw, 100vw"
              width={1200}
              height={900}
              fetchPriority="high"
              decoding="async"
              alt="A dog, a kitten, a rabbit, a guinea pig, a hedgehog and a parrot together on a pet bed"
              className="aspect-[4/3] w-full rounded-3xl object-cover"
            />
          </FadeIn>
        </div>
      </section>

      {/* ── Tools ── */}
      <section
        id="tools"
        aria-labelledby="tools-title"
        className="px-4 pb-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
          <div id="tools-title">
            <SectionHeading
              eyebrow="What you can do"
              title="Four tools, one calm place."
              detail="Each works on its own. Analyses need a free account; profiles and the vet finder don't."
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TOOLS.map((tool) => (
              <Link
                key={tool.to}
                to={tool.to}
                className="group flex flex-col rounded-3xl border border-slate-200 bg-white p-6 transition-colors hover:border-blue-200 hover:bg-blue-50/40 focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:outline-none"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                  <tool.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-slate-900">
                  {tool.title}
                </h3>
                <p className="mt-1 flex-1 text-[15px] leading-relaxed text-slate-600">
                  {tool.detail}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 font-display text-sm font-medium text-blue-700">
                  {tool.action}
                  <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="bg-slate-50 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
          <SectionHeading
            eyebrow="How it works"
            title="Three steps, a few minutes."
            center
          />
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="flex h-full flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <step.icon className="h-6 w-6" />
                  </span>
                  <span className="font-display text-sm font-medium text-slate-400">
                    Step {index + 1}
                  </span>
                </div>
                <h3 className="text-xl font-semibold text-slate-900">
                  {step.title}
                </h3>
                <p className="text-[15px] leading-relaxed text-slate-600">
                  {step.detail}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Who it's for ── */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
          <SectionHeading
            eyebrow="Who it's for"
            title="Built for everyone who cares for animals."
            center
          />
          <div className="grid gap-4 lg:grid-cols-3">
            {AUDIENCES.map((audience, index) => {
              const tone = AUDIENCE_TONES[audience.tone]
              return (
                <FadeIn key={audience.label} delay={index * 0.05}>
                  <article
                    className={cn(
                      'flex h-full flex-col rounded-3xl border p-7',
                      tone.card,
                    )}
                  >
                    <p
                      className={cn(
                        'font-display text-sm font-semibold',
                        tone.label,
                      )}
                    >
                      {audience.label}
                    </p>
                    <h3
                      className={cn('mt-2 text-2xl font-semibold', tone.title)}
                    >
                      {audience.title}
                    </h3>
                    <p
                      className={cn(
                        'mt-3 text-[15px] leading-relaxed',
                        tone.text,
                      )}
                    >
                      {audience.detail}
                    </p>
                    <ul className="mt-5 flex flex-col gap-2.5">
                      {audience.points.map((point) => (
                        <li
                          key={point}
                          className={cn(
                            'flex items-start gap-2.5 text-[15px]',
                            tone.text,
                          )}
                        >
                          <span
                            className={cn(
                              'mt-2 h-1.5 w-1.5 shrink-0 rounded-full',
                              tone.dot,
                            )}
                          />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </article>
                </FadeIn>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Call to action ── */}
      <section className="px-4 pb-8 sm:px-6 lg:px-8">
        <FadeIn className="mx-auto flex max-w-6xl flex-col items-start gap-6 rounded-3xl bg-blue-600 p-8 text-white md:flex-row md:items-center md:justify-between md:p-12">
          <div>
            <h2 className="text-3xl font-semibold md:text-4xl">
              Ready to try it?
            </h2>
            <p className="mt-2 max-w-xl text-base text-blue-100">
              Upload a photo and get your first brief in a few minutes. It's
              free.
            </p>
          </div>
          <Button
            asChild
            size="lg"
            className="h-auto shrink-0 gap-2 rounded-full bg-white px-6 py-3 font-display text-base font-medium text-blue-700 hover:bg-blue-50"
          >
            <Link to="/classify">
              Try an AI checkup
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </Button>
        </FadeIn>
      </section>
    </div>
  )
}

export default HomeView
