import ClassifyBreedView from '@/features/classify-breed/ClassifyBreedView'
import { createFileRoute } from '@tanstack/react-router'
import { PageSeo } from '@/components/Seo'
import { PAGE_META, pageJsonLd } from '@/utils/seo-core'

export const Route = createFileRoute('/classify-breed/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div>
      <PageSeo
        meta={PAGE_META.classifyBreed}
        structuredData={pageJsonLd(PAGE_META.classifyBreed)}
      />
      <ClassifyBreedView />
    </div>
  )
}
