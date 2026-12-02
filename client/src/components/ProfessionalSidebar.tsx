import { Link, useLocation } from '@tanstack/react-router'
import { LogOut } from 'lucide-react'
import { Squares2X2Icon } from '@heroicons/react/24/solid'
import { Squares2X2Icon as GridOutline } from '@heroicons/react/24/outline'

import { PawIcon } from './custom/custom-icons'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from './ui/sidebar'
import { NAV_ICONS } from './nav-icons'
import type { NavIconPair } from './nav-icons'
import { cn } from '@/lib/utils'
import { useMe } from '@/hooks/useAuth'

type NavItem = NavIconPair & {
  to: string
  label: string
}

const DASHBOARD_ICONS: NavIconPair = {
  icon: GridOutline,
  activeIcon: Squares2X2Icon,
}

type NavGroup = {
  label: string
  items: Array<NavItem>
}

const navGroups: Array<NavGroup> = [
  {
    label: 'Overview',
    items: [{ to: '/', label: 'Dashboard', ...DASHBOARD_ICONS }],
  },
  {
    label: 'Diagnostics',
    items: [
      { to: '/classify', label: 'Classify Disease', ...NAV_ICONS.checkup },
      { to: '/classify-breed', label: 'Classify Breed', ...NAV_ICONS.breed },
      { to: '/cbc-analyzer', label: 'CBC Analyzer', ...NAV_ICONS.cbc },
    ],
  },
  {
    label: 'Practice',
    items: [
      { to: '/medical-log', label: 'Medical Log', ...NAV_ICONS.records },
      { to: '/nearby-vets', label: 'Nearby Vets', ...NAV_ICONS.vets },
      { to: '/animals', label: 'Animal Profiles', ...NAV_ICONS.animals },
    ],
  },
]

export function ProfessionalSidebar({
  onSignOut,
  signOutPending,
}: {
  onSignOut: () => void
  signOutPending: boolean
}) {
  const location = useLocation()
  const { data: me } = useMe()
  const { setOpenMobile, isMobile } = useSidebar()

  const isActivePath = (to: string) => {
    if (to === '/') return location.pathname === '/'
    return location.pathname === to || location.pathname.startsWith(to + '/')
  }

  const closeOnMobile = () => {
    if (isMobile) setOpenMobile(false)
  }

  const firstName = me?.first_name ?? ''
  const lastName = me?.last_name ?? ''
  const username = me?.username ?? ''

  const displayName =
    [firstName, lastName].filter(Boolean).join(' ') ||
    username ||
    'Veterinary Professional'

  const initials = (
    (firstName || username || 'V').charAt(0) + lastName.charAt(0)
  ).toUpperCase()

  return (
    <Sidebar collapsible="icon" className="border-slate-200">
      <SidebarHeader className="border-b border-slate-100 p-3">
        <Link
          to="/"
          onClick={closeOnMobile}
          className="flex items-center gap-3 rounded-lg px-1 py-1 transition-colors hover:bg-slate-50"
          aria-label="Pawmed AI home"
        >
          {/* The mark survives for the collapsed rail, where a wordmark
              has nowhere to go. */}
          <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white group-data-[collapsible=icon]:flex">
            <div className="rotate-20">
              <PawIcon />
            </div>
          </div>

          <div className="leading-tight group-data-[collapsible=icon]:hidden">
            <img
              src="/images/pawmed-logo-blue.png"
              alt="PawMed AI"
              width={1344}
              height={257}
              className="h-6 w-auto"
            />
            <p className="mt-1 text-xs font-medium text-slate-400">
              Professional workspace
            </p>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="py-1">
        {navGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = isActivePath(item.to)
                  const Icon = active ? item.activeIcon : item.icon

                  return (
                    <SidebarMenuItem key={item.to}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.label}
                        className={cn(
                          'relative h-10 rounded-lg font-display text-[14px] font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                          'data-[active=true]:bg-blue-50 data-[active=true]:text-blue-700',
                          // The sidebar's version of the header underline.
                          "before:absolute before:inset-y-2 before:-left-2 before:w-0.5 before:rounded-full before:content-[''] data-[active=true]:before:bg-blue-600 group-data-[collapsible=icon]:before:hidden",
                        )}
                      >
                        <Link to={item.to} onClick={closeOnMobile}>
                          <Icon
                            className={cn(
                              'size-[18px]!',
                              active ? 'text-blue-600' : 'text-slate-400',
                            )}
                          />
                          <span>{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarSeparator className="bg-slate-100" />

      <SidebarFooter className="p-3">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-2.5 py-2 group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 font-display text-xs font-semibold text-blue-700">
            {initials}
          </div>
          <div className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
            <p className="truncate font-display text-[13px] font-semibold text-slate-800">
              {displayName}
            </p>
            <p className="truncate text-[11px] font-medium text-slate-400">
              Veterinary Professional
            </p>
          </div>
        </div>

        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Sign out"
              disabled={signOutPending}
              onClick={onSignOut}
              className="h-9 text-[13.5px] font-medium text-slate-600 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="text-slate-400" />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
