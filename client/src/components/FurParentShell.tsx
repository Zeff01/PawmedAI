import * as React from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import {
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  PawPrint,
  Pencil,
  Share2,
  ShieldAlert,
  Siren,
  Zap,
} from 'lucide-react'
import { CameraIcon, HomeIcon, MapPinIcon } from '@heroicons/react/24/outline'
import {
  HomeIcon as HomeSolidIcon,
  MapPinIcon as MapPinSolidIcon,
  CameraIcon as CameraSolidIcon,
} from '@heroicons/react/24/solid'
import type { ComponentType } from 'react'

import { HelplineButton } from '@/features/fur-parent/components/EmergencyHelplineDialog'
import { EditProfileDialog } from '@/features/fur-parent/components/EditProfileDialog'
import { ShareRecordsDialog } from '@/features/fur-parent/components/ShareRecordsDialog'
import { useFurParentDashboard } from '@/features/fur-parent/hooks/usePetProfiles'
import { toast } from '@/components/ui/sonner'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { useLogout, useMe } from '@/hooks/useAuth'
import { useQuota } from '@/hooks/useQuota'
import { Button } from './ui/button'

type NavItem = {
  to: '/' | '/classify' | '/classify-breed' | '/nearby-vets'
  label: string
  short: string
  icon: ComponentType<{ className?: string }>
  /** The filled twin, shown while this link is the current page. */
  activeIcon: ComponentType<{ className?: string }>
}

/* Heroicons has no paw, so Lucide's is drawn at Heroicons' stroke weight and
   filled for its solid state. */
const PawOutlineIcon = ({ className }: { className?: string }) => (
  <PawPrint className={className} strokeWidth={1.5} />
)
const PawSolidIcon = ({ className }: { className?: string }) => (
  <PawPrint className={className} strokeWidth={1.5} fill="currentColor" />
)

const NAV: Array<NavItem> = [
  {
    to: '/',
    label: 'Home',
    short: 'Home',
    icon: HomeIcon,
    activeIcon: HomeSolidIcon,
  },
  {
    to: '/classify',
    label: 'AI Checkup',
    short: 'Checkup',
    icon: CameraIcon,
    activeIcon: CameraSolidIcon,
  },
  {
    to: '/classify-breed',
    label: 'Breed ID',
    short: 'Breed',
    icon: PawOutlineIcon,
    activeIcon: PawSolidIcon,
  },
  {
    to: '/nearby-vets',
    label: 'Nearby Vets',
    short: 'Vets',
    icon: MapPinIcon,
    activeIcon: MapPinSolidIcon,
  },
]

export const FP_CONTAINER = 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8'

/**
 * The two account actions, opened from wherever the width puts them.
 *
 * They live on the shell because it is the one component that renders at every
 * Fur Parent width: from `md` the welcome banner offers them, and on a phone
 * the banner hides its buttons so the account drawer carries them instead.
 * Holding the dialogs here means one implementation and one piece of state
 * rather than a copy per surface.
 *
 * Defaults to no-ops, so a section rendered outside the shell — a test, a
 * preview — still mounts instead of throwing.
 */
type FurParentActions = {
  editProfile: () => void
  shareRecords: () => void
}

const FurParentActionsContext = React.createContext<FurParentActions>({
  editProfile: () => {},
  shareRecords: () => {},
})

export function useFurParentActions() {
  return React.useContext(FurParentActionsContext)
}

/**
 * Mounted only while the sheet is open, so the dashboard query it reads is not
 * fired on `/classify` or `/nearby-vets`, where nothing shows it.
 */
function ShareRecordsSheet({
  ownerName,
  onOpenChange,
}: {
  ownerName: string
  onOpenChange: (open: boolean) => void
}) {
  const { data } = useFurParentDashboard()

  return (
    <ShareRecordsDialog
      open
      onOpenChange={onOpenChange}
      ownerName={ownerName}
      pets={data?.pets ?? []}
      wellnessByPet={data?.wellness ?? {}}
      onShared={(message) => toast.success(message)}
      onError={(message) =>
        toast.error(message, {
          description: 'Nothing was changed — please try again.',
        })
      }
    />
  )
}

