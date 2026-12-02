import type { FurParentClassificationResult } from '../types'
import { getUrgencyLevel, isHealthyResult, splitSentences } from './urgency'

/**
 * A one-to-two page summary an owner hands to (or sends) their vet.
 *
 * Written for the vet as reader: what the owner saw, what the AI suggested and
 * how urgent it judged it, and the owner's questions — with the AI caveat on
 * every page so it is never mistaken for a diagnosis.
 */

// The app's brand green; red is reserved for the emergency section.
const BRAND: [number, number, number] = [19, 99, 70]
const INK: [number, number, number] = [15, 23, 42]
const BODY: [number, number, number] = [51, 65, 85]
const MUTED: [number, number, number] = [100, 116, 139]
const RULE: [number, number, number] = [226, 232, 240]

type ReportInput = {
  result: FurParentClassificationResult
  previewUrl: string | null
  notes?: string
  reference?: string | null
  createdAt?: Date
}

/** Loads a photo into a JPEG data URL, or null if it cannot be read. */
async function loadPhoto(
  src: string,
): Promise<{ data: string; width: number; height: number } | null> {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  const loaded = await new Promise<boolean>((resolve) => {
    img.onload = () => resolve(true)
    img.onerror = () => resolve(false)
    img.src = src
  })
  if (!loaded || !img.naturalWidth) return null
  try {
    // Downscale: a phone photo would make a 10 MB PDF nobody can email.
    const scale = Math.min(
      1,
      900 / Math.max(img.naturalWidth, img.naturalHeight),
    )
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.naturalWidth * scale)
    canvas.height = Math.round(img.naturalHeight * scale)
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return {
      data: canvas.toDataURL('image/jpeg', 0.82),
      width: canvas.width,
      height: canvas.height,
    }
  } catch {
    // A CDN without CORS taints the canvas; the report still works without it.
    return null
  }
}

async function loadLogo() {
  const img = new Image()
  const ok = await new Promise<boolean>((resolve) => {
    img.onload = () => resolve(true)
    img.onerror = () => resolve(false)
    img.src = '/icons/paw.png'
  })
  return ok && img.naturalWidth ? img : null
}

export function reportFileName(
  result: FurParentClassificationResult,
  date = new Date(),
) {
  const slug = (result.animal_type || 'pet')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `pawmed-vet-summary-${slug || 'pet'}-${date.toISOString().slice(0, 10)}.pdf`
}

