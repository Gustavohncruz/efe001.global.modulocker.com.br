import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  IconArrowsHorizontal,
  IconChevronLeft,
  IconChevronRight
} from '@tabler/icons-react'
import { twMerge } from 'tailwind-merge'
import { useTheme } from '@/theme'
import { IconButton } from './icon-button'

interface HorizontalScrollHintProps {
  children: ReactNode
  className?: string
  label?: string
  color?: string
  arrows?: boolean
  fadeColor?: string
  wheel?: boolean
}

const SCROLL_STEP = 0.8

const HorizontalScrollHint = ({
  children,
  className,
  label = 'Arraste para os lados',
  color,
  arrows = false,
  fadeColor,
  wheel = false
}: HorizontalScrollHintProps) => {
  const { theme } = useTheme()
  const scrollRef = useRef<HTMLDivElement>(null)

  const [isScrollable, setIsScrollable] = useState(false)
  const [hasScrolled, setHasScrolled] = useState(false)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const updateEdges = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const hidden = el.scrollWidth - el.clientWidth
    setIsScrollable(hidden > 1)
    setCanScrollLeft(el.scrollLeft > 1)
    setCanScrollRight(hidden - el.scrollLeft > 1)
  }, [])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    updateEdges()

    const handleScroll = () => {
      updateEdges()
      if (el.scrollLeft > 1) setHasScrolled(true)
    }

    el.addEventListener('scroll', handleScroll, { passive: true })

    const observer = new ResizeObserver(updateEdges)
    observer.observe(el)
    if (el.firstElementChild) observer.observe(el.firstElementChild)

    return () => {
      el.removeEventListener('scroll', handleScroll)
      observer.disconnect()
    }
  }, [updateEdges])

  useEffect(() => {
    const el = scrollRef.current
    if (!el || !wheel) return

    const handleWheel = (event: WheelEvent) => {
      if (event.deltaY === 0 || el.scrollWidth <= el.clientWidth) return
      event.preventDefault()
      el.scrollLeft += event.deltaY
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [wheel])

  /**
   * @param direction -1 rola para a esquerda, 1 para a direita
   */
  const scrollBy = (direction: -1 | 1) => {
    const el = scrollRef.current
    if (!el) return
    el.scrollBy({
      left: direction * el.clientWidth * SCROLL_STEP,
      behavior: 'smooth'
    })
  }

  const fade = fadeColor ?? theme.background.primary

  const edge = (side: 'left' | 'right') => (
    <div
      className={`absolute inset-y-0 flex w-12 items-center ${side === 'left' ? 'left-0 justify-start' : 'right-0 justify-end'}`}
      style={{
        background: `linear-gradient(to ${side === 'left' ? 'right' : 'left'}, ${fade} 30%, transparent)`
      }}
    >
      <IconButton
        aria-label={
          side === 'left' ? 'Rolar para a esquerda' : 'Rolar para a direita'
        }
        onClick={() => scrollBy(side === 'left' ? -1 : 1)}
      >
        {side === 'left' ? (
          <IconChevronLeft size={16} color={theme.text.primary} />
        ) : (
          <IconChevronRight size={16} color={theme.text.primary} />
        )}
      </IconButton>
    </div>
  )

  return (
    <div className="relative">
      <div ref={scrollRef} className={twMerge('overflow-x-auto', className)}>
        {children}
      </div>

      {arrows && canScrollLeft && edge('left')}
      {arrows && canScrollRight && edge('right')}

      {!arrows && isScrollable && !hasScrolled && (
        <div
          className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 animate-pulse items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium shadow-sm"
          style={{
            backgroundColor: theme.decoration.opacity,
            border: `1px solid ${theme.decoration.main}`,
            color: color ?? theme.text.primary
          }}
        >
          <IconArrowsHorizontal
            size={14}
            style={{ color: theme.decoration.main }}
          />
          <span>{label.toUpperCase()}</span>
        </div>
      )}
    </div>
  )
}

export { HorizontalScrollHint }
