import { useEffect, useRef, useState, type ReactNode } from 'react'
import { IconX } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { Overlay } from './overlay'

interface SideSheetProps {
  open: boolean
  title?: string
  subtitle?: string
  icon?: ReactNode
  size?: 'md' | 'lg' | 'full'
  children: ReactNode
  footer?: ReactNode
  onClose: () => void
}

const ANIMATION_MS = 300

const SIZES: Record<NonNullable<SideSheetProps['size']>, string> = {
  md: 'sm:max-w-md',
  lg: 'sm:max-w-2xl',
  full: 'sm:max-w-5xl'
}

const SideSheet = ({
  open,
  title,
  subtitle,
  icon,
  size = 'md',
  children,
  footer,
  onClose
}: SideSheetProps) => {
  const { theme } = useTheme()
  const [mounted, setMounted] = useState(open)
  const [visible, setVisible] = useState(false)
  const frameRef = useRef<number>(null)

  useEffect(() => {
    if (open) {
      const timeout = setTimeout(() => setMounted(true), 0)
      return () => clearTimeout(timeout)
    }

    const hideTimer = setTimeout(() => setVisible(false), 0)
    const unmountTimer = setTimeout(() => setMounted(false), ANIMATION_MS)

    return () => {
      clearTimeout(hideTimer)
      clearTimeout(unmountTimer)
    }
  }, [open])

  useEffect(() => {
    if (!mounted || !open) return

    const outer = requestAnimationFrame(() => {
      const inner = requestAnimationFrame(() => setVisible(true))
      frameRef.current = inner
    })
    frameRef.current = outer

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
    }
  }, [mounted, open])

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  return (
    <Overlay
      open={mounted}
      layer="sheet"
      className="items-stretch justify-end"
      backdropClassName="bg-black/50 transition-opacity duration-300"
      backdropStyle={{ opacity: visible ? 1 : 0 }}
      onBackdropClick={onClose}
    >
      <div
        className={`relative flex h-full w-full flex-col shadow-xl ${SIZES[size]}`}
        style={{
          backgroundColor: theme.background.secondary,
          transform: visible ? 'translateX(0)' : 'translateX(100%)',
          transition: `transform ${ANIMATION_MS}ms ease`
        }}
      >
        <div className="flex items-center gap-3 px-5 pt-5">
          {icon && (
            <span
              className="flex items-center justify-center rounded-lg p-2"
              style={{
                backgroundColor: theme.background.success,
                color: theme.text.secondary
              }}
            >
              {icon}
            </span>
          )}
          {(title || subtitle) && (
            <div className="flex min-w-0 flex-col">
              {title && (
                <h2
                  className="truncate text-lg font-semibold"
                  style={{ color: theme.text.primary }}
                >
                  {title}
                </h2>
              )}
              {subtitle && (
                <span
                  className="truncate text-xs"
                  style={{ color: theme.text.opacity }}
                >
                  {subtitle}
                </span>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            className="ml-auto cursor-pointer rounded-full border-none bg-transparent p-1 transition-colors hover:bg-black/5"
          >
            <IconX size={20} style={{ color: theme.text.opacity }} />
          </button>
        </div>

        <hr
          className="mx-5 my-4"
          style={{ borderColor: theme.border.secondary }}
        />

        <div className="flex-1 overflow-y-auto px-5 pb-5">{children}</div>

        {footer && (
          <div
            className="px-5 py-4"
            style={{ borderTop: `1px solid ${theme.border.secondary}` }}
          >
            {footer}
          </div>
        )}
      </div>
    </Overlay>
  )
}

export { SideSheet }
