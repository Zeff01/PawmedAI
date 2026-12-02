import { useEffect } from 'react'

import {
  DEFAULT_OG_IMAGE,
  HOME_META,
  SITE_NAME,
  absoluteUrl,
} from '@/utils/seo-core'
import type { JsonLdGraph, PageMeta } from '@/utils/seo-core'

type StructuredData =
  | JsonLdGraph
  | Record<string, unknown>
  | Array<Record<string, unknown>>

type SeoProps = {
  title?: string
  description?: string
  keywords?: string
  canonicalPath?: string
  ogImage?: string
  ogImageAlt?: string
  ogType?: 'website' | 'article'
  noIndex?: boolean
  structuredData?: StructuredData
}

const TWITTER_HANDLE = '@pawmedai'

/**
 * The prerendered HTML ships its JSON-LD in `<script id="seo-jsonld">`, so the
 * app replaces that block instead of adding a second one beside it.
 */
const JSON_LD_ID = 'seo-jsonld'

function upsertMeta(
  selector: string,
  attributes: Record<string, string>,
  content?: string,
) {
  if (!content) return
  let element = document.head.querySelector(selector)
  if (!element) {
    element = document.createElement('meta')
    document.head.appendChild(element)
  }
  for (const [key, value] of Object.entries(attributes)) {
    element.setAttribute(key, value)
  }
  element.setAttribute('content', content)
}

function setCanonical(href: string | null) {
  const existing = document.head.querySelector('link[rel="canonical"]')
  if (!href) {
    existing?.remove()
    return
  }
  const element = existing ?? document.createElement('link')
  element.setAttribute('rel', 'canonical')
  element.setAttribute('href', href)
  if (!existing) document.head.appendChild(element)
}

function setJsonLd(data?: StructuredData) {
  const existing = document.head.querySelector(`script#${JSON_LD_ID}`)
  if (!data) {
    existing?.remove()
    return
  }
  const element = existing ?? document.createElement('script')
  element.setAttribute('type', 'application/ld+json')
  element.setAttribute('id', JSON_LD_ID)
  element.textContent = JSON.stringify(data)
  if (!existing) document.head.appendChild(element)
}

const imageType = (url: string) =>
  /\.png($|\?)/i.test(url)
    ? 'image/png'
    : /\.webp($|\?)/i.test(url)
      ? 'image/webp'
      : 'image/jpeg'

export function Seo({
  title,
  description,
  keywords,
  canonicalPath,
  ogImage,
  ogImageAlt,
  ogType = 'website',
  noIndex,
  structuredData,
}: SeoProps) {
  useEffect(() => {
    const resolvedTitle = title ?? HOME_META.title
    const resolvedDescription = description ?? HOME_META.description
    const resolvedImageUrl = absoluteUrl(ogImage ?? DEFAULT_OG_IMAGE)
    const resolvedImageAlt = ogImageAlt ?? resolvedTitle
    const resolvedUrl = canonicalPath
      ? absoluteUrl(canonicalPath)
      : absoluteUrl(window.location.pathname)

    document.title = resolvedTitle

    upsertMeta(
      'meta[name="description"]',
      { name: 'description' },
      resolvedDescription,
    )
    upsertMeta('meta[name="keywords"]', { name: 'keywords' }, keywords)
    // Honoured in every environment: a noindex page (404, signed-in
    // dashboards) must never tell a crawler to index it.
    upsertMeta(
      'meta[name="robots"]',
      { name: 'robots' },
      noIndex ? 'noindex, follow' : 'index, follow',
    )

    // Open Graph
    upsertMeta(
      'meta[property="og:title"]',
      { property: 'og:title' },
      resolvedTitle,
    )
    upsertMeta(
      'meta[property="og:description"]',
      { property: 'og:description' },
      resolvedDescription,
    )
    upsertMeta('meta[property="og:type"]', { property: 'og:type' }, ogType)
    upsertMeta(
      'meta[property="og:site_name"]',
      { property: 'og:site_name' },
      SITE_NAME,
    )
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, resolvedUrl)
    upsertMeta(
      'meta[property="og:image"]',
      { property: 'og:image' },
      resolvedImageUrl,
    )
    upsertMeta(
      'meta[property="og:image:width"]',
      { property: 'og:image:width' },
      '1200',
    )
    upsertMeta(
      'meta[property="og:image:height"]',
      { property: 'og:image:height' },
      '630',
    )
    upsertMeta(
      'meta[property="og:image:alt"]',
      { property: 'og:image:alt' },
      resolvedImageAlt,
    )
    upsertMeta(
      'meta[property="og:image:type"]',
      { property: 'og:image:type' },
      imageType(resolvedImageUrl),
    )

    // Twitter / X
    upsertMeta(
      'meta[name="twitter:card"]',
      { name: 'twitter:card' },
      'summary_large_image',
    )
    upsertMeta(
      'meta[name="twitter:site"]',
      { name: 'twitter:site' },
      TWITTER_HANDLE,
    )
    upsertMeta(
      'meta[name="twitter:creator"]',
      { name: 'twitter:creator' },
      TWITTER_HANDLE,
    )
    upsertMeta(
      'meta[name="twitter:title"]',
      { name: 'twitter:title' },
      resolvedTitle,
    )
    upsertMeta(
      'meta[name="twitter:description"]',
      { name: 'twitter:description' },
      resolvedDescription,
    )
    upsertMeta(
      'meta[name="twitter:image"]',
      { name: 'twitter:image' },
      resolvedImageUrl,
    )
    upsertMeta(
      'meta[name="twitter:image:alt"]',
      { name: 'twitter:image:alt' },
      resolvedImageAlt,
    )

    // A noindex page names no canonical and carries no structured data.
    setCanonical(noIndex ? null : resolvedUrl)
    setJsonLd(noIndex ? undefined : structuredData)
  }, [
    title,
    description,
    keywords,
    canonicalPath,
    ogImage,
    ogImageAlt,
    ogType,
    noIndex,
    structuredData,
  ])

  return null
}

/** `<Seo>` for a page whose metadata lives in `seo-core` (the same values the prerender uses). */
export function PageSeo({
  meta,
  structuredData,
  ogType,
}: {
  meta: PageMeta
  structuredData?: StructuredData
  ogType?: 'website' | 'article'
}) {
  return (
    <Seo
      title={meta.title}
      description={meta.description}
      canonicalPath={meta.path}
      ogImage={meta.ogImage}
      ogImageAlt={meta.ogImageAlt}
      ogType={ogType}
      structuredData={structuredData}
    />
  )
}
