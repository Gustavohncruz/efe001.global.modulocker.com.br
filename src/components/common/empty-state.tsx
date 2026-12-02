import type { FC, ReactNode } from 'react'
import { useTheme } from '@/theme'

interface EmptyStateProps {
  message: string
  /** Ícone opcional exibido acima da mensagem. */
  icon?: ReactNode
  /** Classes extras (ex.: `flex-1` para preencher a altura disponível). */
  className?: string
}

/**
 * Container vazio reutilizável — borda no padrão dos cards da aplicação e
 * conteúdo centralizado. Passe `flex-1` via `className` para ocupar a altura.
 */
const EmptyState: FC<EmptyStateProps> = ({ message, icon, className = '' }) => {
  const { theme } = useTheme()

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 rounded-xl border p-8 text-center ${className}`}
      style={{
        backgroundColor: theme.background.primary,
        borderColor: theme.border.secondary
      }}
    >
      {icon && <span style={{ color: theme.text.opacity }}>{icon}</span>}
      <span className="text-sm" style={{ color: theme.text.opacity }}>
        {message}
      </span>
    </div>
  )
}

export { EmptyState }
