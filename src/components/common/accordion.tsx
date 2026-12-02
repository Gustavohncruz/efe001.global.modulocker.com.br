import { useState, type FC, type ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'
import { IconChevronDown } from '@tabler/icons-react'
import { useTheme } from '@/theme'

interface AccordionProps {
  title: ReactNode
  children: ReactNode
  defaultOpen?: boolean
  className?: string
  /**
   * Abertura controlada pelo pai. Usado quando o conteúdo só deve ser montado
   * (e buscado) ao abrir — ver os locais de instalação do MLSW, em que cada
   * item custa duas requisições.
   */
  open?: boolean
  onToggle?: (open: boolean) => void
}

const Accordion: FC<AccordionProps> = ({
  title,
  children,
  defaultOpen = false,
  className,
  open: controlledOpen,
  onToggle
}) => {
  const { theme } = useTheme()
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)

  const open = controlledOpen ?? uncontrolledOpen

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setUncontrolledOpen(next)
    onToggle?.(next)
  }

  return (
    <div className={twMerge('flex w-full flex-col', className)}>
      <button
        type="button"
        className="flex w-full cursor-pointer items-center justify-between gap-2 py-1"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        {typeof title === 'string' ? (
          <span
            className="text-sm font-semibold"
            style={{ color: theme.text.primary }}
          >
            {title}
          </span>
        ) : (
          title
        )}
        <IconChevronDown
          size={18}
          className={twMerge(
            'shrink-0 transition-transform duration-200',
            open && 'rotate-180'
          )}
          style={{ color: theme.text.opacity }}
        />
      </button>
      <div
        className={twMerge(
          'grid transition-all duration-300 ease-in-out',
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        )}
      >
        <div className="overflow-hidden">
          <div className="w-full pt-1 pb-1">{children}</div>
        </div>
      </div>
    </div>
  )
}

export { Accordion }
