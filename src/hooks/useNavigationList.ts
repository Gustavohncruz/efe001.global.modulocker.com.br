import { createElement, type JSX, type ComponentType } from 'react'
import { appDataStore } from '../store'
import type { ILoginPage } from '@/pages/authentication/types'
import {
  IconBuildings,
  IconDeviceDesktop,
  IconLockAccess,
  IconCloudDownload,
  IconBolt,
  IconHeadset,
  IconLuggage,
  IconReportMoney,
  IconRouter,
  IconBrandDropbox,
  IconLayoutDashboard,
  IconTool,
  IconLayoutGridRemove,
  IconBraces,
  IconAppWindow,
  IconWreckingBall,
  IconArrowsExchange,
  IconBrandWhatsapp,
  IconHomeStats,
  IconSettings,
  type IconProps
} from '@tabler/icons-react'

const ICON_MAP: Record<string, ComponentType<IconProps>> = {
  condominiums: IconBuildings,
  profile: IconLockAccess,
  update: IconCloudDownload,
  voltstation: IconBolt,
  support: IconHeadset,
  gvoffline: IconLuggage,
  financial: IconReportMoney,
  legacy: IconBrandDropbox,
  dashboards: IconLayoutDashboard,
  template: IconTool,
  modulockers: IconLayoutGridRemove,
  'guarda-volumes': IconLuggage,
  logs: IconBraces,
  system: IconAppWindow,
  fabricacao: IconWreckingBall,
  migrations: IconArrowsExchange,
  whatsapp: IconBrandWhatsapp,
  mlsw: IconHomeStats,
  'network-devices': IconRouter,
  ambiente: IconSettings,
  emuladores: IconDeviceDesktop
}

const createIcon = (path: string): JSX.Element | undefined => {
  const IconComponent = ICON_MAP[path]
  return IconComponent ? createElement(IconComponent, { size: 15 }) : undefined
}

const MARKERS = {
  CHILD: '#',
  EXCLUDE: '!',
  WORD_SEPARATOR: '_'
} as const

const EXCLUDED_PATHS = ['login'] as const

interface INavItem {
  name: string
  path: string
  badgeSource?: BadgeSource
}

const PENDING_LEASES_ENDPOINT = 'GET$contract/pending/size'

const PENDING_LEASES_BADGE = 'pending-leases'

export type BadgeSource = typeof PENDING_LEASES_BADGE

interface INavParent extends INavItem {
  Icon: JSX.Element
  children: INavItem[]
}

interface INavChild extends INavItem {
  Icon: JSX.Element
  children?: never
}

type NavListItem = INavParent | INavChild

const capitalizeWord = (word: string): string =>
  word.charAt(0).toUpperCase() + word.slice(1)

const removeChildMarker = (name: string): string =>
  name.includes(MARKERS.CHILD) ? name.split(MARKERS.CHILD)[1] : name

const nameFormatter = (menuName: string): string => {
  if (!menuName) return menuName

  const cleanName = removeChildMarker(menuName)
  const words = cleanName.split(MARKERS.WORD_SEPARATOR)

  return words.map(capitalizeWord).join(' ')
}

const parentPath = (path: string): string => path.split(MARKERS.CHILD)[0]

const isChild = (page: ILoginPage): boolean =>
  page.name.includes(MARKERS.CHILD) && !page.name.includes(MARKERS.EXCLUDE)

const isParent = (page: ILoginPage): boolean =>
  !page.name.includes(MARKERS.CHILD) &&
  !EXCLUDED_PATHS.some((excluded) => page.name.includes(excluded))

const childItemContructor = (
  child: ILoginPage,
  hasPendingLeasesEndpoint: boolean
): INavItem => {
  return {
    name: nameFormatter(child.name.split(MARKERS.CHILD)[1]),
    path: `/${child.path.includes('#') ? child.path.split('#')[0] : child.path}`,
    ...(child.path.includes(PENDING_LEASES_BADGE) &&
      hasPendingLeasesEndpoint && { badgeSource: PENDING_LEASES_BADGE })
  }
}

const navItemConstructor = (
  page: ILoginPage,
  children: INavItem[]
): NavListItem => {
  const Icon = createIcon(page.path)
  const item = {
    name: nameFormatter(page.name),
    path: `/${page.path}`,
    Icon
  }

  return children.length > 0
    ? ({ ...item, children } as unknown as INavParent)
    : ({ ...item } as unknown as INavChild)
}

export const useNavigationList = () => {
  const pages = appDataStore((state) => state.pages)
  const endpoints = appDataStore((state) => state.endpoints)

  const hasPendingLeasesEndpoint =
    endpoints?.includes(PENDING_LEASES_ENDPOINT) ?? false

  const handleNavList = (): NavListItem[] => {
    if (!pages?.length) return []

    const child = pages.filter(isChild)
    const parent = pages.filter(isParent)

    return parent
      .map((parentPage) => {
        const children = child
          .filter((child) =>
            parentPath(child.path.split('/')[0]).includes(parentPage.path)
          )
          .map((child) => childItemContructor(child, hasPendingLeasesEndpoint))
          .sort((a, b) => a.name.localeCompare(b.name))

        return navItemConstructor(parentPage, children)
      })
      .sort((a, b) => a.name.localeCompare(b.name))
  }

  return {
    handleNavList
  }
}
