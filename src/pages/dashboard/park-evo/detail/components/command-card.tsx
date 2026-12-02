import type { FC, ReactNode } from 'react'
import { useTheme } from '@/theme'

export type CommandRisk = 'leitura' | 'acao' | 'destrutivo'

const ROTULO: Record<CommandRisk, string> = {
  leitura: 'Leitura',
  acao: 'Ação',
  destrutivo: 'Destrutivo'
}

interface CommandCardProps {
  title: string
  description: string
  risk: CommandRisk
  children: ReactNode
}

const CommandCard: FC<CommandCardProps> = ({
  title,
  description,
  risk,
  children
}) => {
  const { theme } = useTheme()
  const cor =
    risk === 'destrutivo'
      ? theme.text.error
      : risk === 'acao'
        ? theme.text.warning
        : theme.text.opacity

  return (
    <div
      className="flex h-full flex-col gap-2 rounded-[13px] border p-3 pl-2.5 text-left"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary,
        borderLeft: `3px solid ${cor}`
      }}
    >
      <span
        className="text-[11px] font-medium tracking-wide uppercase"
        style={{ color: cor }}
      >
        {ROTULO[risk]}
      </span>
      <span
        className="text-[14px] font-semibold"
        style={{ color: theme.text.primary }}
      >
        {title}
      </span>
      <span
        className="flex-1 text-[12.5px] leading-snug"
        style={{ color: theme.text.opacity }}
      >
        {description}
      </span>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

export { CommandCard }
