import * as React from 'react'
import { toast } from 'sonner'
import type { FurParentClassificationResult } from '../types'
import {
  buildVetReportPdf,
  reportFileName,
  saveBlob,
} from '../utils/vetReportPdf'

type Options = {
  result: FurParentClassificationResult
  previewUrl: string | null
  notes?: string
  reference?: string | null
}

/** True when this browser can hand a PDF to the OS share sheet. */
function canShareFiles() {
  if (typeof navigator === 'undefined' || !('canShare' in navigator))
    return false
  try {
    const probe = new File([''], 'probe.pdf', { type: 'application/pdf' })
    return navigator.canShare({ files: [probe] })
  } catch {
    return false
  }
}

export function useVetReport({
  result,
  previewUrl,
  notes,
  reference,
}: Options) {
  const [busy, setBusy] = React.useState<'download' | 'share' | null>(null)
  // Stable for the whole result, so the label does not flicker.
  const [shareSupported] = React.useState(canShareFiles)
  // Built once per result and reused: sharing after downloading is instant.
  const cache = React.useRef<Blob | null>(null)
  React.useEffect(() => {
    cache.current = null
  }, [result, previewUrl, notes])

  const build = React.useCallback(async () => {
    if (!cache.current) {
      cache.current = await buildVetReportPdf({
        result,
        previewUrl,
        notes,
        reference,
      })
    }
    return cache.current
  }, [result, previewUrl, notes, reference])

  const download = React.useCallback(async () => {
    setBusy('download')
    try {
      saveBlob(await build(), reportFileName(result))
      toast.success('Vet summary saved', {
        description: 'Bring it to your appointment or send it to your clinic.',
      })
    } catch {
      toast.error('Could not create the PDF. Please try again.')
    } finally {
      setBusy(null)
    }
  }, [build, result])

  const share = React.useCallback(async () => {
    if (!shareSupported) return download()
    setBusy('share')
    try {
      const blob = await build()
      const file = new File([blob], reportFileName(result), {
        type: 'application/pdf',
      })
      await navigator.share({
        files: [file],
        title: 'Pet health summary',
        text: `PawMed AI summary: ${result.possible_condition_name}`,
      })
    } catch (error) {
      // Closing the share sheet is a choice, not a failure.
      if ((error as DOMException | undefined)?.name !== 'AbortError') {
        toast.error('Sharing did not work. The PDF was downloaded instead.')
        saveBlob(await build(), reportFileName(result))
      }
    } finally {
      setBusy(null)
    }
  }, [build, download, result, shareSupported])

  return { download, share, shareSupported, busy }
}
