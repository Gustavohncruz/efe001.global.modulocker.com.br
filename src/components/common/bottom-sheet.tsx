import { useEffect, useRef, useState, type ReactNode } from 'react'
import { IconX } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { useVisualViewport } from '@/hooks/useVisualViewport'
import { Overlay } from './overlay'

interface BottomSheetProps {
  open: boolean
  title?: string
  subtitle?: string
  icon?: ReactNode
  size?: 'md' | 'full'
  children: ReactNode
  footer?: ReactNode
  onClose: () => void
}

const ANIMATION_MS = 300

const BottomSheet = ({
  open,
  title,
  subtitle,
  icon,
  size = 'md',
  children,
  footer,
  onClose,
}: BottomSheetProps) => {
  const { theme } = useTheme()
  const [mounted, setMounted] = useState(open)
  const [visible, setVisible] = useState(false)
  const frameRef = useRef<number>(null)
  const { height: viewportHeight, keyboardInset } = useVisualViewport(mounted)
  const keyboardOpen = keyboardInset > 0

  // Monta ao abrir; ao fechar, anima para baixo antes de desmontar.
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

  // Após montar, aguarda o paint inicial (dois frames) e desliza de baixo para cima.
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

  return (
    <Overlay
      open={mounted}
      layer="sheet"
      className="items-end justify-center"
      backdropClassName="bg-black/50 transition-opacity duration-300"
      backdropStyle={{ opacity: visible ? 1 : 0 }}
      onBackdropClick={onClose}
    >
      <div
        className={`relative flex w-full flex-col rounded-t-2xl shadow-xl ${size === 'full' ? 'sm:max-w-6xl' : 'sm:max-w-lg'}`}
        style={{
          backgroundColor: theme.background.secondary,
          maxHeight: keyboardOpen ? `${viewportHeight}px` : '85vh',
          marginBottom: keyboardInset,
          transform: visible ? 'translateY(0)' : 'translateY(100%)',
          transition: `transform ${ANIMATION_MS}ms ease, margin-bottom 150ms ease`,
        }}
      >
        {/* Alça superior (grabber) */}
        <div className="flex justify-center pt-3">
          <span
            className="h-1.5 w-10 rounded-full"
            style={{ backgroundColor: theme.border.secondary }}
          />
        </div>

        <div className="flex items-center gap-3 px-5 pt-3">
          {icon && (
            <span
              className="flex items-center justify-center rounded-lg p-2"
              style={{
                backgroundColor: theme.background.success,
                color: theme.text.secondary,
              }}
            >
              {icon}
            </span>
          )}
          {(title || subtitle) && (
            <div className="flex flex-col">
              {title && (
                <h2
                  className="text-lg font-semibold"
                  style={{ color: theme.text.primary }}
                >
                  {title}
                </h2>
              )}
              {subtitle && (
                <span className="text-xs" style={{ color: theme.text.opacity }}>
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

        <div className="flex-1 overflow-y-auto px-5">{children}</div>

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

export { BottomSheet }
