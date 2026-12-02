import type { FC, ReactNode } from 'react'
import { StatCard, type StatTone } from '@/components/common'
import { useTheme } from '@/theme'

interface FilterStatCardProps {
  icon: ReactNode
  label: string
  value: number
  tone?: StatTone
  active: boolean
  onClick: () => void
}

const FilterStatCard: FC<FilterStatCardProps> = ({
  icon,
  label,
  value,
  tone = 'default',
  active,
  onClick
}) => {
  const { theme } = useTheme()

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="flex min-w-0 flex-1 cursor-pointer rounded-xl text-left outline-2 outline-offset-2 md:min-w-[150px]"
      style={{
        outlineStyle: active ? 'solid' : 'none',
        outlineColor: theme.text.opacity
      }}
    >
      <StatCard
        className="w-full"
        icon={icon}
        label={label}
        value={String(value)}
        tone={tone}
      />
    </button>
  )
}

export { FilterStatCard }