export function FurParentShell({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const { data: me } = useMe()
  const { mutate: logout, isPending: logoutPending } = useLogout()
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const scrolled = useScrolled()
  const [editingProfile, setEditingProfile] = React.useState(false)
  const [sharing, setSharing] = React.useState(false)

  // Memoised: this is context, and a fresh object every render would re-render
  // every section that reads it.
  const actions = React.useMemo<FurParentActions>(
    () => ({
      editProfile: () => setEditingProfile(true),
      shareRecords: () => setSharing(true),
    }),
    [],
  )

  const firstName = me?.first_name.trim() || me?.username || 'there'

  React.useEffect(() => {
    setMenuOpen(false)
    setDrawerOpen(false)
  }, [location.pathname])

  React.useEffect(() => {
    document.documentElement.dataset.profile = 'fur-parent'
    return () => {
      delete document.documentElement.dataset.profile
    }
  }, [])

  const isActive = (to: NavItem['to']) =>
    location.pathname === to || location.pathname.startsWith(`${to}/`)

  return (
    <FurParentActionsContext.Provider value={actions}>
      <div className="flex min-h-screen flex-col bg-fp-canvas font-fp-sans text-slate-800 antialiased">
        {/* The border only appears once the page scrolls under the header. */}
        <header
          className={cn(
            'sticky top-0 z-40 border-b bg-white/95 backdrop-blur-md transition-colors duration-200',
            scrolled ? 'border-fp-border' : 'border-transparent',
          )}
        >
          <div
            className={cn(
              FP_CONTAINER,
              'flex items-center justify-between gap-4 py-3.5',
            )}
          >
            <div className="flex min-w-0 items-center gap-10 self-stretch">
              <Link
                to="/"
                className="group flex shrink-0 items-center gap-2.5"
                aria-label="Pawmed AI home"
              >
                <img
                  src="/images/pawmed-logo-green.png"
                  alt="PawMed AI"
                  width={1344}
                  height={257}
                  className="h-5 w-auto"
                />
              </Link>

              {/* Stretches through the header's padding so each link's underline
                lands on the header's bottom border. */}
              <nav
                className="-my-3.5 hidden items-stretch gap-2 self-stretch lg:flex"
                aria-label="Primary"
              >
                {NAV.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={isActive(item.to) ? 'page' : undefined}
                    className={cn(
                      "relative flex items-center gap-2 px-3 font-fp-display text-sm font-medium transition-colors after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full after:transition-colors after:content-['']",
                      isActive(item.to)
                        ? 'text-fp-brand-700 after:bg-fp-brand-600'
                        : 'text-slate-500 after:bg-transparent hover:text-fp-brand-700 hover:after:bg-fp-brand-200',
                    )}
                  >
                    {isActive(item.to) ? (
                      <item.activeIcon className="size-[18px] text-fp-brand-600" />
                    ) : (
                      <item.icon className="size-[18px]" />
                    )}
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <AllowanceChip />

              {/* A real menu anchored to the avatar, rather than a panel that
                pushed the page down the moment it opened. The phone gets the
                drawer below instead. */}
              <div className="hidden items-center md:flex">
                <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label="Account menu"
                      className="flex items-center gap-1 rounded-full p-1 pr-2 transition-colors hover:bg-fp-subtle focus-visible:ring-2 focus-visible:ring-fp-brand-500/40 focus-visible:outline-none"
                    >
                      <span className="flex size-8 items-center justify-center rounded-full bg-fp-brand-100 font-fp-display text-sm font-semibold text-fp-brand-700">
                        {firstName.slice(0, 1).toUpperCase()}
                      </span>
                      <ChevronDown
                        className={cn(
                          'size-3.5 text-slate-500 transition-transform',
                          menuOpen && 'rotate-180',
                        )}
                      />
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent>
                    <DropdownMenuLabel>
                      <span className="block text-xs font-bold text-slate-900">
                        Hello, {firstName}
                      </span>
                      <span className="block truncate text-[11px] text-slate-500">
                        {me?.email ?? firstName} · Fur Parent
                      </span>
                    </DropdownMenuLabel>

                    <QuotaMenuRow />

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                      disabled={logoutPending}
                      onSelect={() => logout()}
                    >
                      <LogOut className="text-slate-500" />
                      {logoutPending ? 'Signing out…' : 'Sign out'}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open menu"
                className="flex size-9 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100 md:hidden"
              >
                <Menu className="size-5" />
              </button>
            </div>
          </div>
        </header>

        <Drawer
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          direction="right"
        >
          <DrawerContent className="font-fp-sans md:hidden">
            <DrawerHeader className="pb-2 text-left">
              <DrawerTitle>Hello, {firstName}</DrawerTitle>
              <DrawerDescription>
                Signed in as {me?.email ?? firstName}
              </DrawerDescription>
            </DrawerHeader>

            <div className="flex flex-col gap-1 px-4 pb-8">
              {/* The banner drops these below `md`, so this is their only way in
                on a phone. */}
              <Button
                variant="ghost"
                type="button"
                onClick={() => {
                  setDrawerOpen(false)
                  actions.editProfile()
                }}
                className="h-auto w-full justify-start gap-2 px-3 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <Pencil className="size-4 text-slate-500" />
                Edit profile
              </Button>

              <Button
                variant="ghost"
                type="button"
                onClick={() => {
                  setDrawerOpen(false)
                  actions.shareRecords()
                }}
                className="h-auto w-full justify-start gap-2 px-3 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <Share2 className="size-4 text-slate-500" />
                Share records
              </Button>

              <HelplineButton variant="menu" label="Emergency help" />

              <button
                type="button"
                onClick={() => logout()}
                disabled={logoutPending}
                className="flex w-full items-center justify-start gap-2 rounded-md px-3 py-3 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                <LogOut className="size-4 text-slate-500" />
                {logoutPending ? 'Signing out…' : 'Sign out'}
              </button>
            </div>
          </DrawerContent>
        </Drawer>

        <main
          id="main-content"
          className="relative isolate flex-1 pb-10 lg:pb-0"
        >
          {children}
        </main>

        {/* Mirrors the header: plain white bar, a hairline border, and the
            current page marked by a solid icon and a line — on the top edge
            here, where the header has it on the bottom. */}
        <nav
          className="fixed inset-x-0 bottom-0 z-40 flex items-stretch border-t border-fp-border bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
          aria-label="Primary"
        >
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={isActive(item.to) ? 'page' : undefined}
              className={cn(
                "relative flex min-w-0 flex-1 flex-col items-center gap-1 pt-2.5 pb-2 font-fp-display text-[11px] font-medium transition-colors before:absolute before:inset-x-5 before:-top-px before:h-0.5 before:rounded-full before:transition-colors before:content-['']",
                isActive(item.to)
                  ? 'text-fp-brand-700 before:bg-fp-brand-600'
                  : 'text-slate-500 before:bg-transparent hover:text-fp-brand-700',
              )}
            >
              {isActive(item.to) ? (
                <item.activeIcon className="size-[22px] text-fp-brand-600" />
              ) : (
                <item.icon className="size-[22px]" />
              )}
              {item.short}
            </Link>
          ))}
        </nav>

        <FurParentFooter />

        <EditProfileDialog
          open={editingProfile}
          onOpenChange={setEditingProfile}
          firstName={me?.first_name ?? ''}
          lastName={me?.last_name ?? ''}
          onSaved={() => toast.success('Your profile was updated')}
        />

        {sharing ? (
          <ShareRecordsSheet ownerName={firstName} onOpenChange={setSharing} />
        ) : null}
      </div>
    </FurParentActionsContext.Provider>
  )
}

