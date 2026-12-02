/**
 * How the animal hub groups profiles. Shared with the build-time prerender
 * (`scripts/prerender-routes.ts`), so keep it free of browser APIs.
 */

export type AnimalSummary = {
  name: string
  description?: string
  category?: string
  scientific_name?: string
}

export type AnimalGroup = {
  id: string
  label: string
  animals: AnimalSummary[]
}

/** Dog breeds lead: they're what most visitors come for. */
const DOG_SPECIES = 'Canis lupus familiaris'

const CATEGORY_ORDER = [
  'Mammals',
  'Birds',
  'Reptiles',
  'Amphibians',
  'Fish',
  'Insects',
  'Arachnids',
  'Crustaceans',
  'Mollusks',
]

const groupId = (label: string) =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const byName = (a: AnimalSummary, b: AnimalSummary) =>
  a.name.localeCompare(b.name)

export function isDogBreed(animal: AnimalSummary): boolean {
  return animal.scientific_name === DOG_SPECIES
}

export function groupAnimals(animals: AnimalSummary[]): AnimalGroup[] {
  const dogs = animals.filter(isDogBreed).sort(byName)
  const byCategory = new Map<string, AnimalSummary[]>()

  for (const animal of animals) {
    if (isDogBreed(animal)) continue
    const category = animal.category?.trim() || 'Other animals'
    const list = byCategory.get(category) ?? []
    list.push(animal)
    byCategory.set(category, list)
  }

  const rank = (category: string) => {
    const index = CATEGORY_ORDER.indexOf(category)
    return index === -1 ? CATEGORY_ORDER.length : index
  }

  const categories = [...byCategory.keys()].sort(
    (a, b) => rank(a) - rank(b) || a.localeCompare(b),
  )

  const groups: AnimalGroup[] = []
  if (dogs.length)
    groups.push({ id: 'dog-breeds', label: 'Dog breeds', animals: dogs })
  for (const category of categories) {
    const label = category === 'Mammals' ? 'Other mammals' : category
    groups.push({
      id: groupId(label),
      label,
      animals: byCategory.get(category)!.sort(byName),
    })
  }
  return groups
}
