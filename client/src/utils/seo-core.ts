/**
 * The single source for Pawmed AI's search metadata.
 *
 * Both the build-time prerender (`scripts/prerender-routes.ts`, run under tsx
 * in Node) and the running app (`<Seo>`) import from here, so the HTML a
 * crawler fetches and the head the app writes after it boots can't disagree.
 * Keep this module free of browser and Vite APIs for that reason.
 *
 * URL form: no trailing slash (`/animals/boxer-dog`). The prerender writes
 * `animals/boxer-dog.html`, which Cloudflare Pages serves at exactly that URL
 * with a 200, so canonical, og:url, JSON-LD, sitemap and in-app links all
 * name the one URL that answers.
 */

export const SITE_URL = 'https://pawmedai.com'
export const SITE_NAME = 'Pawmed AI'

export const ORG_ID = `${SITE_URL}/#organization`
export const WEBSITE_ID = `${SITE_URL}/#website`
export const APP_ID = `${SITE_URL}/#app`

export const DEFAULT_OG_IMAGE = '/images/og-image.jpg'
export const LOGO_PATH = '/icons/paw.png'

export const MEDICAL_DISCLAIMER =
  'Pawmed AI provides AI-generated decision support for educational purposes. It is not a veterinary diagnosis. Always consult a licensed veterinarian, and seek emergency care for urgent symptoms.'

type JsonLdNode = Record<string, unknown>
export type JsonLdGraph = {
  '@context': 'https://schema.org'
  '@graph': JsonLdNode[]
}

/** `/animals/x` → `https://pawmedai.com/animals/x`; the home page keeps its slash. */
export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl
  if (pathOrUrl === '' || pathOrUrl === '/') return `${SITE_URL}/`
  const path = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`
  return `${SITE_URL}${path.replace(/\/+$/, '')}`
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
}

const graph = (...nodes: JsonLdNode[]): JsonLdGraph => ({
  '@context': 'https://schema.org',
  '@graph': nodes,
})

/* ── Site entities ─────────────────────────────────────────────── */

export function organizationNode(): JsonLdNode {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE_NAME,
    alternateName: 'PawmedAI',
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      '@id': `${SITE_URL}/#logo`,
      url: absoluteUrl(LOGO_PATH),
      width: 512,
      height: 512,
    },
    description:
      'AI-powered veterinary diagnostics platform that transforms clinical pet photos into structured diagnostic briefs for vets, students, and pet owners.',
  }
}

export function websiteNode(): JsonLdNode {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    alternateName: 'PawmedAI',
    url: `${SITE_URL}/`,
    description:
      'AI-powered veterinary diagnostics that transforms clinical pet photos into structured diagnostic briefs.',
    publisher: { '@id': ORG_ID },
    inLanguage: 'en',
  }
}

export function webApplicationNode(): JsonLdNode {
  return {
    '@type': 'WebApplication',
    '@id': APP_ID,
    name: SITE_NAME,
    alternateName: 'PawmedAI',
    url: `${SITE_URL}/`,
    applicationCategory: 'HealthApplication',
    operatingSystem: 'Web',
    browserRequirements: 'Requires JavaScript',
    description: HOME_META.description,
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    publisher: { '@id': ORG_ID },
  }
}

export function breadcrumbNode(
  items: Array<{ name: string; path: string }>,
): JsonLdNode {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

function webPageNode({
  path,
  name,
  description,
  type = 'WebPage',
}: {
  path: string
  name: string
  description: string
  type?: string
}): JsonLdNode {
  const url = absoluteUrl(path)
  return {
    '@type': type,
    '@id': `${url}#webpage`,
    url,
    name,
    description,
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORG_ID },
    inLanguage: 'en',
  }
}

/* ── Page metadata ─────────────────────────────────────────────── */

export type PageMeta = {
  path: string
  title: string
  description: string
  ogImage?: string
  ogImageAlt?: string
  /** Breadcrumb name for this page; also used as the WebPage name. */
  name: string
}

export const HOME_META: PageMeta = {
  path: '/',
  name: 'Home',
  title: 'Pawmed AI: AI Veterinary Diagnostic Briefs from Photos',
  description:
    'Upload a clinical pet photo and get a structured AI brief with differentials and next steps in minutes. Decision support for vets, students and pet owners.',
  ogImage: DEFAULT_OG_IMAGE,
  ogImageAlt: 'Pawmed AI — AI-powered veterinary diagnostics platform',
}

