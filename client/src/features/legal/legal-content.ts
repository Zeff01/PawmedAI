/**
 * Wording for /about, /privacy and /terms. Shared by the pages
 * (LegalPage.tsx) and the build-time prerender (scripts/prerender-routes.ts)
 * so what crawlers read and what visitors see stay identical. Plain data
 * only: the prerender runs in Node.
 *
 * Inline links use markdown form, `[label](/path)` or `[label](mailto:…)`;
 * both renderers turn them into real links.
 *
 * Everything here describes what the app actually does (checked against the
 * code on 2026-12-02). When the product changes — a new data processor, an
 * account-deletion button, paid plans — update this file and LAST_UPDATED.
 */

export const LAST_UPDATED = '2026-12-02'
export const CONTACT_EMAIL = 'pawmed.ai27@gmail.com'
export const OPERATOR = 'Jan Phillip Dacallos'
export const LOCATION = 'Cebu City, Philippines'

export type Block =
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }

export type Section = { id: string; heading: string; blocks: Block[] }

export type LegalDoc = {
  path: '/about' | '/privacy' | '/terms'
  heading: string
  intro: string
  /** Shown as "Last updated" on the legal documents. */
  dated: boolean
  sections: Section[]
}

const p = (text: string): Block => ({ type: 'p', text })
const ul = (...items: string[]): Block => ({ type: 'ul', items })

const EMAIL_LINK = `[${CONTACT_EMAIL}](mailto:${CONTACT_EMAIL})`

export const ABOUT: LegalDoc = {
  path: '/about',
  heading: 'About Pawmed AI',
  intro:
    'Pawmed AI turns photos of a pet’s visible health problems into structured, plain-language briefs, so the people caring for animals start from an organised summary.',
  dated: false,
  sections: [
    {
      id: 'what',
      heading: 'What Pawmed AI does',
      blocks: [
        p(
          'Upload a photo of a pet’s skin, eye or other visible problem and Pawmed AI describes what it sees, lists possible conditions to consider and suggests next steps to discuss with a veterinarian. It also identifies breeds from a photo, helps you find veterinary clinics near you, and keeps pet records for fur parents.',
        ),
        ul(
          '[Classify Disease](/classify): an AI brief from a photo.',
          '[Classify Breed](/classify-breed): a likely breed and profile from a photo.',
          '[Nearby Vets](/nearby-vets): clinics near you on a map.',
          '[Animal profiles](/animals): size, lifespan, diet and behavior for over 150 animals.',
        ),
      ],
    },
    {
      id: 'who-for',
      heading: 'Who it’s for',
      blocks: [
        ul(
          'Pet owners preparing for a vet visit or deciding how soon to go.',
          'Veterinary students practising how to work through possible diagnoses.',
          'Veterinary professionals who want a quick structured summary to start from.',
        ),
      ],
    },
    {
      id: 'who-we-are',
      heading: 'Who’s behind it',
      blocks: [
        p(
          `Pawmed AI is built and run by ${OPERATOR}, an independent developer based in ${LOCATION}. It is an independent project, not a veterinary practice.`,
        ),
      ],
    },
    {
      id: 'how-it-works',
      heading: 'How the AI works — and its limits',
      blocks: [
        p(
          'Pawmed AI uses Google’s Gemini AI model to read the photo and any notes you add, then formats the answer into a brief. A photo only shows the surface, so the brief lists possibilities rather than a diagnosis.',
        ),
        p(
          'No veterinarian currently reviews Pawmed AI’s results before you see them. Treat every brief as decision support, and have a licensed veterinarian examine your pet before acting on it. If your pet has trouble breathing, a severe injury or may have swallowed something toxic, go to a vet clinic right away.',
        ),
        p(
          'Pawmed AI is in beta: not every condition, breed or species is supported yet. The [release notes](/lifecycle) list what’s working and the known limitations.',
        ),
      ],
    },
    {
      id: 'cost',
      heading: 'What it costs',
      blocks: [
        p(
          'Pawmed AI is free. To keep it running for everyone, each account gets a limited number of AI analyses, which resets regularly.',
        ),
      ],
    },
    {
      id: 'contact',
      heading: 'Contact',
      blocks: [
        p(
          `Questions, feedback or a result that looked wrong? Email ${EMAIL_LINK}. See also our [Privacy Policy](/privacy) and [Terms of Use](/terms).`,
        ),
      ],
    },
  ],
}

