import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'

import { PageSeo } from '@/components/Seo'
import { pageJsonLd } from '@/utils/seo-core'
import type { PageMeta } from '@/utils/seo-core'
import { LAST_UPDATED, formatDate, splitLinks } from './legal-content'
import type { LegalDoc } from './legal-content'

/** Renders `[label](href)` inline links: app routes as <Link>, the rest as <a>. */
function RichText({ text }: { text: string }) {
  return (
    <>
      {splitLinks(text).map((part, index) => {
        if (!part.href) return part.text
        const className = 'font-semibold text-blue-600 hover:underline'
        return part.href.startsWith('/') ? (
          <Link key={index} to={part.href} className={className}>
            {part.text}
          </Link>
        ) : (
          <a key={index} href={part.href} className={className}>
            {part.text}
          </a>
        )
      })}
    </>
  )
}

/**
 * /about, /privacy and /terms. One readable column with a contents list
 * beside it on wide screens; the wording lives in legal-content.ts.
 */
export function LegalPage({
  doc,
  meta,
  aside,
}: {
  doc: LegalDoc
  meta: PageMeta
  aside?: ReactNode
}) {
  return (
    <article className="mx-auto w-full max-w-6xl px-6 pb-20 pt-10 text-slate-900">
      <PageSeo
        meta={meta}
        structuredData={pageJsonLd(
          meta,
          doc.path === '/about' ? 'AboutPage' : 'WebPage',
        )}
      />

      <nav aria-label="Breadcrumb" className="text-[13px] text-slate-500">
        <Link to="/" className="hover:text-blue-600">
          Home
        </Link>
        <span className="mx-2 text-slate-300">/</span>
        <span className="text-slate-700">{meta.name}</span>
      </nav>

      <header className="mt-4 max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          {doc.heading}
        </h1>
        {doc.dated && (
          <p className="mt-2 text-sm text-slate-500">
            Last updated{' '}
            <time dateTime={LAST_UPDATED}>{formatDate(LAST_UPDATED)}</time>
          </p>
        )}
        <p className="mt-4 text-[17px] leading-relaxed text-slate-600">
          {doc.intro}
        </p>
      </header>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="flex max-w-3xl flex-col gap-10">
          {doc.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-title`}
              className="scroll-mt-24"
            >
              <h2
                id={`${section.id}-title`}
                className="text-xl font-bold tracking-tight"
              >
                {section.heading}
              </h2>
              <div className="mt-3 flex flex-col gap-3 text-[15px] leading-relaxed text-slate-600">
                {section.blocks.map((block, index) =>
                  block.type === 'p' ? (
                    <p key={index}>
                      <RichText text={block.text} />
                    </p>
                  ) : (
                    <ul
                      key={index}
                      className="flex list-disc flex-col gap-2 pl-5"
                    >
                      {block.items.map((item) => (
                        <li key={item}>
                          <RichText text={item} />
                        </li>
                      ))}
                    </ul>
                  ),
                )}
              </div>
            </section>
          ))}
        </div>

        <aside className="hidden lg:block">
          <nav
            aria-label="On this page"
            className="sticky top-24 flex flex-col gap-1 border-l border-slate-200 pl-4 text-sm"
          >
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              On this page
            </p>
            {doc.sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="py-1 text-slate-500 hover:text-blue-600"
              >
                {section.heading}
              </a>
            ))}
            {aside}
          </nav>
        </aside>
      </div>
    </article>
  )
}
