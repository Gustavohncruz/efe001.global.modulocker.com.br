import type { FC, ReactNode } from 'react'
import classNames from 'classnames'
import { useTheme, withAlpha } from '@/theme'

interface ChipProps {
  icon?: ReactNode
  /** Falso apaga o chip (cor neutra), para indicar atributo ausente. */
  active?: boolean
  className?: string
  children: ReactNode
}

const Chip: FC<ChipProps> = ({ icon, active = true, className, children }) => {
  const { theme } = useTheme()
  const color = active ? theme.decoration.main : theme.text.opacity

  return (
    <span
      className={classNames(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium',
        className
      )}
      style={{
        color,
        borderColor: active ? color : theme.border.secondary,
        backgroundColor: active
          ? withAlpha(theme.decoration.main, 0.08)
          : 'transparent'
      }}
    >
      {icon}
      {children}
    </span>
  )
}

export { Chip }
