import { createFileRoute } from '@tanstack/react-router'

import { LegalPage } from '@/features/legal/LegalPage'
import { ABOUT } from '@/features/legal/legal-content'
import { PAGE_META } from '@/utils/seo-core'

export const Route = createFileRoute('/about/')({
  component: () => <LegalPage doc={ABOUT} meta={PAGE_META.about} />,
})
