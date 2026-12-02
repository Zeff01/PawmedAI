import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  DEFAULT_OG_IMAGE,
  HOME_META,
  MEDICAL_DISCLAIMER,
  PAGE_META,
  SITE_NAME,
  absoluteUrl,
  animalDescription,
  animalJsonLd,
  animalPath,
  animalTitle,
  homeJsonLd,
  pageJsonLd,
} from '../src/utils/seo-core'
import type { JsonLdGraph, PageMeta } from '../src/utils/seo-core'
import { groupAnimals, isDogBreed } from '../src/features/animals/animal-groups'
import { CLASSIFY_LANDING } from '../src/features/classify-dss/classify-landing-copy'
import {
  ABOUT,
  LAST_UPDATED,
  PRIVACY,
  TERMS,
  formatDate,
  splitLinks,
} from '../src/features/legal/legal-content'
import type { LegalDoc } from '../src/features/legal/legal-content'
import type { AnimalGroup } from '../src/features/animals/animal-groups'

/**
 * Per-route HTML prerender.
 *
 * Vite ships one dist/index.html. This script writes a copy per public route
 * with that route's own <head> (title, description, canonical, Open Graph,
 * JSON-LD) and a static, readable copy of the page's content inside #app:
 * its H1, copy and real <a href> links. Crawlers that don't run JavaScript
 * (most AI crawlers, link-preview bots) see the content and can follow the
 * links; browsers paint it immediately, then React replaces it on mount.
 *
 * URL form: each route is written as `<route>.html` (e.g.
 * dist/animals/boxer-dog.html). Cloudflare Pages serves that file at
 * `/animals/boxer-dog` with a 200, which is the URL the canonical, the
 * sitemap and every in-app link use. (A `<route>/index.html` is only served
 * at `<route>/`, so the no-slash canonical answered with a 308 redirect.)
 */

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const ROOT = path.resolve(__dirname, '..')
const DIST = path.join(ROOT, 'dist')
const ANIMALS_JSON = path.join(ROOT, 'public', 'animals.json')

type Animal = {
  name: string
  description?: string
  image?: string
  scientific_name?: string
  category?: string
  status?: string
  quick_stats?: Record<string, string>
  facts?: string[]
  features?: string[]
  lifecycle?: { lifespans?: Array<{ label: string; value: string }> }
}

type Route = {
  meta: PageMeta
  jsonLd: JsonLdGraph | null
  body: string
  ogType?: 'website' | 'article'
  noIndex?: boolean
  /** Extra tags for <head>, e.g. the home page's LCP image preload. */
  headExtras?: string[]
}

/* ── HTML helpers ──────────────────────────────────────────────── */

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const link = (href: string, text: string) =>
  `<a href="${href}">${escapeHtml(text)}</a>`

const list = (items: string[]) =>
  items.length
    ? `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`
    : ''

const trimTagline = (value?: string) =>
  (value ?? '').trim().replace(/[.\s]+$/, '')

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/classify', label: 'Classify Disease' },
  { href: '/classify-breed', label: 'Classify Breed' },
  { href: '/nearby-vets', label: 'Nearby Vets' },
  { href: '/animals', label: 'Animal Profiles' },
]

/**
 * Minimal styling for the static copy: it's on screen until the JavaScript
 * bundle mounts, so it should read cleanly rather than as raw HTML.
 */
