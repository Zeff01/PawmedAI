import { createFileRoute } from '@tanstack/react-router'

import { LegalPage } from '@/features/legal/LegalPage'
import { TERMS } from '@/features/legal/legal-content'
import { PAGE_META } from '@/utils/seo-core'

export const Route = createFileRoute('/terms/')({
  component: () => <LegalPage doc={TERMS} meta={PAGE_META.terms} />,
})
