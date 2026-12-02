import type { FC, ReactNode } from 'react'
import { IconCircleFilled } from '@tabler/icons-react'
import { twMerge } from 'tailwind-merge'
import { useTheme, withAlpha } from '@/theme'
import type { StatTone } from './stat-card'

interface StatusBadgeProps {
  children: ReactNode
  tone?: StatTone
  /** Exibe um ponto colorido à esquerda do rótulo. */
  dot?: boolean
  /** Ícone à esquerda do rótulo (substitui o ponto quando informado). */
  icon?: ReactNode
  outlined?: boolean
  className?: string
}

/**
 * Pílula de status reutilizável — ponto/ícone opcional + rótulo, colorida por
 * tom (default, primary, success, warning, error) a partir do tema.
 */
const StatusBadge: FC<StatusBadgeProps> = ({
  children,
  tone = 'default',
  dot = false,
  icon,
  outlined = false,
  className
}) => {
  const { theme } = useTheme()

  const toneColor: Record<StatTone, string> = {
    default: theme.text.opacity ?? theme.text.primary,
    primary: theme.decoration.main,
    success: theme.text.success ?? theme.decoration.main,
    warning: theme.text.warning ?? theme.decoration.main,
    error: theme.text.error ?? theme.decoration.main
  }

  const color = toneColor[tone]
  // O tom `default` usa uma cor que já carrega alpha; o fundo parte da cor
  // opaca equivalente para não compor as duas opacidades.
  const backgroundBase = tone === 'default' ? theme.text.primary : color
  const background = withAlpha(backgroundBase, 0.12)

  return (
    <span
      className={twMerge(
        'inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold uppercase',
        outlined && 'border',
        className
      )}
      style={{
        backgroundColor: background,
        color,
        borderColor: outlined ? withAlpha(backgroundBase, 0.45) : undefined
      }}
    >
      {icon ?? (dot && <IconCircleFilled size={8} />)}
      {children}
    </span>
  )
}

export { StatusBadge }
