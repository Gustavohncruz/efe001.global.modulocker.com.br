import { useEffect, useRef, useState, type FC, type ReactNode } from 'react'
import { ContextMenu, IconMenuList } from './context-menu'
import { IconButton } from './icon-button'
import { Tooltip } from './tooltip'

interface IconMenuButtonItem {
  Icon: ReactNode
  label: string
  fn?: () => void
}

interface IconMenuButtonProps {
  items: IconMenuButtonItem[]
  icon: ReactNode
  tooltip?: string
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  /** Fecha ao rolar a página: use quando o gatilho rola junto com o conteúdo. */
  closeOnScroll?: boolean
  /** Altura máxima da lista antes de rolar; sem ela o menu cresce com os itens. */
  maxHeightClass?: string
}

const IconMenuButton: FC<IconMenuButtonProps> = ({
  items,
  icon,
  tooltip,
  size = 'sm',
  disabled = false,
  closeOnScroll = false,
  maxHeightClass,
}) => {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open || !closeOnScroll) return

    const handleScroll = () => setOpen(false)

    window.addEventListener('scroll', handleScroll, true)
    return () => window.removeEventListener('scroll', handleScroll, true)
  }, [open, closeOnScroll])

  return (
    <div ref={containerRef} className="relative">
      <Tooltip text={tooltip} disabled={!tooltip}>
        <IconButton disabled={disabled} onClick={() => setOpen((prev) => !prev)}>
          {icon}
        </IconButton>
      </Tooltip>
      <ContextMenu
        isOpen={open}
        onClose={() => setOpen(false)}
        containerRef={containerRef}
        size={size}
      >
        <div className={maxHeightClass ? `${maxHeightClass} overflow-y-auto` : undefined}>
          <IconMenuList list={items} />
        </div>
      </ContextMenu>
    </div>
  )
}

export { IconMenuButton }
export type { IconMenuButtonItem }