export async function buildVetReportPdf({
  result,
  previewUrl,
  notes = '',
  reference,
  createdAt = new Date(),
}: ReportInput): Promise<Blob> {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' })
  const W = pdf.internal.pageSize.getWidth()
  const H = pdf.internal.pageSize.getHeight()
  const M = 44
  const CW = W - M * 2
  const FOOTER = 54
  const healthy = isHealthyResult(result)
  const level = getUrgencyLevel(result.urgency)
  let y = 0

  const setText = (
    rgb: [number, number, number],
    size: number,
    bold = false,
  ) => {
    pdf.setTextColor(...rgb)
    pdf.setFontSize(size)
    pdf.setFont('helvetica', bold ? 'bold' : 'normal')
  }

  const newPage = () => {
    pdf.addPage()
    y = M
  }
  const ensure = (h: number) => {
    if (y + h > H - FOOTER) newPage()
  }

  const heading = (
    text: string,
    color: [number, number, number] = BRAND,
    x = M,
    w = CW,
  ) => {
    ensure(36)
    y += 6
    setText(color, 8.5, true)
    pdf.text(text.toUpperCase(), x, y, { charSpace: 0.8 })
    y += 5
    pdf.setDrawColor(...RULE)
    pdf.setLineWidth(0.6)
    pdf.line(x, y, x + w, y)
    y += 14
  }

  const SIZE = 10
  const LH = 14

  const paragraph = (text: string, color = BODY) => {
    setText(color, SIZE)
    const lines = pdf.splitTextToSize(text.trim(), CW) as Array<string>
    lines.forEach((line) => {
      ensure(LH)
      pdf.text(line, M, y)
      y += LH
    })
    y += 4
  }

  const list = (
    items: Array<string>,
    marker: 'bullet' | 'number' | 'box' = 'bullet',
    color = BODY,
    x = M,
    w = CW,
  ) => {
    items.forEach((item, index) => {
      const lines = pdf.splitTextToSize(item.trim(), w - 16) as Array<string>
      ensure(lines.length * LH + 3)
      if (marker === 'number') {
        setText(BRAND, SIZE, true)
        pdf.text(`${index + 1}.`, x, y)
      } else if (marker === 'box') {
        pdf.setDrawColor(...MUTED)
        pdf.setLineWidth(0.8)
        pdf.rect(x, y - 8, 8.5, 8.5)
      } else {
        pdf.setFillColor(...color)
        pdf.circle(x + 3, y - 3.3, 1.5, 'F')
      }
      setText(color, SIZE)
      lines.forEach((line, i) => pdf.text(line, x + 16, y + i * LH))
      y += lines.length * LH + 3
    })
    y += 3
  }

  /** Two sections side by side; estimated up front so neither column breaks. */
  const columns = (
    left: { title: string; items: Array<string>; marker?: 'bullet' | 'number' },
    right: {
      title: string
      items: Array<string>
      color?: [number, number, number]
    },
  ) => {
    const gap = 24
    const w = (CW - gap) / 2
    const rows = (items: Array<string>) =>
      items.reduce(
        (n, item) =>
          n + (pdf.splitTextToSize(item, w - 16) as Array<string>).length,
        0,
      )
    ensure(30 + Math.max(rows(left.items), rows(right.items)) * LH + 12)
    const start = y
    heading(left.title, BRAND, M, w)
    list(left.items, left.marker ?? 'bullet', BODY, M, w)
    const leftEnd = y
    y = start
    heading(right.title, right.color ?? BRAND, M + w + gap, w)
    list(right.items, 'bullet', BODY, M + w + gap, w)
    y = Math.max(leftEnd, y)
  }

  /* ── Header ─────────────────────────────────────────────────────────── */
  const logo = await loadLogo()
  y = M
  if (logo) {
    // The paw mark is white, drawn for a coloured header: give it a tile.
    pdf.setFillColor(...BRAND)
    pdf.roundedRect(M, y - 5, 24, 24, 6, 6, 'F')
    pdf.addImage(logo, 'PNG', M + 4, y - 1, 16, 16)
  }
  setText(INK, 15, true)
  pdf.text('PawMed AI', M + (logo ? 32 : 0), y + 12)
  setText(MUTED, 9)
  const dateText = createdAt.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  pdf.text(dateText, W - M, y + 2, { align: 'right' })
  if (reference)
    pdf.text(`Ref. ${reference.slice(0, 8).toUpperCase()}`, W - M, y + 14, {
      align: 'right',
    })
  y += 36
  setText(INK, 20, true)
  pdf.text(
    healthy ? 'Pet wellness summary' : 'Pet health summary for your vet',
    M,
    y,
  )
  y += 16
  setText(MUTED, 10)
  pdf.text('Prepared by the pet owner using PawMed AI photo triage.', M, y)
  y += 22

  /* ── Urgency band ───────────────────────────────────────────────────── */
  const bandH = 50
  pdf.setFillColor(...level.rgb)
  pdf.roundedRect(M, y, CW, bandH, 6, 6, 'F')
  setText([255, 255, 255], 8.5, true)
  pdf.text('AI-SUGGESTED URGENCY', M + 16, y + 19, { charSpace: 0.8 })
  setText([255, 255, 255], 14, true)
  pdf.text(healthy ? 'Routine check-up' : level.headline, M + 16, y + 37)
  // Meter: four ticks, filled up to this level.
  const tickW = 26
  for (let i = 0; i < 4; i += 1) {
    const x = W - M - 16 - (4 - i) * (tickW + 4) + 4
    pdf.setFillColor(255, 255, 255)
    if (i <= level.rank) pdf.roundedRect(x, y + 22, tickW, 6, 3, 3, 'F')
    else {
      pdf.setDrawColor(255, 255, 255)
      pdf.setLineWidth(0.8)
      pdf.roundedRect(x, y + 22, tickW, 6, 3, 3, 'S')
    }
  }
  y += bandH + 18

  /* ── Photo + key facts ──────────────────────────────────────────────── */
  const photo = previewUrl ? await loadPhoto(previewUrl) : null
  const factsX = photo ? M + 172 : M
  const factsW = photo ? CW - 172 : CW
  const top = y
  let photoBottom = y
  if (photo) {
    const pw = 156
    const ph = Math.min(150, (photo.height * pw) / photo.width)
    pdf.addImage(photo.data, 'JPEG', M, y, pw, ph)
    pdf.setDrawColor(...RULE)
    pdf.rect(M, y, pw, ph)
    photoBottom = y + ph
  }

  const fact = (label: string, value: string) => {
    setText(MUTED, 8.5, true)
    pdf.text(label.toUpperCase(), factsX, y, { charSpace: 0.6 })
    y += 13
    setText(INK, 11.5, true)
    const lines = pdf.splitTextToSize(value, factsW) as Array<string>
    pdf.text(lines, factsX, y)
    y += lines.length * 15 + 8
  }
  y = top + 8
  fact(
    healthy ? 'Result' : 'Possible condition (unconfirmed)',
    healthy ? 'No visible problems' : result.possible_condition_name,
  )
  if (result.animal_type)
    fact(
      'Species',
      result.animal_type.replace(/^\w/, (c) => c.toUpperCase()),
    )
  setText(BODY, 10)
  const meaning = pdf.splitTextToSize(
    result.what_this_might_mean,
    factsW,
  ) as Array<string>
  pdf.text(meaning, factsX, y)
  y += meaning.length * 14.5
  y = Math.max(y, photoBottom) + 12

  /* ── Sections ───────────────────────────────────────────────────────── */
  if (notes.trim()) {
    heading('What the owner noticed')
    paragraph(notes)
  }

  heading('What the photo shows')
  list(splitSentences(result.what_we_noticed))

  if (!healthy && result.how_serious_does_it_look.trim()) {
    heading('How serious it looks')
    paragraph(result.how_serious_does_it_look)
  }

  const homeCare = result.what_you_can_do_right_now
  const homeTitle = healthy ? 'Keep it up' : 'Advised at home until the visit'
  const watch = result.signs_to_watch_for
  if (homeCare.length && watch.length) {
    columns(
      {
        title: homeTitle,
        items: homeCare,
        marker: 'number',
      },
      { title: 'Signs to watch for', items: watch },
    )
  } else if (homeCare.length) {
    heading(homeTitle)
    list(homeCare, 'number')
  } else if (watch.length) {
    heading('Signs to watch for')
    list(watch)
  }

  if (result.emergency_signs?.length) {
    if (healthy) {
      heading('See a vet right away if you ever notice', MUTED)
      list(result.emergency_signs)
    } else {
      heading('Go to an emergency vet if', [200, 30, 30])
      list(result.emergency_signs)
    }
  }

  if (result.questions_for_vet?.length) {
    heading("Owner's questions for the vet")
    list(result.questions_for_vet, 'box')
  }

  // Space for the vet to write on a printed copy — only when it fits, so it
  // never pushes a near-empty second page.
  if (y + 96 <= H - FOOTER) {
    heading('Vet notes')
    pdf.setDrawColor(...RULE)
    for (let i = 1; i <= 3; i += 1) {
      pdf.line(M, y + i * 20 - 6, W - M, y + i * 20 - 6)
    }
    y += 64
  }

  /* ── Footer on every page ───────────────────────────────────────────── */
  const pages = pdf.getNumberOfPages()
  for (let p = 1; p <= pages; p += 1) {
    pdf.setPage(p)
    pdf.setDrawColor(...RULE)
    pdf.line(M, H - 40, W - M, H - 40)
    setText(MUTED, 7.5)
    pdf.text(
      'AI-generated from a photo and owner notes. Not a diagnosis. A licensed veterinarian should examine the pet.',
      M,
      H - 27,
    )
    pdf.text(`pawmedai.com  ·  Page ${p} of ${pages}`, W - M, H - 27, {
      align: 'right',
    })
  }

  return pdf.output('blob')
}

export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  // Some browsers start the download a tick after click().
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
