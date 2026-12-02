import { useState, useMemo, type FC } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { IconChevronDown } from '@tabler/icons-react'
import { ModulockerLogo } from '@/components/modulocker-logo'
import { useTheme } from '@/theme'
import { useGetPendingLeasesSize } from '@/services/financial'
import type { NavList } from '../types'

const NavBar: FC<{ listItems: NavList[] }> = ({ listItems }) => {
  const { theme } = useTheme()
  const navItems = useMemo(() => listItems, [listItems])

  return (
    <nav
      className="min-w-70 h-screen shrink-0 sticky top-0 overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full"
      style={{
        backgroundColor: theme.background.secondary,
        scrollbarColor: `${theme.background.secondary} transparent`,
        scrollbarGutter: 'stable'
      }}
    >
      <div className="flex justify-center my-6">
        <ModulockerLogo />
      </div>

      <ul className="flex flex-col gap-1 pl-2">
        {navItems.length === 1 && navItems[0].children?.length ? (
          <NavChildren items={navItems[0].children} visible />
        ) : (
          navItems.map((item, key) => <NavItem key={key} item={item} />)
        )}
      </ul>
    </nav>
  )
}

const NavItem: FC<{ item: NavList }> = ({ item }) => {
  const { theme } = useTheme()
  const location = useLocation()

  const hasChildren = !!item.children?.length

  const isChildActive = hasChildren
    ? item.children!.some(
        (child) =>
          location.pathname === child.path ||
          location.pathname.startsWith(child.path + '/')
      )
    : false

  const isParentInUrl =
    hasChildren &&
    (location.pathname === item.path ||
      location.pathname.startsWith(item.path + '/'))

  const [isExpanded, setIsExpanded] = useState(isChildActive || isParentInUrl)

  const [prevPathname, setPrevPathname] = useState(location.pathname)
  if (location.pathname !== prevPathname) {
    setPrevPathname(location.pathname)
    if (isParentInUrl) {
      setIsExpanded(true)
    }
  }

  // const isActive = location.pathname === item.path

  const handleClick = () => {
    if (hasChildren) {
      setIsExpanded((prev) => !prev)
    }
  }

  // const activeStyles = {
  //   backgroundColor: `${theme.background.primary}`,
  //   color: theme.text.primary
  // }

  const defaultStyles = {
    color: theme.text.primary
  }

  if (hasChildren) {
    return (
      <li>
        <div
          onClick={handleClick}
          className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition-colors hover:bg-amber-600/10 cursor-pointer${isParentInUrl && !isChildActive ? ' bg-amber-600/10' : ''}`}
          style={
            isParentInUrl ? { color: theme.decoration.main } : defaultStyles
          }
        >
          {item.Icon && (
            <span className="w-3.5 h-3.5 shrink-0">{item.Icon}</span>
          )}
          <span className="text-sm">{item.name}</span>
          <IconChevronDown
            className="w-4 h-4 ml-auto shrink-0 transition-transform duration-300 opacity-60"
            style={{
              transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)'
            }}
          />
        </div>

        <div
          className="grid transition-[grid-template-rows,opacity] duration-300 ease-in-out"
          style={{
            gridTemplateRows: isExpanded ? '1fr' : '0fr',
            opacity: isExpanded ? 1 : 0
          }}
        >
          <div className="overflow-hidden">
            <ul className="flex flex-col gap-1 mt-1">
              <NavChildren items={item.children!} visible={isExpanded} />
            </ul>
          </div>
        </div>
      </li>
    )
  }

  return (
    <li>
      <div
        onClick={handleClick}
        className={`flex items-center gap-3  px-4 py-3 w-full rounded-lg transition-colors hover:bg-amber-600/10 cursor-pointer`}
        style={isParentInUrl ? { color: theme.decoration.main } : defaultStyles}
      >
        {item.Icon && <span className="w-3.5 h-3.5 shrink-0">{item.Icon}</span>}
        <span className="text-sm">{item.name}</span>
      </div>
    </li>
  )
}

const NavChildren: FC<{ items: NavList[]; visible: boolean }> = ({
  items,
  visible
}) => {
  const hasPendingLeases = items.some(
    (item) => item.badgeSource === 'pending-leases'
  )

  const { data: pendingLeasesData } = useGetPendingLeasesSize({
    enabled: visible && hasPendingLeases,
    revalidateOnFocus: true
  })

  const badgeOf = (item: NavList) =>
    item.badgeSource === 'pending-leases' && pendingLeasesData?.size
      ? String(pendingLeasesData.size)
      : undefined

  return items.map((item) => (
    <NavChildItem key={item.path} item={item} badge={badgeOf(item)} />
  ))
}

interface NavChildItemProps {
  item: NavList
  badge?: string
}

const NavChildItem: FC<NavChildItemProps> = ({ item, badge }) => {
  const { theme } = useTheme()
  const location = useLocation()
  const isActive =
    location.pathname === item.path ||
    location.pathname.startsWith(item.path + '/')

  const defaultStyles = {
    color: theme.text.primary
  }

  return (
    <li>
      <NavLink
        to={item.path}
        className={`flex items-center gap-3 pl-8 pr-4 py-2 rounded-lg transition-colors hover:bg-amber-600/10${isActive ? ' bg-amber-600/10' : ''}`}
        style={{
          fontWeight: '400',
          ...(isActive ? { color: theme.decoration.main } : defaultStyles)
        }}
      >
        <span
          className="w-0.75 h-0.75 rounded-full shrink-0"
          style={{
            backgroundColor: isActive
              ? theme.decoration.main
              : theme.background.secondary
          }}
        />
        <span className="text-sm">{item.name}</span>
        {badge && (
          <span
            className="ml-auto flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-xs font-medium shrink-0"
            style={{
              backgroundColor: theme.decoration.main,
              color: '#ffffff'
            }}
          >
            {badge}
          </span>
        )}
      </NavLink>
    </li>
  )
}

export { NavBar }
