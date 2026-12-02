import type { FC, JSX, ReactNode } from 'react'
import { IconInfoCircle } from '@tabler/icons-react'
import { useTheme, withAlpha } from '@/theme'

type BannerVariant = 'info' | 'success' | 'warning' | 'error'

interface InfoBannerProps {
  children: ReactNode
  /** Define o tom da cor de destaque. */
  variant?: BannerVariant
  /** Ícone exibido à esquerda. Passe `null` para ocultar. */
  Icon?: JSX.Element | null
  appearance?: 'accent' | 'soft'
  aside?: ReactNode
}

const InfoBanner: FC<InfoBannerProps> = ({
  children,
  variant = 'info',
  Icon,
  appearance = 'accent',
  aside
}) => {
  const { theme } = useTheme()

  const accent =
    variant === 'success'
      ? theme.text.success
      : variant === 'warning'
        ? theme.text.warning
        : variant === 'error'
          ? theme.text.error
          : theme.decoration.main

  const icon =
    Icon === undefined ? (
      <IconInfoCircle size={18} style={{ color: accent }} className="shrink-0" />
    ) : (
      Icon
    )

  const style =
    appearance === 'soft'
      ? {
          backgroundColor: withAlpha(accent, 0.12),
          border: `1px solid ${withAlpha(accent, 0.35)}`,
          color: accent
        }
      : {
          backgroundColor: theme.decoration.opacity,
          borderLeft: `6px solid ${accent}`,
          color: theme.text.primary
        }

  return (
    <div
      className="flex items-center gap-2 rounded-xl p-3 text-sm font-medium"
      style={style}
    >
      {icon}
      <span className="min-w-0 flex-1">{children}</span>
      {aside}
    </div>
  )
}

export { InfoBanner }
