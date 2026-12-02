import type { FC, ReactNode } from 'react'
import { useTheme } from '@/theme'

interface SectionTitleProps {
  title: ReactNode
  icon?: ReactNode
  action?: ReactNode
}

const SectionTitle: FC<SectionTitleProps> = ({ title, icon, action }) => {
  const { theme } = useTheme()

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        {icon && (
          <span className="shrink-0" style={{ color: theme.decoration.main }}>
            {icon}
          </span>
        )}
        <h3
          className="text-lg font-semibold"
          style={{ color: theme.text.primary }}
        >
          {title}
        </h3>
      </div>
      {action}
    </div>
  )
}

export { SectionTitle }