const STATIC_STYLE = `<style id="prerender-style">
.pf{font-family:ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#0f172a;line-height:1.6}
.pf a{color:#2563eb;text-decoration:none}.pf a:hover{text-decoration:underline}
.pf-h,.pf-m,.pf-f{max-width:72rem;margin:0 auto;padding:0 1.5rem}
.pf-h{display:flex;flex-wrap:wrap;align-items:center;gap:1.5rem;padding-top:1rem;padding-bottom:1rem;border-bottom:1px solid #e2e8f0}
.pf-h nav{display:flex;flex-wrap:wrap;gap:1rem;font-size:.875rem}
.pf-m{padding-top:2.5rem;padding-bottom:3rem}
.pf h1{font-size:2.25rem;line-height:1.15;margin:.5rem 0 1rem}
.pf h2{font-size:1.25rem;margin:2rem 0 .75rem}
.pf p,.pf li,.pf dd{color:#475569}
.pf ul{padding-left:1.25rem}
.pf dl{display:grid;grid-template-columns:max-content 1fr;gap:.25rem 1.5rem}
.pf dt{font-weight:600}.pf dd{margin:0}
.pf-crumbs{font-size:.875rem;color:#64748b}
.pf-cols{columns:16rem;column-gap:2rem}
.pf-note{margin-top:2.5rem;padding:1rem 1.25rem;border:1px solid #e2e8f0;border-radius:.5rem;font-size:.875rem}
.pf-f{padding-top:2rem;padding-bottom:2rem;border-top:1px solid #e2e8f0;font-size:.875rem}
.pf-f nav{display:flex;flex-wrap:wrap;gap:1rem;margin-bottom:1rem}
</style>`

function layout(content: string): string {
  const nav = NAV.map((item) => link(item.href, item.label)).join('')
  return `<div class="pf">
<header class="pf-h"><a href="/" aria-label="${SITE_NAME} home"><img src="/images/pawmed-logo-blue.png" alt="${SITE_NAME}" width="125" height="24" /></a><nav aria-label="Primary">${nav}</nav></header>
<main class="pf-m">${content}</main>
<footer class="pf-f"><nav aria-label="Footer">${[
    ...NAV.slice(1),
    { href: '/lifecycle', label: 'Release Notes' },
    { href: '/about', label: 'About' },
    { href: '/privacy', label: 'Privacy' },
    { href: '/terms', label: 'Terms' },
  ]
    .map((item) => link(item.href, item.label))
    .join(
      '',
    )}</nav><p>${escapeHtml(MEDICAL_DISCLAIMER)}</p><p>© ${new Date().getFullYear()} ${SITE_NAME}</p></footer>
</div>`
}

const disclaimer = () =>
  `<p class="pf-note">${escapeHtml(MEDICAL_DISCLAIMER)}</p>`

const crumbs = (items: Array<{ href?: string; label: string }>) =>
  `<nav class="pf-crumbs" aria-label="Breadcrumb">${items
    .map((item) =>
      item.href ? link(item.href, item.label) : escapeHtml(item.label),
    )
    .join(' › ')}</nav>`

/* ── Page bodies ───────────────────────────────────────────────── */

const TOOLS = [
  {
    href: '/classify',
    label: 'Classify Disease',
    detail:
      'Upload a clinical photo of a pet and get a structured brief with differential diagnoses, observations and next steps.',
  },
  {
    href: '/classify-breed',
    label: 'Classify Breed',
    detail:
      'Identify a dog, cat or other animal breed from one photo, with its scientific classification and an at-a-glance profile.',
  },
  {
    href: '/nearby-vets',
    label: 'Nearby Vets',
    detail:
      'Find veterinary clinics near you on a live map, with directions and phone numbers.',
  },
]

function homeBody(animals: Animal[]): string {
  const dogs = animals.filter(isDogBreed).slice(0, 8)
  return layout(`<h1>Diagnose faster with AI-crafted clinical briefs for pets.</h1>
<p>Pawmed AI transforms clinical photos into structured diagnostic guidance so you can focus on care, not paperwork. It is built for veterinary professionals, veterinary students and pet owners.</p>
<h2>Tools</h2>
${list(TOOLS.map((tool) => `${link(tool.href, tool.label)}: ${escapeHtml(tool.detail)}`))}
<h2>Animal profiles</h2>
<p>Size, lifespan, diet, behavior and key facts for ${animals.length} dog breeds, pets and other animals. ${link('/animals', 'Browse all animal profiles')}.</p>
${list(dogs.map((dog) => link(animalPath(dog), dog.name)))}
${disclaimer()}`)
}

