import { createFileRoute } from '@tanstack/react-router'

import { ClassifyDiseaseView } from '@/features/classify-dss/ClassifyDiseaseView'
import { PageSeo } from '@/components/Seo'
import { PAGE_META, pageJsonLd } from '@/utils/seo-core'
import { useUserType } from '@/hooks/useUserType'
import { supabase } from '@/lib/supabase'
import { ClassifyLanding } from '@/features/classify-dss/ClassifyLanding'

export const Route = createFileRoute('/classify/')({
  // Public: visitors without a session get the landing page (which search
  // engines index); only the upload itself needs an account. Sign-in and
  // sign-out invalidate the router, which re-runs this check.
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession()
    return { signedIn: Boolean(data.session) }
  },
  component: ClassifyDiseasePage,
})

function ClassifyDiseasePage() {
  const { signedIn } = Route.useRouteContext()

  if (!signedIn) {
    return (
      <>
        <PageSeo
          meta={PAGE_META.classify}
          structuredData={pageJsonLd(PAGE_META.classify)}
        />
        <ClassifyLanding />
      </>
    )
  }

  return <ClassifyTool />
}

function ClassifyTool() {
  const { isProfessional, isFurParent } = useUserType()

  return (
    <section
      className="bg-[#ffffff]"
      // The label lives in the banner below; without it the professional shell
      // header names the page instead, so pointing at a missing id would only
      // leave the section unlabelled.
      aria-labelledby={isProfessional ? undefined : 'classify-title'}
      aria-label={isProfessional ? 'Classify Disease' : undefined}
    >
      <PageSeo
        meta={PAGE_META.classify}
        structuredData={pageJsonLd(PAGE_META.classify)}
      />
      {!isProfessional && (
        <header className="bg-blue-600 px-5 py-3 md:px-30 text-white">
          <h1 id="classify-title" className="text-xl font-bold">
            {isFurParent ? 'AI Checkup' : 'Classify Disease'}
          </h1>
          <p className="text-sm text-blue-200">
            {isFurParent
              ? 'Share a photo of what worries you and get a clear next step in under a minute.'
              : 'Upload a clinical photo to generate a structured diagnostic brief.'}
          </p>
        </header>
      )}

      <div className="p-5 md:py-10 xl:px-30 space-y-5">
        <ClassifyDiseaseView />
      </div>
    </section>
  )
}
