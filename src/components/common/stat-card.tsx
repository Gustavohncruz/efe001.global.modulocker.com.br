import type { FC, ReactNode } from 'react'
import { useTheme } from '@/theme'

type StatTone = 'default' | 'primary' | 'success' | 'warning' | 'error'

interface StatCardProps {
  icon: ReactNode
  label: string
  value?: ReactNode
  tone?: StatTone
  /** Conteúdo customizado no corpo (ex.: card de módulo com status/QOS). */
  children?: ReactNode
  /** Ação opcional no rodapé (ex.: "Listar", "Detalhes"). */
  action?: { label: string; onClick: () => void }
  className?: string
}

const StatCard: FC<StatCardProps> = ({
  icon,
  label,
  value,
  tone = 'default',
  children,
  action,
  className = ''
}) => {
  const { theme } = useTheme()

  const toneColor: Record<StatTone, string> = {
    default: theme.text.primary,
    primary: theme.decoration.main,
    success: theme.text.success ?? theme.decoration.main,
    warning: theme.text.warning ?? theme.decoration.main,
    error: theme.text.error ?? theme.decoration.main
  }

  return (
    <div
      className={`flex min-w-[150px] flex-1 flex-col gap-2 rounded-xl border p-4 ${className}`}
      style={{
        backgroundColor: theme.background.primary,
        borderColor: theme.border.secondary
      }}
    >
      <div
        className="flex items-center gap-2 text-xs font-semibold uppercase"
        style={{ color: theme.text.opacity }}
      >
        <span className="flex items-center" style={{ color: toneColor[tone] }}>
          {icon}
        </span>
        {label}
      </div>

      {children ?? (
        <span className="text-3xl font-bold" style={{ color: toneColor[tone] }}>
          {value}
        </span>
      )}

      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-auto self-start text-xs font-semibold underline-offset-2 hover:underline cursor-pointer"
          style={{ color: theme.decoration.main }}
        >
          {action.label}
        </button>
      )}
    </div>
  )
}

export { StatCard }
export type { StatTone }