function classifyBody(): string {
  const copy = CLASSIFY_LANDING
  return layout(`${crumbs([{ href: '/', label: 'Home' }, { label: 'Classify Disease' }])}
<h1>${escapeHtml(copy.heading)}: ${escapeHtml(copy.subheading)}</h1>
<p>${escapeHtml(copy.intro)}</p>
<p>${link('/', 'Sign in to start')} · ${link('/nearby-vets', 'Find a vet near you')}</p>
<p>${escapeHtml(copy.accountNote)}</p>
<h2>How it works</h2>
<ol>${copy.steps.map((step) => `<li><strong>${escapeHtml(step.title)}.</strong> ${escapeHtml(step.detail)}</li>`).join('')}</ol>
<h2>How to take a good photo</h2>
${list(copy.photoTips.map(escapeHtml))}
<h2>What it is — and isn't</h2>
<p>${escapeHtml(copy.limits)} ${link('/lifecycle', 'See current limitations')}.</p>
<p><strong>Urgent?</strong> ${escapeHtml(copy.urgent)}</p>
<h2>Common questions</h2>
<dl>${copy.questions.map((item) => `<dt>${escapeHtml(item.q)}</dt><dd>${escapeHtml(item.a)}</dd>`).join('')}</dl>
${disclaimer()}`)
}

function classifyBreedBody(animals: Animal[]): string {
  const dogs = animals.filter(isDogBreed).slice(0, 12)
  return layout(`${crumbs([{ href: '/', label: 'Home' }, { label: 'Classify Breed' }])}
<h1>What breed is your pet?</h1>
<p>Upload a clear photo, or describe your pet in your own words, and Pawmed AI suggests the most likely breed with its scientific classification and an at-a-glance profile.</p>
<h2>Dog breed profiles</h2>
${list(dogs.map((dog) => link(animalPath(dog), dog.name)))}
<p>${link('/animals', 'Browse all animal profiles')}</p>
${disclaimer()}`)
}

function nearbyVetsBody(): string {
  return layout(`${crumbs([{ href: '/', label: 'Home' }, { label: 'Find a Vet Near You' }])}
<h1>Find a Vet Near You</h1>
<p>Discover veterinary clinics in your area. Allow location access, or search any city or address, and Pawmed AI plots the nearest clinics on a live map with distances, directions and phone numbers.</p>
<h2>Before you go</h2>
${list([
  'Call ahead: opening hours and walk-in policies vary by clinic.',
  'If your pet has trouble breathing, a severe injury or may have swallowed something toxic, go to the nearest emergency clinic right away.',
  'Bring any recent records, medication names and photos of the problem.',
])}
${disclaimer()}`)
}

function lifecycleBody(): string {
  return layout(`${crumbs([{ href: '/', label: 'Home' }, { label: 'Release Notes' }])}
<h1>What's new with Pawmed AI?</h1>
<p>Pawmed AI is in beta. This page lists its current status, supported features and known limitations.</p>
<h2>Current status</h2>
${list([
  'Known limitations: some results may be slower during peak traffic.',
  'Feature coverage: not all conditions, breeds or species are supported yet.',
  'Data and availability: demo data may be reset during updates.',
  'Accuracy: use the results as decision support, not as a sole diagnosis.',
])}
${disclaimer()}`)
}

function animalsHubBody(groups: AnimalGroup[], total: number): string {
  const sections = groups
    .map(
      (group) =>
        `<h2 id="${group.id}">${escapeHtml(group.label)}</h2><ul class="pf-cols">${group.animals
          .map((animal) => `<li>${link(animalPath(animal), animal.name)}</li>`)
          .join('')}</ul>`,
    )
    .join('\n')
  return layout(`${crumbs([{ href: '/', label: 'Home' }, { label: 'Animal profiles' }])}
<h1>Animal profiles</h1>
<p>Size, lifespan, diet, behavior and key facts for ${total} dog breeds, pets and other animals. Not sure what breed your pet is? ${link('/classify-breed', 'Identify it from a photo')}.</p>
${sections}`)
}

