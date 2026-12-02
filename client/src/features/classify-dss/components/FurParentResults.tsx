import * as React from 'react'
import { Link } from '@tanstack/react-router'
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Download,
  Loader2,
  MapPin,
  Share2,
  ShieldCheck,
  Siren,
} from 'lucide-react'

import type { FurParentClassificationResult } from '../types'
import { useVetReport } from '../hooks/useVetReport'
import {
  URGENCY_LEVELS,
  getUrgencyLevel,
  isHealthyResult,
  splitSentences,
} from '../utils/urgency'
import type { UrgencyLevel } from '../utils/urgency'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { EmergencyHelplineDialog } from '@/features/fur-parent/components/EmergencyHelplineDialog'
import { cn } from '@/lib/utils'

const LEVEL_ICONS = [CheckCircle2, CalendarClock, AlertTriangle, Siren] as const

/*
 * Colour rules for this screen — three roles, nothing else:
 *   brand (blue-* = the app's green): actions, numbers, the calm urgency tone
 *   slate: every surface, border and line of text
 *   red: only urgent things — the Today/Emergency tone and the emergency list
 */

/**
 * The pet-owner result, ordered by what a worried owner needs first:
 * what to do and how soon → what it might be → what to do now and what would
 * make it an emergency → what to bring to the vet.
 */
