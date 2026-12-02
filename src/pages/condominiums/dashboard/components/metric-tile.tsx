import type { FC, ReactNode } from 'react'
import { useTheme, withAlpha } from '@/theme'

interface MetricTileProps {
  title: string
  value: string
  caption?: string
  icon: ReactNode
  color: string
}

const MetricTile: FC<MetricTileProps> = ({
  title,
  value,
  caption,
  icon,
  color
}) => {
  const { theme } = useTheme()
  return (
    <div
      className="flex flex-1 flex-col gap-1 rounded-lg border p-3"
      style={{ borderColor: theme.border.secondary }}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className="text-xs font-semibold uppercase"
          style={{ color: theme.text.opacity }}
        >
          {title}
        </span>
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: withAlpha(color, 0.125), color }}
        >
          {icon}
        </span>
      </div>
      <span
        className="text-2xl font-semibold"
        style={{ color: theme.text.primary }}
      >
        {value}
      </span>
      {caption && (
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {caption}
        </span>
      )}
    </div>
  )
}

export { MetricTile }