function animalBody(animal: Animal, group: AnimalGroup | undefined): string {
  const stats = Object.entries(animal.quick_stats ?? {}).filter(([, value]) =>
    value.trim(),
  )
  const lifespans = (animal.lifecycle?.lifespans ?? []).filter((item) =>
    item.value.trim(),
  )
  const related = (group?.animals ?? [])
    .filter((other) => other.name !== animal.name)
    .slice(0, 12)
  const tagline = trimTagline(animal.description)

  return layout(`${crumbs([
    { href: '/', label: 'Home' },
    { href: '/animals', label: 'Animal profiles' },
    { label: animal.name },
  ])}
<h1>${escapeHtml(animal.name)}</h1>
${animal.scientific_name ? `<p><em>${escapeHtml(animal.scientific_name)}</em>${animal.category ? ` · ${escapeHtml(animal.category)}` : ''}</p>` : ''}
${tagline ? `<p>${escapeHtml(tagline)}.</p>` : ''}
${stats.length ? `<h2>At a glance</h2><dl>${stats.map(([key, value]) => `<dt>${escapeHtml(key)}</dt><dd>${escapeHtml(value)}</dd>`).join('')}</dl>` : ''}
${lifespans.length ? `<h2>Lifespan</h2>${list(lifespans.map((item) => `${escapeHtml(item.label)}: ${escapeHtml(item.value)}`))}` : ''}
${animal.features?.length ? `<h2>Features</h2>${list(animal.features.map(escapeHtml))}` : ''}
${animal.facts?.length ? `<h2>Key facts</h2>${list(animal.facts.map(escapeHtml))}` : ''}
${related.length && group ? `<h2>More ${escapeHtml(group.label.toLowerCase())}</h2>${list(related.map((other) => link(animalPath(other), other.name)))}` : ''}
<p>${link('/animals', 'All animal profiles')} · ${link('/classify-breed', 'Identify a breed from a photo')}</p>
${disclaimer()}`)
}

/** `[label](href)` → <a>; everything else escaped. */
const richText = (text: string) =>
  splitLinks(text)
    .map((part) =>
      part.href ? link(part.href, part.text) : escapeHtml(part.text),
    )
    .join('')

function legalBody(doc: LegalDoc, name: string): string {
  const sections = doc.sections
    .map((section) => {
      const blocks = section.blocks
        .map((block) =>
          block.type === 'p'
            ? `<p>${richText(block.text)}</p>`
            : list(block.items.map(richText)),
        )
        .join('')
      return `<h2 id="${section.id}">${escapeHtml(section.heading)}</h2>${blocks}`
    })
    .join('\n')
  return layout(`${crumbs([{ href: '/', label: 'Home' }, { label: name }])}
<h1>${escapeHtml(doc.heading)}</h1>
${doc.dated ? `<p>Last updated <time datetime="${LAST_UPDATED}">${formatDate(LAST_UPDATED)}</time></p>` : ''}
<p>${escapeHtml(doc.intro)}</p>
${sections}`)
}

function notFoundBody(): string {
  return layout(`<h1>Page not found</h1>
<p>The page you're looking for doesn't exist or has been moved.</p>
<p>${link('/', 'Back to home')} · ${link('/animals', 'Animal profiles')}</p>`)
}

/* ── Route table ───────────────────────────────────────────────── */

const HERO_PRELOAD =
  '<link rel="preload" as="image" href="/images/hero_image.webp" imagesrcset="/images/hero_image-720.webp 720w, /images/hero_image.webp 1200w" imagesizes="(min-width: 768px) 50vw, 100vw" fetchpriority="high" />'

