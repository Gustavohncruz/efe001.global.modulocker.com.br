import type { FC, ReactNode } from 'react'
import { useTheme } from '@/theme'

interface ChartCardProps {
  title: string
  subtitle?: string
  actions?: ReactNode
  children: ReactNode
}

const ChartCard: FC<ChartCardProps> = ({
  title,
  subtitle,
  actions,
  children
}) => {
  const { theme } = useTheme()

  return (
    <div
      className="flex flex-col gap-3 rounded-[13px] border p-3 text-left"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary,
        borderLeft: `3px solid ${theme.border.secondary}`
      }}
    >
      <div className="flex flex-row flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span
            className="text-[11px] leading-tight font-medium tracking-wide uppercase"
            style={{ color: theme.text.opacity }}
          >
            {title}
          </span>
          {subtitle && (
            <span
              className="text-[11px] leading-tight"
              style={{ color: theme.text.opacity }}
            >
              {subtitle}
            </span>
          )}
        </div>
        {actions && <div className="shrink-0">{actions}</div>}
      </div>
      {children}
    </div>
  )
}

export { ChartCard }