export function FurParentResults({
  result,
  previewUrl,
  notes,
  reference,
}: {
  result: FurParentClassificationResult
  previewUrl: string | null
  notes?: string
  reference?: string | null
}) {
  const healthy = isHealthyResult(result)
  const level = getUrgencyLevel(healthy ? 'routine checkup' : result.urgency)
  const report = useVetReport({ result, previewUrl, notes, reference })
  const [helpOpen, setHelpOpen] = React.useState(false)

  const observations = splitSentences(result.what_we_noticed)
  const emergencySigns = result.emergency_signs ?? []
  const questions = result.questions_for_vet ?? []
  const steps = result.what_you_can_do_right_now
  const watch = result.signs_to_watch_for

  return (
    <article
      aria-labelledby="fp-result-condition"
      className="animate-rise-in overflow-hidden rounded-2xl border border-slate-200 bg-white"
    >
      <UrgencyHero
        level={level}
        healthy={healthy}
        report={report}
        onUrgentHelp={() => setHelpOpen(true)}
      />

      {/* ── What it might be ─────────────────────────────────────────── */}
      <Section bordered={false}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          {previewUrl && (
            <img
              src={previewUrl}
              alt="The photo you uploaded"
              className="h-44 w-full shrink-0 rounded-xl object-cover sm:h-28 sm:w-28"
            />
          )}
          <div className="min-w-0 flex-1">
            <Eyebrow>
              {healthy ? 'What we found' : 'Possible condition'}
            </Eyebrow>
            <h3
              id="fp-result-condition"
              className="mt-1 text-2xl font-bold leading-tight text-slate-900"
            >
              {healthy ? 'No visible problems' : result.possible_condition_name}
            </h3>
            <p className="mt-1 text-[13px] text-slate-500">
              An AI suggestion from your photo. Only a vet can confirm it.
            </p>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-700">
              {result.what_this_might_mean}
            </p>
          </div>
        </div>

        {observations.length > 0 && (
          <div className="mt-6">
            <SectionTitle>What we noticed</SectionTitle>
            <BulletList items={observations} />
          </div>
        )}
      </Section>

      {/* ── Do now / watch for ───────────────────────────────────────── */}
      {(steps.length > 0 || watch.length > 0) && (
        <div className="grid border-t border-slate-200 sm:grid-cols-2 sm:divide-x sm:divide-slate-200">
          {steps.length > 0 && (
            <Section bordered={false}>
              <SectionTitle>
                {healthy ? 'Keep it up' : 'What you can do right now'}
              </SectionTitle>
              <ol className="space-y-3">
                {steps.map((step, index) => (
                  <li key={step} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[12px] font-bold text-blue-700"
                    >
                      {index + 1}
                    </span>
                    <span className="pt-0.5 text-[15px] leading-relaxed text-slate-700">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
            </Section>
          )}
          {watch.length > 0 && (
            <Section
              bordered={false}
              className="border-t border-slate-200 sm:border-t-0"
            >
              <SectionTitle>Watch for these changes</SectionTitle>
              <BulletList items={watch} />
            </Section>
          )}
        </div>
      )}

      {/* ── Emergency signs: always visible, never collapsed. Red only in
          the heading, so it stands out without turning the page red. ── */}
      {emergencySigns.length > 0 && (
        <Section aria-labelledby="fp-emergency-title">
          <h4
            id="fp-emergency-title"
            className={cn(
              'mb-3 flex items-center gap-2 text-[15px] font-bold',
              healthy ? 'text-slate-900' : 'text-red-700',
            )}
          >
            <Siren
              className={cn(
                'size-4 shrink-0',
                healthy ? 'text-slate-400' : 'text-red-600',
              )}
              aria-hidden="true"
            />
            {healthy
              ? 'See a vet right away if you ever notice'
              : 'Go to an emergency vet right away if you see'}
          </h4>
          <BulletList items={emergencySigns} />
        </Section>
      )}

      {questions.length > 0 && <VetQuestions questions={questions} />}

      {/* ── Why a vet + reassurance ──────────────────────────────────── */}
      <Section className="bg-slate-50">
        <SectionTitle>
          {healthy
            ? 'Why regular check-ups help'
            : 'Why a vet should take a look'}
        </SectionTitle>
        <p className="max-w-3xl text-[15px] leading-relaxed text-slate-700">
          {result.see_a_vet_because}
          {!healthy && result.how_serious_does_it_look
            ? ` ${result.how_serious_does_it_look}`
            : ''}
        </p>
        <p className="mt-3 max-w-3xl text-[15px] font-medium leading-relaxed text-slate-900">
          {result.reassurance_note}
        </p>
        <p className="mt-5 flex items-start gap-2 border-t border-slate-200 pt-4 text-[12.5px] leading-relaxed text-slate-500">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          PawMed AI reads one photo{notes?.trim() ? ' and your notes' : ''}. It
          can miss things a vet would find by touch, smell or tests. Use this to
          decide how soon to get help, not instead of getting help.
        </p>
      </Section>

      <EmergencyHelplineDialog open={helpOpen} onOpenChange={setHelpOpen} />
    </article>
  )
}

// ─── Hero ────────────────────────────────────────────────────────────────────

function UrgencyHero({
  level,
  healthy,
  report,
  onUrgentHelp,
}: {
  level: UrgencyLevel
  healthy: boolean
  report: ReturnType<typeof useVetReport>
  onUrgentHelp: () => void
}) {
  const Icon = LEVEL_ICONS[level.rank]
  const urgent = !healthy && level.rank >= 2

  return (
    <section
      aria-live="polite"
      className="border-b border-slate-200 px-5 py-6 sm:px-8 sm:py-7"
    >
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className={cn(
            'flex size-12 shrink-0 items-center justify-center rounded-full',
            level.tone.ring,
          )}
        >
          <Icon className={cn('size-6', level.tone.icon)} />
        </span>
        <div className="min-w-0">
          <Eyebrow>{healthy ? 'Good news' : 'What to do next'}</Eyebrow>
          <h2 className="mt-0.5 text-xl font-bold leading-snug text-slate-900 sm:text-2xl">
            {healthy ? 'Your pet looks healthy' : level.headline}
          </h2>
          <p className="mt-1 max-w-2xl text-[15px] leading-relaxed text-slate-600">
            {healthy
              ? 'Nothing concerning shows in this photo. A yearly check-up keeps it that way.'
              : level.detail}
          </p>
        </div>
      </div>

      {!healthy && <UrgencyMeter level={level} />}

      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <Button
          asChild
          className={cn(
            'h-11 rounded-xl px-5 text-[14px] font-semibold text-white',
            level.tone.button,
          )}
        >
          <Link to="/nearby-vets">
            <MapPin aria-hidden="true" />
            {urgent
              ? 'Find the nearest open vet'
              : healthy
                ? 'Find a vet for a check-up'
                : 'Find a vet near me'}
          </Link>
        </Button>

        {level.rank === 3 && !healthy && (
          <Button
            type="button"
            variant="outline"
            onClick={onUrgentHelp}
            className="h-11 rounded-xl border-slate-300 bg-white px-5 text-[14px] font-semibold text-slate-800"
          >
            <Siren className="text-red-600" aria-hidden="true" />
            Urgent help
          </Button>
        )}

        <Button
          type="button"
          variant="outline"
          onClick={report.shareSupported ? report.share : report.download}
          disabled={report.busy !== null}
          className="h-11 rounded-xl border-slate-300 bg-white px-5 text-[14px] font-semibold text-slate-800"
        >
          {report.busy ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : report.shareSupported ? (
            <Share2 aria-hidden="true" />
          ) : (
            <Download aria-hidden="true" />
          )}
          {report.busy
            ? 'Preparing summary…'
            : report.shareSupported
              ? 'Share with your vet'
              : 'Download vet summary'}
        </Button>

        {/* On phones Share already offers "Save to Files"; desktop browsers
            that can share still deserve a plain download. */}
        {report.shareSupported && (
          <Button
            type="button"
            variant="ghost"
            onClick={report.download}
            disabled={report.busy !== null}
            className="h-11 rounded-xl px-4 text-[14px] font-semibold text-slate-600"
          >
            <Download aria-hidden="true" />
            Save PDF
          </Button>
        )}
      </div>
    </section>
  )
}

function UrgencyMeter({ level }: { level: UrgencyLevel }) {
  return (
    <div
      className="mt-5 sm:pl-16"
      role="img"
      aria-label={`Urgency: ${level.short}, level ${level.rank + 1} of 4`}
    >
      <div className="grid grid-cols-4 gap-1.5">
        {URGENCY_LEVELS.map((step) => (
          <span
            key={step.key}
            className={cn(
              'h-1.5 rounded-full',
              step.rank <= level.rank ? level.tone.segment : 'bg-slate-200',
            )}
          />
        ))}
      </div>
      <div
        className="mt-1.5 grid grid-cols-4 gap-1.5 text-[12px]"
        aria-hidden="true"
      >
        {URGENCY_LEVELS.map((step) => (
          <span
            key={step.key}
            className={
              step.rank === level.rank
                ? 'font-bold text-slate-900'
                : 'text-slate-500'
            }
          >
            {step.short}
          </span>
        ))}
      </div>
    </div>
  )
}

// ─── Questions checklist ────────────────────────────────────────────────────

function VetQuestions({ questions }: { questions: Array<string> }) {
  const [asked, setAsked] = React.useState<Set<number>>(() => new Set())

  const toggle = (index: number) =>
    setAsked((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })

  return (
    <Section>
      <SectionTitle>Questions to ask your vet</SectionTitle>
      <p className="-mt-2 mb-3 text-[13px] text-slate-500">
        Tick them off during the visit. They are in your PDF too.
      </p>
      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
        {questions.map((question, index) => {
          const id = `vet-question-${index}`
          const done = asked.has(index)
          return (
            <li key={question}>
              <label
                htmlFor={id}
                className="flex min-h-12 cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-slate-50"
              >
                <Checkbox
                  id={id}
                  checked={done}
                  onCheckedChange={() => toggle(index)}
                />
                <span
                  className={cn(
                    'text-[15px] leading-relaxed',
                    done ? 'text-slate-400 line-through' : 'text-slate-700',
                  )}
                >
                  {question}
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}

// ─── Primitives ─────────────────────────────────────────────────────────────

function Section({
  children,
  className,
  bordered = true,
  ...rest
}: React.ComponentProps<'section'> & { bordered?: boolean }) {
  return (
    <section
      className={cn(
        'px-5 py-6 sm:px-8',
        bordered && 'border-t border-slate-200',
        className,
      )}
      {...rest}
    >
      {children}
    </section>
  )
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[12px] font-semibold uppercase tracking-wider text-slate-500">
      {children}
    </p>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="mb-3 text-[15px] font-bold text-slate-900">{children}</h4>
  )
}

function BulletList({ items }: { items: Array<string> }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li
          key={item}
          className="flex items-start gap-2.5 text-[15px] leading-relaxed text-slate-700"
        >
          <span
            aria-hidden="true"
            className="mt-2.5 size-1.5 shrink-0 rounded-full bg-slate-400"
          />
          {item}
        </li>
      ))}
    </ul>
  )
}