async function buildRoutes(): Promise<{ routes: Route[]; notFound: Route }> {
  const animals: Animal[] = JSON.parse(await readFile(ANIMALS_JSON, 'utf8'))
  const groups = groupAnimals(animals)
  const groupOf = (animal: Animal) =>
    groups.find((group) =>
      group.animals.some((other) => other.name === animal.name),
    )

  const routes: Route[] = [
    {
      meta: HOME_META,
      jsonLd: homeJsonLd(),
      body: homeBody(animals),
      headExtras: [HERO_PRELOAD],
    },
    {
      meta: PAGE_META.classify,
      jsonLd: pageJsonLd(PAGE_META.classify),
      body: classifyBody(),
    },
    {
      meta: PAGE_META.classifyBreed,
      jsonLd: pageJsonLd(PAGE_META.classifyBreed),
      body: classifyBreedBody(animals),
    },
    {
      meta: PAGE_META.nearbyVets,
      jsonLd: pageJsonLd(PAGE_META.nearbyVets),
      body: nearbyVetsBody(),
    },
    {
      meta: PAGE_META.lifecycle,
      jsonLd: pageJsonLd(PAGE_META.lifecycle),
      body: lifecycleBody(),
    },
    {
      meta: PAGE_META.animals,
      jsonLd: pageJsonLd(PAGE_META.animals, 'CollectionPage'),
      body: animalsHubBody(groups, animals.length),
    },
    {
      meta: PAGE_META.about,
      jsonLd: pageJsonLd(PAGE_META.about, 'AboutPage'),
      body: legalBody(ABOUT, PAGE_META.about.name),
    },
    {
      meta: PAGE_META.privacy,
      jsonLd: pageJsonLd(PAGE_META.privacy),
      body: legalBody(PRIVACY, PAGE_META.privacy.name),
    },
    {
      meta: PAGE_META.terms,
      jsonLd: pageJsonLd(PAGE_META.terms),
      body: legalBody(TERMS, PAGE_META.terms.name),
    },
    ...animals.map(
      (animal): Route => ({
        meta: {
          path: animalPath(animal),
          name: animal.name,
          title: animalTitle(animal),
          description: animalDescription(animal),
          ogImage: animal.image ?? DEFAULT_OG_IMAGE,
          ogImageAlt: `${animal.name} — ${SITE_NAME} animal profile`,
        },
        jsonLd: animalJsonLd(animal),
        body: animalBody(animal, groupOf(animal)),
        ogType: 'article',
      }),
    ),
  ]

  const notFound: Route = {
    meta: {
      path: '/404',
      name: 'Page not found',
      title: `Page Not Found | ${SITE_NAME}`,
      description: "The page you're looking for doesn't exist.",
    },
    jsonLd: null,
    body: notFoundBody(),
    noIndex: true,
  }

  return { routes, notFound }
}

/* ── Template transform ────────────────────────────────────────── */

const HEAD_INJECT_RE =
  /<!-- SEO_HEAD_INJECT -->[\s\S]*?<!-- \/SEO_HEAD_INJECT -->/
const APP_ROOT_RE = /<div id="app"><\/div>/

/** Replace the `content` of a `<meta name|property="…">` tag. */
function setMeta(
  html: string,
  attr: 'name' | 'property',
  key: string,
  value: string,
) {
  const re = new RegExp(`<meta\\s+${attr}="${key.replace(/:/g, '\\:')}"[^>]*>`)
  const tag = `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`
  return re.test(html)
    ? html.replace(re, tag)
    : html.replace('</head>', `    ${tag}\n  </head>`)
}

const imageType = (url: string) =>
  /\.png($|\?)/i.test(url)
    ? 'image/png'
    : /\.webp($|\?)/i.test(url)
      ? 'image/webp'
      : 'image/jpeg'

