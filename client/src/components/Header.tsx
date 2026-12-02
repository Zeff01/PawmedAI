import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline'
import { ArrowRightIcon } from '@heroicons/react/20/solid'
import { useEffect, useState } from 'react'

import { Button } from './ui/button'
import { AuthModal } from './AuthModal'
import { QuotaBadge } from './QuotaBadge'
import { NAV_ICONS } from './nav-icons'
import type { NavIconPair } from './nav-icons'
import { useScrolled } from './use-scrolled'
import { cn } from '@/lib/utils'
import { useLogout, useMe } from '@/hooks/useAuth'

type NavItem = NavIconPair & { to: string; label: string }

const NAV: NavItem[] = [
  { to: '/', label: 'Home', ...NAV_ICONS.home },
  { to: '/classify', label: 'Classify Disease', ...NAV_ICONS.checkup },
  { to: '/classify-breed', label: 'Classify Breed', ...NAV_ICONS.breed },
  { to: '/nearby-vets', label: 'Nearby Vets', ...NAV_ICONS.vets },
  { to: '/animals', label: 'Animals', ...NAV_ICONS.animals },
]

const PROFESSIONAL_NAV: NavItem[] = [
  { to: '/cbc-analyzer', label: 'CBC Analyzer', ...NAV_ICONS.cbc },
  { to: '/medical-log', label: 'Medical Log', ...NAV_ICONS.records },
]

/**
 * Header for visitors (and signed-in accounts that haven't picked a profile
 * yet). Same layout as the profile headers: logo with the nav beside it, the
 * current page marked by an underline and a solid icon, and a border that
 * only appears once the page scrolls under it.
 */
export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const scrolled = useScrolled()
  const { data: me } = useMe()
  const { mutate: logout, isPending: logoutPending } = useLogout()

  const items =
    me?.user_type === 'professional' ? [...NAV, ...PROFESSIONAL_NAV] : NAV

  const isActive = (to: string) =>
    to === '/'
      ? location.pathname === '/'
      : location.pathname === to || location.pathname.startsWith(`${to}/`)

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  const signOut = () => {
    setSigningOut(true)
    logout(undefined, {
      onSuccess: () => window.location.reload(),
      onError: () => setSigningOut(false),
    })
  }

  const startButton = (block = false) =>
    me ? (
      <Button
        asChild
        className={cn(
          'h-auto gap-1.5 rounded-full bg-blue-600 px-4 py-2 font-display text-sm font-medium text-white hover:bg-blue-700',
          block && 'w-full justify-center py-3',
        )}
      >
        <Link to="/classify">
          Start a checkup
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </Button>
    ) : (
      <AuthModal
        open={block ? undefined : authOpen}
        onOpenChange={block ? undefined : setAuthOpen}
        onAuthenticated={() => {
          setAuthOpen(false)
          navigate({ to: '/classify' })
        }}
        trigger={
          <Button
            type="button"
            className={cn(
              'h-auto gap-1.5 rounded-full bg-blue-600 px-4 py-2 font-display text-sm font-medium text-white hover:bg-blue-700',
              block && 'w-full justify-center py-3',
            )}
          >
            Sign in
            <ArrowRightIcon className="h-4 w-4" />
          </Button>
        }
      />
    )

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 border-b bg-white/95 backdrop-blur-md transition-colors duration-200',
          scrolled ? 'border-slate-200' : 'border-transparent',
        )}
      >
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-10 self-stretch">
            <Link to="/" className="shrink-0" aria-label="Pawmed AI home">
              <img
                src="/images/pawmed-logo-blue.png"
                alt="PawMed AI"
                width={1344}
                height={257}
                className="h-5 w-auto"
              />
            </Link>

            {/* Stretches through the header's padding so each underline lands
                on the header's bottom edge. */}
            <nav
              aria-label="Primary"
              className="-my-3.5 hidden items-stretch gap-1 self-stretch xl:flex"
            >
              {items.map((item) => {
                const active = isActive(item.to)
                const Icon = active ? item.activeIcon : item.icon
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      "relative flex items-center gap-2 px-3 font-display text-sm font-medium whitespace-nowrap transition-colors after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full after:transition-colors after:content-['']",
                      active
                        ? 'text-blue-700 after:bg-blue-600'
                        : 'text-slate-500 after:bg-transparent hover:text-blue-700 hover:after:bg-blue-200',
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-[18px] w-[18px]',
                        active && 'text-blue-600',
                      )}
                    />
                    {item.label}
                  </Link>
                )
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            {/* Same allowance whoever is looking: the endpoint answers with the
                signed-in rate or the free one for this visitor. */}
            <QuotaBadge withContext className="hidden sm:inline-block" />

            {me ? (
              <>
                <span className="hidden font-display text-sm font-medium text-slate-600 xl:block">
                  Hi, {me.first_name || me.username}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={signOut}
                  disabled={logoutPending}
                  className="hidden h-auto rounded-full px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 md:inline-flex"
                >
                  Sign out
                </Button>
              </>
            ) : null}

            <div className="hidden sm:block">{startButton()}</div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 xl:hidden"
            >
              <Bars3Icon className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {signingOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-slate-900/30" />
          <div className="relative flex w-full max-w-xs flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-6 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
            <p className="font-display text-base font-semibold text-slate-800">
              Signing you out…
            </p>
            <p className="text-xs text-slate-500">
              Please keep this window open.
            </p>
          </div>
        </div>
      )}

      {/* ── Mobile menu ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/30 xl:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="Mobile navigation"
        className={cn(
          'fixed right-0 top-0 z-50 flex h-full w-80 max-w-[85vw] flex-col border-l border-slate-200 bg-white transition-transform duration-300 ease-out xl:hidden',
          mobileOpen ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="flex items-center justify-between px-5 py-4">
          <img
            src="/images/pawmed-logo-blue.png"
            alt="PawMed AI"
            width={1344}
            height={257}
            className="h-5 w-auto"
          />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-2" aria-label="Mobile">
          <ul className="flex flex-col gap-1">
            {items.map((item) => {
              const active = isActive(item.to)
              const Icon = active ? item.activeIcon : item.icon
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-3 font-display text-base font-medium transition-colors',
                      active
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-5">
          <div className="flex justify-center">
            <QuotaBadge withContext />
          </div>
          {startButton(true)}
          {me && (
            <button
              type="button"
              onClick={signOut}
              disabled={logoutPending}
              className="rounded-full py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50"
            >
              Sign out
            </button>
          )}
        </div>
      </aside>
    </>
  )
}
