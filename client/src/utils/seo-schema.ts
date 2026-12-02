import { breadcrumbNode } from './seo-core'

type BreadcrumbItem = {
  name: string
  path: string
}

/**
 * A standalone BreadcrumbList for pages outside `seo-core`'s page table
 * (signed-in tools such as the CBC Analyzer and Medical Log).
 */
export function buildBreadcrumbSchema(
  items: BreadcrumbItem[],
): Record<string, unknown> {
  return { '@context': 'https://schema.org', ...breadcrumbNode(items) }
}
