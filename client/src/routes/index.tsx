import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'

import HomeView from '@/features/home/HomeView'
import { DashboardView } from '@/features/dashboard/DashboardView'
import { FurParentDashboard } from '@/features/fur-parent/FurParentDashboard'
import { StudentDashboard } from '@/features/student/StudentDashboard'
import { PageSeo, Seo } from '@/components/Seo'
import { HOME_META, homeJsonLd } from '@/utils/seo-core'
import { AuthModal } from '@/components/AuthModal'
import { useUserType } from '@/hooks/useUserType'

type HomeSearch = { signin?: 'required' }

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): HomeSearch => ({
    signin: search.signin === 'required' ? 'required' : undefined,
  }),
  component: LandingPage,
})

function LandingPage() {
  const navigate = useNavigate()
  const { signin } = Route.useSearch()
  const [gateOpen, setGateOpen] = useState(signin === 'required')
  const { isProfessional, isFurParent, isStudent } = useUserType()

  // Veterinary Professionals get their workspace here instead of the marketing
  // page. Crawlers and the prerenderer have no session, so `/` still renders
  // the landing page — and with it the marketing SEO — for them.
  if (isProfessional) {
    return (
      <>
        <Seo
          title="Dashboard | Pawmed AI"
          description="Your Pawmed AI professional workspace: recent CBC analyses, result mix, and patients."
          canonicalPath="/"
          noIndex
        />
        <DashboardView />
      </>
    )
  }

  // Veterinary Students get the academy workspace here, for the same reason
  // the other signed-in profiles do: `/` still renders the landing page for
  // crawlers and the prerenderer, which have no session.
  if (isStudent) {
    return (
      <>
        <Seo
          title="Student dashboard | Pawmed AI"
          description="Your Pawmed AI student workspace: assigned simulation cases, diagnostic progress, and the week's rounds."
          canonicalPath="/"
          noIndex
        />
        <StudentDashboard />
      </>
    )
  }

  if (isFurParent) {
    return (
      <>
        <Seo
          title="My pets | Pawmed AI"
          description="Your Pawmed AI fur parent dashboard: pet profiles, vaccinations, medications, appointments, and AI checkups."
          canonicalPath="/"
          noIndex
        />
        <FurParentDashboard />
      </>
    )
  }

  const closeGate = (next: boolean) => {
    setGateOpen(next)
    if (!next && signin) {
      navigate({ to: '/', search: {}, replace: true })
    }
  }

  return (
    <>
      <PageSeo meta={HOME_META} structuredData={homeJsonLd()} />
      <AuthModal
        open={gateOpen}
        onOpenChange={closeGate}
        // Pages that still need an account (the CBC Analyzer, Medical Log)
        // send signed-out visitors here; signing in lands them on their
        // dashboard, which links back to those tools.
        notice="That page requires an account. Sign in to continue."
        onAuthenticated={() => navigate({ to: '/', search: {}, replace: true })}
      />
      <HomeView />
    </>
  )
}
