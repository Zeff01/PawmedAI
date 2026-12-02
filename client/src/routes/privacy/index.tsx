import { createFileRoute } from '@tanstack/react-router'

import { LegalPage } from '@/features/legal/LegalPage'
import { PRIVACY } from '@/features/legal/legal-content'
import { PAGE_META } from '@/utils/seo-core'

export const Route = createFileRoute('/privacy/')({
  component: () => <LegalPage doc={PRIVACY} meta={PAGE_META.privacy} />,
})
