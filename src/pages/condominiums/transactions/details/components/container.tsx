import type { FC, ReactNode } from 'react'
import { useTheme } from '@/theme'

interface ContainerProps {
  children: ReactNode
  className?: string
}

/** Cartão com borda usado nas seções da tela de detalhes. */
const Container: FC<ContainerProps> = ({ children, className = '' }) => {
  const { theme } = useTheme()
  return (
    <div
      className={`h-full rounded-xl border p-4 text-left ${className}`}
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      {children}
    </div>
  )
}

export { Container }
