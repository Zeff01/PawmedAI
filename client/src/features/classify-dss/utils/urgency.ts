import type { FurParentClassificationResult } from '../types'

export type UrgencyKey = FurParentClassificationResult['urgency']

export type UrgencyLevel = {
  key: UrgencyKey
  /** 0 = least urgent, 3 = emergency. Drives the meter. */
  rank: 0 | 1 | 2 | 3
  /** Short label for the meter and chips. */
  short: string
  /** The one thing the owner should do, as a headline. */
  headline: string
  /** Why / how soon, in plain words. */
  detail: string
  /** RGB for the PDF. */
  rgb: [number, number, number]
  tone: {
    ring: string
    icon: string
    segment: string
    button: string
  }
}

/*
 * Two tones only, so urgency reads at a glance without a rainbow:
 * the brand green for "book a visit", red for "go today / now".
 * (In this theme Tailwind's blue-* scale is the brand green.)
 */
const BRAND_RGB: [number, number, number] = [19, 99, 70]
const ALERT_RGB: [number, number, number] = [200, 30, 30]

const CALM: UrgencyLevel['tone'] = {
  ring: 'bg-blue-50',
  icon: 'text-blue-600',
  segment: 'bg-blue-600',
  button: 'bg-blue-600 hover:bg-blue-700',
}

const ALERT: UrgencyLevel['tone'] = {
  ring: 'bg-red-50',
  icon: 'text-red-600',
  segment: 'bg-red-600',
  button: 'bg-red-600 hover:bg-red-700',
}

export const URGENCY_LEVELS: Array<UrgencyLevel> = [
  {
    key: 'routine checkup',
    rank: 0,
    short: 'Check-up',
    headline: 'No rush. Mention it at your next check-up',
    detail:
      'Nothing here looks urgent. Keep an eye on it and bring it up at a routine visit.',
    rgb: BRAND_RGB,
    tone: CALM,
  },
  {
    key: 'schedule soon (within a few days)',
    rank: 1,
    short: 'Soon',
    headline: 'Book a vet visit in the next few days',
    detail:
      'It does not look like an emergency, but it should be checked before it gets worse.',
    rgb: BRAND_RGB,
    tone: CALM,
  },
  {
    key: 'go today',
    rank: 2,
    short: 'Today',
    headline: 'See a vet today',
    detail:
      'This looks like it needs attention within hours, not days. Call a clinic now to get seen today.',
    rgb: ALERT_RGB,
    tone: ALERT,
  },
  {
    key: 'emergency — go now',
    rank: 3,
    short: 'Emergency',
    headline: 'Go to an emergency vet now',
    detail:
      'This could be serious. Head to the nearest open clinic right away, and call ahead if you can.',
    rgb: ALERT_RGB,
    tone: ALERT,
  },
]

export function getUrgencyLevel(urgency: string): UrgencyLevel {
  return (
    URGENCY_LEVELS.find((level) => level.key === urgency) ?? URGENCY_LEVELS[0]
  )
}

export function isHealthyResult(result: FurParentClassificationResult) {
  return (
    result.possible_condition_name.trim().toLowerCase() === 'healthy animal'
  )
}

/** The AI writes observations as one paragraph; the UI shows them as a list. */
export function splitSentences(text: string, max = 4): Array<string> {
  const parts = text
    .split(/(?<=[.!?])\s+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 3)
  return (parts.length > 0 ? parts : [text]).slice(0, max)
}
