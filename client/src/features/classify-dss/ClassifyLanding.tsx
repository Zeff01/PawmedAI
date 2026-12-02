import { Link, useRouter } from '@tanstack/react-router'
import {
  ArrowRightIcon,
  CameraIcon,
  ClipboardDocumentListIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline'
import type { ComponentType } from 'react'

import { AuthModal } from '@/components/AuthModal'
import { Button } from '@/components/ui/button'
import { CLASSIFY_LANDING } from './classify-landing-copy'

/**
 * `/classify` for visitors who aren't signed in.
 *
 * The page used to redirect them to the home page, so search engines saw a
 * copy of the home page under this URL and the tool could never rank. Now
 * the page explains the tool to everyone and only the upload asks for an
 * account. The prerendered HTML (scripts/prerender-routes.ts →
 * classifyBody) carries the same copy; keep the two in step.
 */

type Icon = ComponentType<{ className?: string }>

const STEP_ICONS: Icon[] = [
  CameraIcon,
  ClipboardDocumentListIcon,
  DocumentTextIcon,
]

const COPY = CLASSIFY_LANDING

export function ClassifyLanding() {
  const router = useRouter()

  // Signing in re-runs the route's beforeLoad, which then sees the session
  // and swaps this landing for the classifier on the same URL.
  const startTrigger = (label: string) => (
    <AuthModal
      notice="Sign in to upload a photo and get your brief."
      onAuthenticated={() => void router.invalidate()}
      trigger={
        <Button
          size="lg"
          className="gap-2 rounded-xl bg-blue-600 shadow-none hover:bg-blue-700"
        >
          {label}
          <ArrowRightIcon className="h-4 w-4" />
        </Button>
      }
    />
  )

  return (
    <div className="bg-white text-slate-900">
      {/* ── Hero ── */}
      <section className="border-b border-slate-100 bg-gradient-to-b from-blue-50/60 to-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-14 md:py-20 lg:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col gap-5">
            <nav aria-label="Breadcrumb" className="text-[13px] text-slate-500">
              <Link to="/" className="hover:text-blue-600">
                Home
              </Link>
              <span className="mx-2 text-slate-300">/</span>
              <span className="text-slate-700">Classify Disease</span>
            </nav>

            <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-5xl">
              {COPY.heading}
              <span className="mt-2 block text-2xl font-semibold text-blue-600 md:text-3xl">
                {COPY.subheading}
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-600 md:text-lg">
              {COPY.intro}
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {startTrigger('Sign in to start')}
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-xl border-slate-200 text-slate-700 shadow-none hover:bg-slate-50"
              >
                <Link to="/nearby-vets">Find a vet near you</Link>
              </Button>
            </div>

            <p className="flex items-start gap-2 text-sm text-slate-500">
              <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              {COPY.accountNote}
            </p>
          </div>

          <ExampleBrief />
        </div>
      </section>

      {/* ── How it works ── */}
      <section
        aria-labelledby="how-title"
        className="mx-auto max-w-6xl px-6 py-14 md:py-20"
      >
        <h2
          id="how-title"
          className="text-2xl font-bold tracking-tight md:text-3xl"
        >
          How it works
        </h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {COPY.steps.map((step, index) => {
            const StepIcon = STEP_ICONS[index] ?? CameraIcon
            return (
              <li
                key={step.title}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200 p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <StepIcon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-semibold text-slate-400">
                    Step {index + 1}
                  </span>
                </div>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  {step.detail}
                </p>
              </li>
            )
          })}
        </ol>
      </section>

      {/* ── Photo tips + limits ── */}
      <section className="border-y border-slate-100 bg-slate-50/60">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-2 md:py-20">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              How to take a good photo
            </h2>
            <ul className="mt-5 flex flex-col gap-3">
              {COPY.photoTips.map((tip) => (
                <li key={tip} className="flex gap-3 text-[15px] text-slate-600">
                  <CameraIcon className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              What it is — and isn't
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-slate-600">
              {COPY.limits}{' '}
              <Link
                to="/lifecycle"
                className="font-semibold text-blue-600 hover:underline"
              >
                See current limitations
              </Link>
              .
            </p>
            <p className="mt-5 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
              <ExclamationTriangleIcon className="h-5 w-5 shrink-0 text-amber-600" />
              <span>
                <strong className="font-semibold">Urgent?</strong> {COPY.urgent}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* ── Questions ── */}
      <section
        aria-labelledby="faq-title"
        className="mx-auto max-w-3xl px-6 py-14 md:py-20"
      >
        <h2
          id="faq-title"
          className="text-2xl font-bold tracking-tight md:text-3xl"
        >
          Common questions
        </h2>
        <dl className="mt-8 flex flex-col divide-y divide-slate-200 border-y border-slate-200">
          {COPY.questions.map((item) => (
            <div key={item.q} className="py-5">
              <dt className="text-[17px] font-semibold">{item.q}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed text-slate-600">
                {item.a}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 flex flex-col items-start gap-4 rounded-2xl bg-blue-600 p-6 text-white sm:flex-row sm:items-center sm:justify-between md:p-8">
          <div>
            <p className="text-xl font-bold">Ready to try it?</p>
            <p className="mt-1 text-sm text-blue-100">
              Sign in, upload a photo and get your brief.
            </p>
          </div>
          <AuthModal
            notice="Sign in to upload a photo and get your brief."
            onAuthenticated={() => void router.invalidate()}
            trigger={
              <Button
                size="lg"
                className="gap-2 rounded-xl bg-white text-blue-700 shadow-none hover:bg-blue-50"
              >
                Sign in to start
                <ArrowRightIcon className="h-4 w-4" />
              </Button>
            }
          />
        </div>
      </section>
    </div>
  )
}

/** An illustrative brief, so visitors see the output before signing in. */
function ExampleBrief() {
  return (
    <figure className="rounded-3xl border border-slate-200 bg-white p-6">
      <figcaption className="flex items-center justify-between">
        <span className="text-sm font-semibold">Diagnostic brief</span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
          Example
        </span>
      </figcaption>

      <p className="mt-1 text-xs text-slate-500">
        Dog · 4 years · round patch on the foreleg, 2 weeks
      </p>

      <dl className="mt-5 flex flex-col gap-4 text-sm">
        <div>
          <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Observed
          </dt>
          <dd className="mt-1 leading-relaxed text-slate-700">
            A circular area of hair loss with scaling at the edges and mild
            redness.
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Possible conditions
          </dt>
          <dd className="mt-2 flex flex-wrap gap-2">
            {[
              'Ringworm (dermatophytosis)',
              'Localised demodicosis',
              'Bacterial skin infection',
            ].map((name) => (
              <span
                key={name}
                className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
              >
                {name}
              </span>
            ))}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Suggested next steps
          </dt>
          <dd className="mt-1 leading-relaxed text-slate-700">
            Book a vet visit; ask about a skin scraping and a fungal test. Keep
            the area clean and limit close contact until it's checked.
          </dd>
        </div>
      </dl>
    </figure>
  )
}
