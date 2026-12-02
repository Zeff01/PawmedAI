import { Link } from '@tanstack/react-router'
import { PawIcon } from './custom/custom-icons'
import {
  Facebook,
  Github,
  Instagram,
  Linkedin,
  Envelope,
  Phone,
  GeoAlt,
} from 'react-bootstrap-icons'
import '../styles.css'

const navLinks = [
  { to: '/classify', label: 'Classify Disease' },
  { to: '/classify-breed', label: 'Classify Breed' },
  { to: '/nearby-vets', label: 'Nearby Vets' },
  { to: '/animals', label: 'Animal Profiles' },
  { to: '/lifecycle', label: 'Release Notes' },
] as const

const legalLinks = [
  { to: '/about', label: 'About' },
  { to: '/privacy', label: 'Privacy' },
  { to: '/terms', label: 'Terms' },
] as const

const contactInfo = {
  email: 'pawmed.ai27@gmail.com',
  phone: '0977 344 0291',
  address: 'Cebu City, Philippines',
}

const socialMediaLinks = [
  {
    platform: 'Facebook',
    url: 'https://www.facebook.com/Jan.dacallos',
    icon: Facebook,
  },
  {
    platform: 'Instagram',
    url: 'https://www.instagram.com/codebilitydev/',
    icon: Instagram,
  },
  {
    platform: 'LinkedIn',
    url: 'https://www.linkedin.com/in/jan-phillip-dacallos-2a486b1a9/',
    icon: Linkedin,
  },
  { platform: 'Github', url: 'https://github.com/jpdevdotcom', icon: Github },
]

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50/50">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-4 lg:gap-8">
          {/* Brand Section */}
          <div className="flex flex-col gap-6">
            <Link
              to="/"
              className="flex items-center gap-3"
              aria-label="Pawmed AI home"
            >
              <img
                src="/images/pawmed-logo-blue.png"
                alt="PawMed AI"
                width={1344}
                height={257}
                className="h-6 w-auto"
              />
            </Link>
            <div className="flex items-center gap-4">
              {socialMediaLinks.map((social) => {
                const IconComponent = social.icon
                return (
                  <a
                    key={social.platform}
                    href={social.url}
                    aria-label={social.platform}
                    className="rounded-full bg-white p-2 text-slate-400 shadow-sm ring-1 ring-slate-200 hover:text-blue-600 hover:ring-blue-600 transition-all"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <IconComponent size={18} />
                  </a>
                )
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col gap-6">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest">
              Services
            </h3>
            <ul className="space-y-4">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-slate-600 hover:text-blue-600 transition-colors font-medium flex items-center gap-2 group"
                  >
                    <span className="h-px w-0 bg-blue-600 transition-all group-hover:w-4"></span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest mb-6">
              Contact Us
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start gap-3 group">
                <Envelope
                  className="mt-1 text-blue-600 flex-shrink-0"
                  size={18}
                />
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase">
                    Email
                  </p>
                  <p className="text-sm text-slate-600 font-medium transition-colors">
                    {contactInfo.email}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <GeoAlt
                  className="mt-1 text-blue-600 flex-shrink-0"
                  size={18}
                />
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase">
                    Location
                  </p>
                  <p className="text-sm text-slate-600 font-medium leading-relaxed">
                    {contactInfo.address}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 group">
                <Phone className="mt-1 text-blue-600 flex-shrink-0" size={18} />
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase">
                    Phone
                  </p>
                  <p className="text-sm text-slate-600 font-medium transition-colors">
                    {contactInfo.phone}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Shown on every public page: the product gives health guidance, so
            what it is (and isn't) belongs next to every route to it. */}
        <p className="mt-12 border-t border-slate-200 pt-6 text-xs leading-relaxed text-slate-500">
          <span className="font-semibold text-slate-700">
            Pawmed AI provides AI-generated decision support for educational
            purposes. It is not a veterinary diagnosis.
          </span>{' '}
          Always consult a licensed veterinarian, and seek emergency care for
          urgent symptoms.
        </p>

        <div className="mt-4 flex flex-col gap-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Pawmed AI</p>
          <nav aria-label="Legal" className="flex gap-5">
            {legalLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="font-medium text-slate-600 hover:text-blue-600"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  )
}