function transformHtml(template: string, route: Route): string {
  const { meta } = route
  const url = absoluteUrl(meta.path)
  const image = absoluteUrl(meta.ogImage ?? DEFAULT_OG_IMAGE)
  const imageAlt = meta.ogImageAlt ?? meta.title

  let html = template.replace(
    /<title>[\s\S]*?<\/title>/,
    `<title>${escapeHtml(meta.title)}</title>`,
  )
  html = setMeta(html, 'name', 'description', meta.description)
  html = setMeta(
    html,
    'name',
    'robots',
    route.noIndex ? 'noindex, follow' : 'index, follow',
  )
  html = setMeta(html, 'property', 'og:title', meta.title)
  html = setMeta(html, 'property', 'og:description', meta.description)
  html = setMeta(html, 'property', 'og:type', route.ogType ?? 'website')
  html = setMeta(html, 'property', 'og:url', url)
  html = setMeta(html, 'property', 'og:image', image)
  html = setMeta(html, 'property', 'og:image:alt', imageAlt)
  html = setMeta(html, 'property', 'og:image:type', imageType(image))
  html = setMeta(html, 'name', 'twitter:title', meta.title)
  html = setMeta(html, 'name', 'twitter:description', meta.description)
  html = setMeta(html, 'name', 'twitter:image', image)
  html = setMeta(html, 'name', 'twitter:image:alt', imageAlt)

  // A noindex page names no canonical, and its og:url would point nowhere real.
  if (route.noIndex) html = html.replace(/\s*<meta property="og:url"[^>]*>/, '')

  const head = [
    route.noIndex ? '' : `<link rel="canonical" href="${url}" />`,
    // id="seo-jsonld" lets <Seo> replace this block instead of adding a second.
    route.jsonLd
      ? `<script type="application/ld+json" id="seo-jsonld">${JSON.stringify(route.jsonLd).replace(/</g, '\\u003c')}</script>`
      : '',
    ...(route.headExtras ?? []),
    STATIC_STYLE,
  ].filter(Boolean)

  html = html.replace(HEAD_INJECT_RE, head.join('\n    '))
  html = html.replace(APP_ROOT_RE, `<div id="app">${route.body}</div>`)
  return html
}

/** `/` → dist/index.html; `/animals/boxer-dog` → dist/animals/boxer-dog.html. */
async function writeRoute(template: string, route: Route, file?: string) {
  const html = transformHtml(template, route)
  const target =
    file ??
    (route.meta.path === '/'
      ? 'index.html'
      : `${route.meta.path.replace(/^\//, '')}.html`)
  const full = path.join(DIST, target)
  await mkdir(path.dirname(full), { recursive: true })
  await writeFile(full, html)
}

async function loadTemplate(): Promise<string> {
  const distIndexPath = path.join(DIST, 'index.html')
  const cachedTemplatePath = path.join(DIST, '.seo-template.html')

  // After the first run dist/index.html is the prerendered home page (no
  // marker), so keep the marker-bearing original for standalone re-runs.
  const current = await readFile(distIndexPath, 'utf8').catch(() => '')
  if (HEAD_INJECT_RE.test(current)) {
    await writeFile(cachedTemplatePath, current)
    return current
  }
  const cached = await readFile(cachedTemplatePath, 'utf8').catch(() => '')
  if (HEAD_INJECT_RE.test(cached)) return cached
  throw new Error(
    'No SEO_HEAD_INJECT marker in dist/index.html or dist/.seo-template.html. Run `pnpm build` to regenerate the bundle.',
  )
}

async function main() {
  const template = await loadTemplate()
  if (!APP_ROOT_RE.test(template)) {
    throw new Error(
      'Could not find <div id="app"></div> in the template — did index.html change?',
    )
  }

  const { routes, notFound } = await buildRoutes()
  for (const route of routes) await writeRoute(template, route)

  // Cloudflare Pages serves 404.html with a 404 status for unknown URLs. It
  // is noindex with no canonical, and still boots the SPA, whose own 404
  // route takes over once it mounts.
  await writeRoute(template, notFound, '404.html')

  console.log(`Prerendered ${routes.length} routes and 404.html.`)
}

main().catch((error) => {
  console.error('Prerender failed:', error)
  process.exit(1)
})