export const PRIVACY: LegalDoc = {
  path: '/privacy',
  heading: 'Privacy Policy',
  intro: `This policy explains what personal information Pawmed AI collects, why, who it is shared with, and the choices you have. Pawmed AI is operated by ${OPERATOR} in ${LOCATION}, who is responsible for your information under the Philippine Data Privacy Act of 2012.`,
  dated: true,
  sections: [
    {
      id: 'collect',
      heading: 'What we collect',
      blocks: [
        ul(
          'Account details: when you sign in with Google or GitHub we receive your name, email address and profile photo from that provider, and you choose an account type (pet owner, veterinary student or veterinary professional).',
          'Photos and notes you submit for an AI checkup, breed identification or blood-count analysis.',
          'Pet records you add: pets, weights, vaccinations, medications, appointments, documents and photos.',
          'Results and feedback: what the AI answered, and any rating, correction or follow-up you give us.',
          'Your location, only when you use Nearby Vets and allow it in your browser, or when you type an address to search.',
          'Notification settings: if you turn on notifications, a technical address your browser gives us for sending them.',
          'Usage information: pages visited, the device and browser used, and similar analytics collected by Google Analytics using cookies.',
        ),
      ],
    },
    {
      id: 'use',
      heading: 'How we use it',
      blocks: [
        ul(
          'To run the service: sign you in, analyse what you submit, keep your pet records and show nearby clinics.',
          'To keep it fair and free: counting AI analyses per account and preventing abuse.',
          'To improve accuracy: we look at the AI’s answers alongside the feedback you choose to give.',
          'To send reminders you asked for, such as a follow-up after a vet visit.',
          'To understand how the site is used, through aggregate analytics.',
        ),
        p('We do not sell your personal information.'),
      ],
    },
    {
      id: 'photos',
      heading: 'Your photos',
      blocks: [
        p(
          'Photos you submit are uploaded through our file-handling provider, Uploadcare, and sent to Google’s Gemini AI to produce your brief. We keep a record of the result — for example the condition suggested and how confident the AI was — but not the photo itself, unless you choose to share it with your feedback.',
        ),
        p(
          'Photos and documents you add to a pet’s profile are stored so you can see them later, until you delete them.',
        ),
      ],
    },
    {
      id: 'share',
      heading: 'Who we share it with',
      blocks: [
        p(
          'We use these service providers to run Pawmed AI. Each receives only what it needs for its part:',
        ),
        ul(
          'Supabase: sign-in and account management.',
          'Google and GitHub: if you sign in with them.',
          'Google (Gemini): analysing photos and notes to produce briefs.',
          'Uploadcare: uploading and storing photos and documents.',
          'Mapbox: maps, address search and directions on Nearby Vets.',
          'Google Analytics: website usage statistics.',
          'Render and Cloudflare: hosting the application and website.',
        ),
        p(
          'These providers may process information outside the Philippines. We may also disclose information when the law requires it.',
        ),
      ],
    },
    {
      id: 'retention',
      heading: 'How long we keep it',
      blocks: [
        p(
          'We keep your account and pet records while your account exists. You can delete individual pets and records in the app at any time. To delete your whole account and its data, email us and we will do it within 30 days. Analytics data is kept according to Google Analytics’ retention settings.',
        ),
      ],
    },
    {
      id: 'rights',
      heading: 'Your rights',
      blocks: [
        p(
          'Under the Data Privacy Act you can ask to access, correct or delete your personal information, object to its processing, or get a copy of it. Email us to make a request. If you are not satisfied with our response, you can complain to the National Privacy Commission of the Philippines.',
        ),
        p(
          'You can also block or delete cookies in your browser, which stops Google Analytics from recognising you.',
        ),
      ],
    },
    {
      id: 'children',
      heading: 'Children',
      blocks: [
        p(
          'Pawmed AI accounts are for people aged 18 and over. We do not knowingly collect information from anyone younger; if you believe we have, email us and we will delete it.',
        ),
      ],
    },
    {
      id: 'security',
      heading: 'Security',
      blocks: [
        p(
          'We use encrypted connections and limit who can access your information, but no online service is completely secure. Please don’t upload photos or notes containing other people’s personal details.',
        ),
      ],
    },
    {
      id: 'changes',
      heading: 'Changes and contact',
      blocks: [
        p(
          `We will update this page when our practices change and show the new date at the top. Questions or requests: ${EMAIL_LINK}.`,
        ),
      ],
    },
  ],
}

