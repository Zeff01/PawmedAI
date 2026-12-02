import { createFileRoute } from '@tanstack/react-router'

import { AnimalsIndexView } from '@/features/animals/AnimalsIndexView'

export const Route = createFileRoute('/animals/')({
  component: AnimalsIndexView,
})
