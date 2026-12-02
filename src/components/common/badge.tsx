import type { FC, ReactNode } from 'react'
import { useTheme } from '@/theme'

interface BadgeProps {
  children: ReactNode
  count?: number
  /** Teto exibido; acima dele o contador vira `max+`. */
  max?: number
}

const Badge: FC<BadgeProps> = ({ children, count, max }) => {
  const { theme } = useTheme()

  return (
    <div className="relative inline-flex">
      {children}
      {!!count && (
        <span
          className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none text-white"
          style={{ backgroundColor: theme.decoration.main }}
        >
          {max !== undefined && count > max ? `${max}+` : count}
        </span>
      )}
    </div>
  )
}

export { Badge }