export const TERMS: LegalDoc = {
  path: '/terms',
  heading: 'Terms of Use',
  intro: `These terms apply when you use Pawmed AI, operated by ${OPERATOR} in ${LOCATION}. By using the site or creating an account, you agree to them.`,
  dated: true,
  sections: [
    {
      id: 'not-advice',
      heading: 'Not veterinary advice',
      blocks: [
        p(
          'Pawmed AI provides AI-generated decision support for educational purposes. It is not a veterinary diagnosis or treatment plan, and no veterinarian reviews its results. Always consult a licensed veterinarian before acting on a brief. If your pet has trouble breathing, a severe injury or may have swallowed something toxic, go to a vet clinic right away instead of using the app.',
        ),
      ],
    },
    {
      id: 'eligibility',
      heading: 'Who can use it',
      blocks: [
        p(
          'You must be 18 or older to create an account. Younger people may use Pawmed AI only with a parent or guardian who holds the account.',
        ),
      ],
    },
    {
      id: 'service',
      heading: 'The service',
      blocks: [
        p(
          'Pawmed AI is free. Each account gets a limited number of AI analyses, which resets regularly. The service is in beta: features may change, be paused or be removed, and data in it may occasionally be reset during updates.',
        ),
      ],
    },
    {
      id: 'account',
      heading: 'Your account',
      blocks: [
        p(
          'You sign in with Google or GitHub. Keep that account secure, and tell us if you think someone else has used yours. You are responsible for what happens under your account.',
        ),
      ],
    },
    {
      id: 'content',
      heading: 'What you upload',
      blocks: [
        p(
          'You keep ownership of the photos, notes and records you add. You allow us to store and process them to provide the service, as described in our [Privacy Policy](/privacy). Only upload material you have the right to share, and don’t upload images of people or anyone else’s private information.',
        ),
      ],
    },
    {
      id: 'acceptable-use',
      heading: 'Acceptable use',
      blocks: [
        p('Please don’t:'),
        ul(
          'Use Pawmed AI for anything unlawful, or to harm animals or people.',
          'Upload content that is abusive, explicit or not related to animal health.',
          'Try to get around the analysis limit, disrupt the service, or access other people’s data.',
          'Copy the service, or scrape or resell its content at scale.',
        ),
      ],
    },
    {
      id: 'accuracy',
      heading: 'Accuracy and availability',
      blocks: [
        p(
          'AI results can be incomplete or wrong, and clinic details on Nearby Vets come from third-party map data that may be out of date. Pawmed AI is provided “as is”, without warranties of any kind, and may sometimes be unavailable.',
        ),
      ],
    },
    {
      id: 'liability',
      heading: 'Limitation of liability',
      blocks: [
        p(
          'To the extent the law allows, the operator is not liable for any loss or harm — including to your pet’s health — that results from relying on Pawmed AI’s results or from the service being unavailable.',
        ),
      ],
    },
    {
      id: 'ip',
      heading: 'Our content',
      blocks: [
        p(
          'The Pawmed AI name, logo, design and software belong to the operator. You may share briefs you generate, but not present the service as your own.',
        ),
      ],
    },
    {
      id: 'ending',
      heading: 'Ending your use',
      blocks: [
        p(
          'You can stop using Pawmed AI at any time and ask us to delete your account. We may suspend accounts that break these terms.',
        ),
      ],
    },
    {
      id: 'law',
      heading: 'Governing law',
      blocks: [
        p(
          'These terms are governed by the laws of the Philippines. Disputes will be handled by the courts of Cebu City, unless the law gives you the right to use another court.',
        ),
      ],
    },
    {
      id: 'changes',
      heading: 'Changes and contact',
      blocks: [
        p(
          `We may update these terms and will show the new date at the top; continuing to use Pawmed AI means you accept them. Questions: ${EMAIL_LINK}.`,
        ),
      ],
    },
  ],
}

/** `[label](href)` → segments, for both the React and the static renderer. */
export function splitLinks(
  text: string,
): Array<{ text: string; href?: string }> {
  const parts: Array<{ text: string; href?: string }> = []
  const re = /\[([^\]]+)\]\(([^)]+)\)/g
  let last = 0
  for (const match of text.matchAll(re)) {
    const index = match.index
    if (index > last) parts.push({ text: text.slice(last, index) })
    parts.push({ text: match[1], href: match[2] })
    last = index + match[0].length
  }
  if (last < text.length) parts.push({ text: text.slice(last) })
  return parts
}

export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ]
  return `${day} ${months[month - 1]} ${year}`
}
