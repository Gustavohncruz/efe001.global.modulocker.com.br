import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FC
} from 'react'
import { createPortal } from 'react-dom'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import {
  IconBox,
  IconCopy,
  IconDeviceGamepad3,
  IconSettings
} from '@tabler/icons-react'
import { IconButton, OVERLAY_LAYERS } from '@/components/common'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import { useTheme } from '@/theme'
import { MODULOCKER_ROUTES } from '../../helpers'

interface SerialNumberActionsProps {
  serialNumber: string
  legacy?: boolean
}

const CLOSE_DELAY = 150
const GAP = 6
const MARGIN = 12

const SerialNumberActions: FC<SerialNumberActionsProps> = ({
  serialNumber,
  legacy = false
}) => {
  const routes = legacy ? MODULOCKER_ROUTES.legacy : MODULOCKER_ROUTES.new
  const { theme } = useTheme()
  const navigate = useNavigate()
  const origin = useCurrentPathWithFilters()

  const anchorRef = useRef<HTMLSpanElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const frame = useRef(0)

  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)
  const [placement, setPlacement] = useState({ left: 0, top: 0, up: false })

  const cancelClose = useCallback(() => clearTimeout(closeTimer.current), [])

  const close = useCallback(() => {
    cancelAnimationFrame(frame.current)
    setVisible(false)
  }, [])

  const show = useCallback(() => {
    cancelClose()
    setMounted(true)
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      frame.current = requestAnimationFrame(() => setVisible(true))
    })
  }, [cancelClose])

  const hide = useCallback(() => {
    cancelClose()
    closeTimer.current = setTimeout(close, CLOSE_DELAY)
  }, [cancelClose, close])

  useEffect(
    () => () => {
      cancelClose()
      cancelAnimationFrame(frame.current)
    },
    [cancelClose]
  )

  useEffect(() => {
    if (!visible) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('scroll', close, true)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('keydown', onKey)
    }
  }, [visible, close])

  useLayoutEffect(() => {
    if (!mounted || !anchorRef.current) return
    const anchor = anchorRef.current.getBoundingClientRect()
    const height = cardRef.current?.offsetHeight ?? 0
    const width = cardRef.current?.offsetWidth ?? 0

    const left = Math.max(
      MARGIN,
      Math.min(anchor.left, window.innerWidth - width - MARGIN)
    )
    const fitsBelow =
      window.innerHeight - anchor.bottom >= height + GAP + MARGIN
    const up = !fitsBelow && anchor.top >= height + GAP + MARGIN

    setPlacement({
      left,
      top: up ? anchor.top - height - GAP : anchor.bottom + GAP,
      up
    })
  }, [mounted])

  const copy = () => {
    navigator.clipboard
      .writeText(serialNumber)
      .then(() => toast.success('Serial copiado!'))
      .catch(() => toast.error('Não foi possível copiar o serial.'))
  }

  const go = (path: string, withOrigin = false) => {
    close()
    navigate(path, withOrigin ? { state: { from: origin } } : undefined)
  }

  return (
    <>
      <span
        ref={anchorRef}
        tabIndex={0}
        className="cursor-pointer rounded focus-visible:outline-0"
        style={{ color: visible ? theme.text.primary : undefined }}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        {serialNumber}
      </span>

      {mounted &&
        createPortal(
          <div
            ref={cardRef}
            role="tooltip"
            className={`fixed flex gap-1 rounded-xl border p-1.5 shadow-xl transition-[opacity,transform] duration-200 ease-out ${visible ? '' : 'pointer-events-none'}`}
            style={{
              zIndex: OVERLAY_LAYERS.popover,
              left: placement.left,
              top: placement.top,
              transformOrigin: placement.up ? 'bottom left' : 'top left',
              backgroundColor: theme.background.secondary,
              borderColor: theme.border.secondary,
              opacity: visible ? 1 : 0,
              transform: visible
                ? 'scale(1) translateY(0)'
                : `scale(0.95) translateY(${placement.up ? '6px' : '-6px'})`
            }}
            onMouseEnter={show}
            onMouseLeave={hide}
            onFocus={show}
            onBlur={hide}
            onTransitionEnd={(e) => {
              if (e.target === e.currentTarget && !visible) setMounted(false)
            }}
          >
            <IconButton
              title="Painel de Controle"
              aria-label="Painel de Controle"
              onClick={() =>
                go(`${routes.controlPanel}/${serialNumber}`, true)
              }
            >
              <IconSettings size={18} />
            </IconButton>
            <IconButton
              title={routes.commandsLabel}
              aria-label={routes.commandsLabel}
              onClick={() => go(`${routes.commands}/${serialNumber}`)}
            >
              <IconDeviceGamepad3 size={18} />
            </IconButton>
            <IconButton
              title="Modulockers"
              aria-label="Modulockers"
              onClick={() =>
                go(
                  `${routes.modulockers}?serialNumber%5Blike%5D=${encodeURIComponent(serialNumber)}`,
                  true
                )
              }
            >
              <IconBox size={18} />
            </IconButton>
            <IconButton
              title="Copiar serial"
              aria-label="Copiar serial"
              onClick={copy}
            >
              <IconCopy size={18} />
            </IconButton>
          </div>,
          document.body
        )}
    </>
  )
}

export { SerialNumberActions }
