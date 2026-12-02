import type { CSSProperties, FC, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import classNames from 'classnames'
import { useScrollLock } from '@/hooks/useScrollLock'

/**
 * Escala única de empilhamento das camadas flutuantes da aplicação.
 *
 * Todas elas são renderizadas via portal em `document.body`, então os valores
 * são absolutos (fora de qualquer stacking context da página) — é isso que
 * garante que a camada com opacidade cubra header fixo, sidebar e conteúdo.
 * Utilitários `z-*` do Tailwind não devem ser usados nesses containers: os
 * valores aqui são propositalmente maiores para nunca empatarem com eles.
 */
const OVERLAY_LAYERS = {
  drawer: 1000,
  sheet: 1100,
  modal: 1200,
  popover: 1300,
  tooltip: 1400,
  loading: 1500
} as const

type OverlayLayer = keyof typeof OVERLAY_LAYERS

interface OverlayProps {
  open: boolean
  layer?: OverlayLayer
  children: ReactNode
  /** Alinhamento/posicionamento do conteúdo dentro do container flex. */
  className?: string
  /** Classes da camada com opacidade. Use `null` para não renderizá-la. */
  backdropClassName?: string | null
  backdropStyle?: CSSProperties
  onBackdropClick?: () => void
  /** Bloqueia o scroll do body enquanto aberto. */
  lockScroll?: boolean
}

/**
 * Container padrão para modais, sheets, drawers e loadings: portal no body,
 * camada com opacidade em tela cheia e z-index vindo da escala compartilhada.
 */
const Overlay: FC<OverlayProps> = ({
  open,
  layer = 'modal',
  children,
  className = 'items-center justify-center',
  backdropClassName = 'bg-black/50',
  backdropStyle,
  onBackdropClick,
  lockScroll = true
}) => {
  useScrollLock(open && lockScroll)

  if (!open) return null

  return createPortal(
    <div
      className={classNames('fixed inset-0 flex', className)}
      style={{ zIndex: OVERLAY_LAYERS[layer] }}
    >
      {backdropClassName !== null && (
        <div
          className={classNames(
            'fixed inset-0 touch-none overscroll-none',
            backdropClassName
          )}
          style={backdropStyle}
          onClick={onBackdropClick}
        />
      )}
      {children}
    </div>,
    document.body
  )
}

export { Overlay, OVERLAY_LAYERS }
export type { OverlayLayer }
