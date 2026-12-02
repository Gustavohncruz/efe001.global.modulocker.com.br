import type { FC, ReactNode } from 'react'
import { useTheme } from '@/theme'
import { Switch } from '@/components/form'
import { alpha } from '../helpers'

interface ToggleRowProps {
  icon: ReactNode
  iconColor: string
  title: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}

/** Linha de toggle com ícone, título e descrição (PCD, iFood...). */
const ToggleRow: FC<ToggleRowProps> = ({
  icon,
  iconColor,
  title,
  description,
  checked,
  onChange
}) => {
  const { theme } = useTheme()

  return (
    <div
      className="rounded-2xl border p-4"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px]"
            style={{ color: iconColor, backgroundColor: alpha(iconColor, 0.12) }}
          >
            {icon}
          </span>
          <div className="min-w-0 text-left">
            <p
              className="text-[15px] font-semibold"
              style={{ color: theme.text.primary }}
            >
              {title}
            </p>
            <p
              className="mt-0.5 text-[13px]"
              style={{ color: theme.text.opacity }}
            >
              {description}
            </p>
          </div>
        </div>
        <Switch checked={checked} onCheck={() => onChange(!checked)} />
      </div>
    </div>
  )
}

export { ToggleRow }