const FOOTER_LINKS: Array<{ to: NavItem['to']; label: string }> = [
  { to: '/classify', label: 'AI Checkup' },
  { to: '/classify-breed', label: 'Breed ID' },
  { to: '/nearby-vets', label: 'Nearby Vets' },
]

function FurParentFooter() {
  const { editProfile, shareRecords } = useFurParentActions()

  const linkClass =
    'text-[15px] text-emerald-100/80 transition-colors hover:text-lime-200 focus-visible:text-lime-200 focus-visible:outline-none'

  return (
    <footer className="relative mt-24 bg-fp-brand-700 pb-24 text-emerald-50 lg:pb-5">
      {/* A gentle wave where the page meets the footer. */}
      <svg
        aria-hidden
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        className="absolute inset-x-0 -top-[47px] h-12 w-full"
      >
        <path
          fill="var(--color-fp-brand-700)"
          d="M0 48h1440V20c-120 16-240 24-360 20S840 16 720 16 480 36 360 40 120 32 0 20z"
        />
      </svg>

      <div className={cn(FP_CONTAINER, 'flex flex-col gap-10 pt-8')}>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.5fr]">
          <div className="flex flex-col gap-3">
            <Link to="/" className="w-fit" aria-label="Pawmed AI home">
              {/* The brand logo, turned white for the dark footer; the paw is
                  cut out of the "P", so the green shows through it. */}
              <img
                src="/images/pawmed-logo-green.png"
                alt="PawMed AI"
                width={1344}
                height={257}
                className="h-7 w-auto brightness-0 invert"
              />
            </Link>
            <p className="max-w-xs text-base leading-relaxed text-emerald-100/80">
              Health records, reminders and AI checkups — built for loving fur
              parents.
            </p>
          </div>

          <nav aria-label="Explore" className="flex flex-col gap-3">
            <p className="font-fp-display text-base font-semibold text-white">
              Explore
            </p>
            <ul className="flex flex-col gap-3">
              {FOOTER_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-3">
            <p className="font-fp-display text-base font-semibold text-white">
              Your account
            </p>
            <ul className="flex flex-col gap-3">
              <li>
                <button
                  type="button"
                  onClick={editProfile}
                  className={linkClass}
                >
                  Edit profile
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={shareRecords}
                  className={linkClass}
                >
                  Share records
                </button>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10 ring-inset">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lime-200">
                <Siren className="size-5" />
              </span>
              <div>
                <p className="font-fp-display text-lg font-semibold text-white">
                  Pet emergency?
                </p>
                <p className="text-sm text-emerald-100/80">
                  Reach a vet helpline right now.
                </p>
              </div>
            </div>
            <HelplineButton variant="footer" label="Get emergency help" />
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10 ring-inset sm:flex-row sm:items-center sm:gap-4 sm:p-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lime-200">
            <ShieldAlert className="size-5" />
          </span>
          <p className="text-sm leading-relaxed text-emerald-100/75">
            <span className="font-semibold text-white">
              Pawmed AI supports your care — it isn’t a vet diagnosis.
            </span>{' '}
            If your pet has trouble breathing, a severe injury or may have
            swallowed something toxic, go to a vet clinic right away.
          </p>
        </div>

        <div className="-mt-5 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-4 text-sm text-emerald-100/70 sm:flex-row">
          <p>
            © {new Date().getFullYear()}{' '}
            <span className="font-semibold text-emerald-50">Pawmed.ai</span>
          </p>
          <nav aria-label="Legal" className="flex gap-5">
            <Link to="/about" className="hover:text-lime-200">
              About
            </Link>
            <Link to="/privacy" className="hover:text-lime-200">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-lime-200">
              Terms
            </Link>
          </nav>
          <p className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 font-medium text-emerald-50">
            Made with
            <Heart className="size-4 fill-lime-300 text-lime-300" />
            for every paw
          </p>
        </div>
      </div>
    </footer>
  )
}

