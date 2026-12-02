import { Link } from '@tanstack/react-router'
import {
  EnvelopeIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldExclamationIcon,
} from '@heroicons/react/24/outline'
import { Facebook, Github, Instagram, Linkedin } from 'react-bootstrap-icons'

import { HelplineButton } from '@/features/fur-parent/components/EmergencyHelplineDialog'

const EXPLORE = [
  { to: '/classify', label: 'Classify Disease' },
  { to: '/classify-breed', label: 'Classify Breed' },
  { to: '/nearby-vets', label: 'Nearby Vets' },
  { to: '/animals', label: 'Animal Profiles' },
  { to: '/lifecycle', label: 'Release Notes' },
] as const

const COMPANY = [
  { to: '/about', label: 'About' },
  { to: '/privacy', label: 'Privacy' },
  { to: '/terms', label: 'Terms' },
] as const

const CONTACT = {
  email: 'pawmed.ai27@gmail.com',
  phone: '0977 344 0291',
  address: 'Cebu City, Philippines',
}

const SOCIAL = [
  {
    label: 'Facebook',
    url: 'https://www.facebook.com/Jan.dacallos',
    icon: Facebook,
  },
  {
    label: 'Instagram',
    url: 'https://www.instagram.com/codebilitydev/',
    icon: Instagram,
  },
  {
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/jan-phillip-dacallos-2a486b1a9/',
    icon: Linkedin,
  },
  { label: 'GitHub', url: 'https://github.com/jpdevdotcom', icon: Github },
]

const linkClass =
  'text-[15px] text-blue-100/80 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none'

/**
 * Footer for visitors. Same structure as the profile footers — wave, logo,
 * link columns, an emergency block and the disclaimer — in the site's blue.
 */
export function Footer() {
  return (
    <footer className="relative mt-24 bg-blue-900 pb-8 text-blue-50">
      <svg
        aria-hidden
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        className="absolute inset-x-0 -top-[47px] h-12 w-full"
      >
        <path
          className="fill-blue-900"
          d="M0 48h1440V20c-120 16-240 24-360 20S840 16 720 16 480 36 360 40 120 32 0 20z"
        />
      </svg>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.5fr]">
          <div className="flex flex-col gap-4">
            <Link to="/" className="w-fit" aria-label="Pawmed AI home">
              {/* The brand logo turned white; the paw is cut out of the "P",
                  so the blue shows through it. */}
              <img
                src="/images/pawmed-logo-blue.png"
                alt="PawMed AI"
                width={1344}
                height={257}
                className="h-7 w-auto brightness-0 invert"
              />
            </Link>
            <p className="max-w-xs text-base leading-relaxed text-blue-100/80">
              AI briefs from pet photos, breed identification and nearby vets —
              built for pet owners, students and veterinarians.
            </p>
            <div className="flex gap-2">
              {SOCIAL.map((social) => (
                <a
                  key={social.label}
                  href={social.url}
                  aria-label={social.label}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-blue-100 transition-colors hover:bg-white/20 hover:text-white"
                >
                  <social.icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Explore" className="flex flex-col gap-3">
            <p className="font-display text-base font-semibold text-white">
              Explore
            </p>
            <ul className="flex flex-col gap-3">
              {EXPLORE.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-3">
            <p className="font-display text-base font-semibold text-white">
              Contact
            </p>
            <ul className="flex flex-col gap-3 text-[15px] text-blue-100/80">
              <li className="flex items-center gap-2">
                <EnvelopeIcon className="h-4 w-4 shrink-0" />
                <a href={`mailto:${CONTACT.email}`} className={linkClass}>
                  {CONTACT.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <PhoneIcon className="h-4 w-4 shrink-0" />
                {CONTACT.phone}
              </li>
              <li className="flex items-center gap-2">
                <MapPinIcon className="h-4 w-4 shrink-0" />
                {CONTACT.address}
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10 ring-inset">
            <div>
              <p className="font-display text-lg font-semibold text-white">
                Pet emergency?
              </p>
              <p className="text-sm text-blue-100/80">
                Reach a vet helpline right now.
              </p>
            </div>
            <HelplineButton variant="footer" label="Get emergency help" />
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10 ring-inset sm:flex-row sm:items-center sm:gap-4 sm:p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-blue-100">
            <ShieldExclamationIcon className="h-5 w-5" />
          </span>
          <p className="text-sm leading-relaxed text-blue-100/75">
            <span className="font-semibold text-white">
              Pawmed AI provides AI-generated decision support for educational
              purposes. It is not a veterinary diagnosis.
            </span>{' '}
            Always consult a licensed veterinarian, and seek emergency care for
            urgent symptoms.
          </p>
        </div>

        <div className="-mt-5 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-4 text-sm text-blue-100/70 sm:flex-row">
          <p>
            © {new Date().getFullYear()}{' '}
            <span className="font-semibold text-blue-50">Pawmed AI</span>
          </p>
          <nav aria-label="Legal" className="flex gap-5">
            {COMPANY.map((link) => (
              <Link key={link.to} to={link.to} className="hover:text-white">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  )
}
