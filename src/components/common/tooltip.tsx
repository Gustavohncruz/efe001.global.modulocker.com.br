import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FC,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import classNames from 'classnames'
import { OVERLAY_LAYERS } from './overlay'
import { useTheme } from '@/theme'

type TooltipDirection = 'top' | 'bottom' | 'left' | 'right'

interface TooltipProps {
  text: ReactNode
  children: ReactNode
  direction?: TooltipDirection
  disabled?: boolean
  className?: string
}

// Distância entre o gatilho e o balão.
const GAP = 8

// Posição (fixed) do balão a partir do retângulo do gatilho. Como usamos portal
// para o body, escapamos de qualquer container com overflow (ex.: a área
// rolável da tabela), que antes recortava/escondia o tooltip.
const positionFor = (
  rect: DOMRect,
  direction: TooltipDirection,
): CSSProperties => {
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + rect.height / 2
  switch (direction) {
    case 'top':
      return { top: rect.top - GAP, left: centerX, transform: 'translate(-50%, -100%)' }
    case 'left':
      return { top: centerY, left: rect.left - GAP, transform: 'translate(-100%, -50%)' }
    case 'right':
      return { top: centerY, left: rect.right + GAP, transform: 'translate(0, -50%)' }
    case 'bottom':
    default:
      return { top: rect.bottom + GAP, left: centerX, transform: 'translate(-50%, 0)' }
  }
}

// Como o balão vive no body (fora de qualquer stacking context da página), ele
// continuaria pintando por cima do cabeçalho fixo quando o gatilho rola para
// trás dele. Em vez de brigar por z-index, checamos se o gatilho ainda está
// realmente visível no seu ponto central; se algo o cobre, o balão some.
const isOccluded = (el: HTMLElement, rect: DOMRect) => {
  const x = rect.left + rect.width / 2
  const y = rect.top + rect.height / 2

  if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) {
    return true
  }

  const topMost = document.elementFromPoint(x, y)
  return !topMost || !(el.contains(topMost) || topMost.contains(el))
}

// O balão aponta a seta para o lado do gatilho (oposto à direção de abertura).
const arrowClasses: Record<TooltipDirection, string> = {
  bottom:
    'bottom-full left-1/2 -translate-x-1/2 border-x-transparent border-t-transparent',
  top: 'top-full left-1/2 -translate-x-1/2 border-x-transparent border-b-transparent',
  left: 'left-full top-1/2 -translate-y-1/2 border-y-transparent border-r-transparent',
  right:
    'right-full top-1/2 -translate-y-1/2 border-y-transparent border-l-transparent',
}

const arrowColorSide: Record<TooltipDirection, string> = {
  bottom: 'borderBottomColor',
  top: 'borderTopColor',
  left: 'borderLeftColor',
  right: 'borderRightColor',
}

const Tooltip: FC<TooltipProps> = ({
  text,
  children,
  direction = 'bottom',
  disabled = false,
  className,
}) => {
  const { theme } = useTheme()
  const triggerRef = useRef<HTMLSpanElement>(null)
  const [style, setStyle] = useState<CSSProperties>()
  const [visible, setVisible] = useState(false)

  const show = useCallback(() => {
    const el = triggerRef.current
    if (!el) return

    const rect = el.getBoundingClientRect()
    if (isOccluded(el, rect)) return

    setStyle(positionFor(rect, direction))
    setVisible(true)
  }, [direction])

  const hide = useCallback(() => setVisible(false), [])

  // Qualquer rolagem (ou redimensionamento) descarta o balão em vez de tentar
  // segui-lo: o gatilho pode acabar atrás do cabeçalho fixo, e o balão vive no
  // body, fora do stacking context da página. Ele reaparece no próximo hover.
  useEffect(() => {
    if (!visible) return

    window.addEventListener('scroll', hide, true)
    window.addEventListener('resize', hide)
    return () => {
      window.removeEventListener('scroll', hide, true)
      window.removeEventListener('resize', hide)
    }
  }, [visible, hide])

  if (disabled) {
    return <>{children}</>
  }

  return (
    <span
      ref={triggerRef}
      className={classNames('inline-flex', className)}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {visible &&
        style &&
        createPortal(
          <span
            className="pointer-events-none fixed whitespace-nowrap rounded px-2 py-1 text-xs shadow-lg"
            style={{
              ...style,
              zIndex: OVERLAY_LAYERS.tooltip,
              backgroundColor: theme.background.warning,
              color: theme.text.primary,
            }}
          >
            <span
              className={`absolute size-0 border-4 ${arrowClasses[direction]}`}
              style={{ [arrowColorSide[direction]]: theme.background.warning }}
            />
            {text}
          </span>,
          document.body,
        )}
    </span>
  )
}

export { Tooltip }