/** True once the window has scrolled away from the very top. */
function useScrolled(threshold = 4) {
  const [scrolled, setScrolled] = React.useState(false)

  React.useEffect(() => {
    const update = () => setScrolled(window.scrollY > threshold)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [threshold])

  return scrolled
}

function AllowanceChip() {
  const { data: quota, isError } = useQuota()
  if (!quota || isError) return null

  const low = quota.remaining <= 1

  return (
    <span
      title={`${quota.remaining} of ${quota.limit} analyses left · shared across every AI feature`}
      aria-live="polite"
      aria-label={`${quota.remaining} of ${quota.limit} analyses left`}
      className={cn(
        'hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold sm:inline-flex',
        low ? 'bg-rose-50 text-rose-700' : 'bg-fp-subtle text-slate-700',
      )}
    >
      <Zap
        className={cn('size-3.5', low ? 'text-rose-500' : 'text-fp-brand-500')}
      />
      {quota.remaining} left
    </span>
  )
}

/** The allowance in full, with a meter — the header chip only says how many are left. */
function QuotaMenuRow() {
  const { data: quota, isError } = useQuota()
  if (!quota || isError) return null

  const low = quota.remaining <= 1
  const share = quota.limit > 0 ? quota.remaining / quota.limit : 0

  return (
    <>
      <DropdownMenuSeparator />
      <div className="px-2 py-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-slate-700">AI analyses</span>
          <span className="text-slate-500">
            {quota.remaining} of {quota.limit} left
          </span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-fp-subtle">
          <div
            className={cn(
              'h-full rounded-full',
              low ? 'bg-rose-400' : 'bg-fp-brand-500',
            )}
            style={{ width: `${Math.round(share * 100)}%` }}
          />
        </div>
        <p className="mt-1.5 text-[10px] text-slate-400">
          Shared across every AI feature
        </p>
      </div>
    </>
  )
}