export const PAGE_META = {
  classify: {
    path: '/classify',
    name: 'Classify Disease',
    title: 'AI Pet Disease Classifier from Photos | Pawmed AI',
    description:
      'Upload a clinical photo of a pet and get an AI-generated brief with differential diagnoses and next steps. Decision support, not a diagnosis.',
    ogImage: '/images/feature-brief.jpg',
    ogImageAlt:
      'Pawmed AI disease classification — upload a clinical pet photo to get a diagnostic brief',
  },
  classifyBreed: {
    path: '/classify-breed',
    name: 'Classify Breed',
    title: 'Dog & Cat Breed Identifier from Photo | Pawmed AI',
    description:
      'Identify a dog, cat or other animal breed from one photo and get its scientific classification and an at-a-glance profile.',
    ogImage: '/images/feature-brief.jpg',
    ogImageAlt:
      'Pawmed AI breed classification — identify a pet breed from a photo',
  },
  nearbyVets: {
    path: '/nearby-vets',
    name: 'Find a Vet Near You',
    title: 'Find a Vet Near You: Clinics & Directions | Pawmed AI',
    description:
      'Locate the nearest veterinary clinics on a live map with directions, phone numbers and distances from your location.',
    ogImage: '/images/hero-vet.jpg',
    ogImageAlt:
      "Find a veterinary clinic near you with Pawmed AI's live vet locator map",
  },
  lifecycle: {
    path: '/lifecycle',
    name: 'Release Notes',
    title: 'Release Notes & Beta Status | Pawmed AI',
    description:
      'Current beta status, supported features, known limitations and accuracy disclaimers for Pawmed AI, plus how to send feedback.',
    ogImage: '/images/feature-notes.jpg',
    ogImageAlt: 'Pawmed AI release notes and beta status',
  },
  animals: {
    path: '/animals',
    name: 'Animal Profiles',
    title: 'Animal Profiles: Lifespan, Size & Facts | Pawmed AI',
    description:
      'Browse Pawmed AI animal profiles by group — dog breeds, cats, birds, reptiles, fish and more — with size, lifespan, diet, behavior and key facts.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'Pawmed AI animal profiles',
  },
  about: {
    path: '/about',
    name: 'About',
    title: 'About Pawmed AI: Who Builds It and How It Works',
    description:
      'Who builds Pawmed AI, how its AI photo briefs work, their limits, and who the tool is for: pet owners, veterinary students and professionals.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'About Pawmed AI',
  },
  privacy: {
    path: '/privacy',
    name: 'Privacy Policy',
    title: 'Privacy Policy | Pawmed AI',
    description:
      'What personal information Pawmed AI collects, how photos are handled, who it is shared with, how long it is kept and your rights.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'Pawmed AI Privacy Policy',
  },
  terms: {
    path: '/terms',
    name: 'Terms of Use',
    title: 'Terms of Use | Pawmed AI',
    description:
      'The terms for using Pawmed AI: not veterinary advice, eligibility, acceptable use, accuracy, liability and governing law.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'Pawmed AI Terms of Use',
  },
} satisfies Record<string, PageMeta>

export function homeJsonLd(): JsonLdGraph {
  return graph(
    organizationNode(),
    websiteNode(),
    {
      ...webPageNode({
        path: '/',
        name: HOME_META.title,
        description: HOME_META.description,
      }),
      about: { '@id': ORG_ID },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: absoluteUrl(DEFAULT_OG_IMAGE),
      },
    },
    webApplicationNode(),
  )
}

/** A tool or index page: its WebPage node plus a Home › Page breadcrumb. */
export function pageJsonLd(
  meta: PageMeta,
  type: 'WebPage' | 'CollectionPage' | 'AboutPage' = 'WebPage',
): JsonLdGraph {
  return graph(
    webPageNode({
      path: meta.path,
      name: meta.title,
      description: meta.description,
      type,
    }),
    breadcrumbNode([
      { name: 'Home', path: '/' },
      { name: meta.name, path: meta.path },
    ]),
  )
}

/* ── Animal profiles ───────────────────────────────────────────── */

export type AnimalSeoInput = {
  name: string
  description?: string
  scientific_name?: string
  image?: string
}

const TITLE_LIMIT = 60
const DESCRIPTION_LIMIT = 160

/** `{Name}: Profile, Lifespan & Facts | Pawmed AI`, shortened to stay ≤ 60 characters. */
export function animalTitle(animal: AnimalSeoInput): string {
  const candidates = [
    `${animal.name}: Profile, Lifespan & Facts | ${SITE_NAME}`,
    `${animal.name}: Lifespan & Facts | ${SITE_NAME}`,
    `${animal.name} Facts | ${SITE_NAME}`,
  ]
  return (
    candidates.find((title) => title.length <= TITLE_LIMIT) ??
    candidates[candidates.length - 1]
  )
}

/** `{Name} ({Scientific}): {tagline}. Size, lifespan, …` — ≤ 160 characters, no `..`. */
export function animalDescription(animal: AnimalSeoInput): string {
  const tagline = (animal.description ?? '').trim().replace(/[.\s]+$/, '')
  const subject = animal.scientific_name
    ? `${animal.name} (${animal.scientific_name})`
    : animal.name
  const lead = tagline ? `${subject}: ${tagline}.` : `${subject}.`
  const tails = [
    ' Size, lifespan, diet, behavior and conservation status.',
    ' Size, lifespan, diet and key facts.',
    ' Lifespan and key facts.',
    '',
  ]
  for (const tail of tails) {
    const candidate = `${lead}${tail}`
    if (candidate.length <= DESCRIPTION_LIMIT) return candidate
  }
  return `${lead.slice(0, DESCRIPTION_LIMIT - 1).trimEnd()}…`
}

export function animalPath(animal: { name: string }): string {
  return `/animals/${slugify(animal.name)}`
}

export function animalJsonLd(animal: AnimalSeoInput): JsonLdGraph {
  const path = animalPath(animal)
  const url = absoluteUrl(path)
  return graph(
    {
      '@type': 'Article',
      '@id': `${url}#article`,
      headline: animalTitle(animal).replace(` | ${SITE_NAME}`, ''),
      description: animalDescription(animal),
      url,
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      image: [animal.image ?? absoluteUrl(DEFAULT_OG_IMAGE)],
      author: { '@id': ORG_ID },
      publisher: { '@id': ORG_ID },
      inLanguage: 'en',
    },
    breadcrumbNode([
      { name: 'Home', path: '/' },
      { name: PAGE_META.animals.name, path: PAGE_META.animals.path },
      { name: animal.name, path },
    ]),
  )
}
