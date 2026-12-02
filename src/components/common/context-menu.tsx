/* eslint-disable react-hooks/set-state-in-effect */

import {
  createContext,
  type FC,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { OVERLAY_LAYERS } from './overlay'
import { useTheme } from '@/theme'

const ContextMenuCloseContext = createContext<(() => void) | null>(null)

interface ContextMenuProps {
  isOpen: boolean
  onClose: () => void
  containerRef: RefObject<HTMLDivElement | null>
  children?: ReactNode
  size?: 'sm' | 'md' | 'lg'
}

const ContextMenu: FC<ContextMenuProps> = ({
  isOpen,
  onClose,
  containerRef,
  children,
  size = 'sm',
}) => {
  const { theme } = useTheme()
  const menuRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const [align, setAlign] = useState<'left' | 'right'>('right')
  const [direction, setDirection] = useState<'down' | 'up'>('down')

  const calculatePosition = useCallback(() => {
    if (!containerRef.current || !menuRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const menuHeight = menuRef.current.offsetHeight
    const menuWidth = menuRef.current.offsetWidth
    const spaceBelow = window.innerHeight - rect.bottom
    const spaceAbove = rect.top
    const openUpward =
      menuHeight + 8 > spaceBelow && spaceAbove > spaceBelow
    const top = openUpward ? rect.top - menuHeight - 8 : rect.bottom + 8

    const fitsRightAligned = rect.right - menuWidth >= 8
    const fitsLeftAligned = rect.left + menuWidth <= window.innerWidth - 8
    const alignRight = fitsRightAligned || !fitsLeftAligned

    const preferredLeft = alignRight ? rect.right - menuWidth : rect.left
    const maxLeft = window.innerWidth - menuWidth - 8
    const left = Math.max(8, Math.min(preferredLeft, maxLeft))

    setDirection(openUpward ? 'up' : 'down')
    setAlign(alignRight ? 'right' : 'left')
    setPos({ top: Math.max(8, top), left })
  }, [containerRef])

  useEffect(() => {
    if (isOpen) setMounted(true)
    else setVisible(false)
  }, [isOpen])

  useLayoutEffect(() => {
    if (!isOpen || !mounted) return
    calculatePosition()
    const frame = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(frame)
  }, [isOpen, mounted, calculatePosition])

  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node) &&
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        onClose()
      }
    }

    const handleScroll = (event: Event) => {
      if (menuRef.current?.contains(event.target as Node)) return
      onClose()
    }

    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('scroll', handleScroll, true)
    window.addEventListener('resize', calculatePosition)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('scroll', handleScroll, true)
      window.removeEventListener('resize', calculatePosition)
    }
  }, [isOpen, onClose, containerRef, calculatePosition])

  if (!mounted) return null

  return createPortal(
    <div
      ref={menuRef}
      className={`fixed w-max rounded-xl py-2 shadow-lg transition-[opacity,transform] duration-200 ease-out ${direction === 'up' ? 'origin-bottom' : 'origin-top'} ${align === 'left' ? 'origin-left' : 'origin-right'} ${size === 'sm' ? 'min-w-[min(10rem,calc(100vw-1rem))] max-w-[min(15rem,calc(100vw-1rem))]' : size === 'md' ? 'min-w-[min(18rem,calc(100vw-1rem))] max-w-[min(27rem,calc(100vw-1rem))]' : 'min-w-[min(24rem,calc(100vw-1rem))] max-w-[min(36rem,calc(100vw-1rem))]'}`}
      style={{
        top: pos.top,
        left: pos.left,
        zIndex: OVERLAY_LAYERS.popover,
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary,
        borderWidth: 1,
        opacity: visible ? 1 : 0,
        transform: visible
          ? 'scaleY(1) translateY(0)'
          : `scaleY(0.6) translateY(${direction === 'up' ? '8px' : '-8px'})`,
      }}
      onTransitionEnd={() => {
        if (!isOpen) setMounted(false)
      }}
    >
      <ContextMenuCloseContext.Provider value={onClose}>
        {children}
      </ContextMenuCloseContext.Provider>
    </div>,
    document.body,
  )
}

const IconMenuList: FC<{
  list: {
    Icon: ReactNode
    label: string
    path?: string
    fn?: () => void
  }[]
}> = ({ list }) => {
  const { theme } = useTheme()
  const closeMenu = useContext(ContextMenuCloseContext)

  return list.map((item, key) => (
    <div
      key={key}
      className="flex items-center gap-3 w-full px-4 py-1 my-0.5 transition-colors hover:bg-amber-600/10 cursor-pointer"
      style={{ color: theme.text.primary }}
      onClick={() => {
        item.fn?.()
        closeMenu?.()
      }}
    >
      <span className="w-3.5 h-3.5 shrink-0">{item.Icon}</span>
      <span className="text-sm">{item.label}</span>
    </div>
  ))
}

export { ContextMenu, IconMenuList }
