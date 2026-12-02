import * as React from 'react'
import { Link } from '@tanstack/react-router'

import { PageSeo } from '@/components/Seo'
import { PAGE_META, pageJsonLd, slugify } from '@/utils/seo-core'
import { groupAnimals } from './animal-groups'
import type { AnimalSummary } from './animal-groups'

/**
 * `/animals` — every profile, grouped, as plain links.
 *
 * This is the hub search engines use to find the profiles by following
 * links rather than only through the sitemap, so every entry is a real
 * `<a href>` and the prerender writes the same list into the static HTML.
 */
export function AnimalsIndexView() {
  const [animals, setAnimals] = React.useState<AnimalSummary[] | null>(null)
  const [failed, setFailed] = React.useState(false)

  React.useEffect(() => {
    fetch('/animals.json')
      .then((response) => response.json())
      .then((data: AnimalSummary[]) => setAnimals(data))
      .catch(() => setFailed(true))
  }, [])

  const meta = PAGE_META.animals
  const groups = animals ? groupAnimals(animals) : []

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-20 pt-10 sm:px-6">
      <PageSeo
        meta={meta}
        structuredData={pageJsonLd(meta, 'CollectionPage')}
      />

      <nav aria-label="Breadcrumb" className="text-[13px] text-slate-500">
        <Link to="/" className="hover:text-blue-600">
          Home
        </Link>
        <span className="mx-2 text-slate-300">/</span>
        <span className="text-slate-700">Animal profiles</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
        Animal profiles
      </h1>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-600">
        Size, lifespan, diet, behavior and key facts for{' '}
        {animals ? animals.length : 'over 150'} dog breeds, pets and other
        animals. Not sure what breed your pet is?{' '}
        <Link
          to="/classify-breed"
          className="font-semibold text-blue-600 hover:underline"
        >
          Identify it from a photo
        </Link>
        .
      </p>

      {failed && (
        <p className="mt-10 text-sm text-slate-500">
          The profiles couldn't be loaded. Please refresh the page.
        </p>
      )}

      {!animals && !failed && (
        <p className="mt-10 text-sm text-slate-400">Loading profiles…</p>
      )}

      {groups.length > 0 && (
        <>
          <nav aria-label="Animal groups" className="mt-8 flex flex-wrap gap-2">
            {groups.map((group) => (
              <a
                key={group.id}
                href={`#${group.id}`}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[13px] font-semibold text-slate-600 transition hover:border-blue-200 hover:text-blue-600"
              >
                {group.label}{' '}
                <span className="text-slate-400">{group.animals.length}</span>
              </a>
            ))}
          </nav>

          <div className="mt-10 flex flex-col gap-12">
            {groups.map((group) => (
              <section
                key={group.id}
                id={group.id}
                aria-labelledby={`${group.id}-title`}
                className="scroll-mt-24"
              >
                <h2
                  id={`${group.id}-title`}
                  className="text-xl font-bold tracking-tight text-slate-900"
                >
                  {group.label}
                </h2>
                <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {group.animals.map((animal) => (
                    <li key={animal.name}>
                      <Link
                        to="/animals/$slug"
                        params={{ slug: slugify(animal.name) }}
                        className="flex h-full flex-col rounded-lg border border-slate-200 bg-white px-4 py-3 transition hover:border-blue-200 hover:bg-blue-50/40"
                      >
                        <span className="text-[15px] font-semibold text-slate-900">
                          {animal.name}
                        </span>
                        {animal.description && (
                          <span className="mt-0.5 text-[13px] text-slate-500">
                            {animal.description.replace(/[.\s]+$/, '')}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
