import {
  BeakerIcon,
  BookOpenIcon,
  CameraIcon,
  ClipboardDocumentListIcon,
  HomeIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline'
import {
  BeakerIcon as BeakerSolidIcon,
  BookOpenIcon as BookOpenSolidIcon,
  CameraIcon as CameraSolidIcon,
  ClipboardDocumentListIcon as ClipboardSolidIcon,
  HomeIcon as HomeSolidIcon,
  MapPinIcon as MapPinSolidIcon,
} from '@heroicons/react/24/solid'
import { PawPrint } from 'lucide-react'
import type { ComponentType } from 'react'

/**
 * Outline/solid icon pairs for navigation: a link shows the outline icon,
 * and the solid twin while it's the current page. Shared by every shell's
 * header so the whole site reads the same way.
 */

export type NavIcon = ComponentType<{ className?: string }>
export type NavIconPair = { icon: NavIcon; activeIcon: NavIcon }

/* Heroicons has no paw, so Lucide's is drawn at Heroicons' stroke weight
   and filled for its solid state. */
const PawOutline: NavIcon = ({ className }) => (
  <PawPrint className={className} strokeWidth={1.5} />
)
const PawSolid: NavIcon = ({ className }) => (
  <PawPrint className={className} strokeWidth={1.5} fill="currentColor" />
)

export const NAV_ICONS = {
  home: { icon: HomeIcon, activeIcon: HomeSolidIcon },
  checkup: { icon: CameraIcon, activeIcon: CameraSolidIcon },
  breed: { icon: PawOutline, activeIcon: PawSolid },
  vets: { icon: MapPinIcon, activeIcon: MapPinSolidIcon },
  animals: { icon: BookOpenIcon, activeIcon: BookOpenSolidIcon },
  cbc: { icon: BeakerIcon, activeIcon: BeakerSolidIcon },
  records: { icon: ClipboardDocumentListIcon, activeIcon: ClipboardSolidIcon },
} satisfies Record<string, NavIconPair>

/** True once the window has scrolled away from the very top. */
export { useScrolled } from './use-scrolled'
