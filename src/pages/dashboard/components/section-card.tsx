import type { FC, ReactNode } from 'react'
import { IconChevronRight } from '@tabler/icons-react'
import { useTheme } from '@/theme'

interface SectionCardProps {
  title: string
  /** Contagem exibida à direita da régua (ex.: "5 com problema"). */
  badge?: string
  /** `true` pinta a contagem como problema. */
  badgeAlerta?: boolean
  /** Controle no cabeçalho da seção (ex.: seletor de janela). */
  actions?: ReactNode
  onDetails?: () => void
  detailsDisabled?: boolean
  /** Colunas do grid em `md`, quando a seção não tem 4 cards. */
  colunas?: 2 | 3 | 4 | 5 | 6
  children: ReactNode
}

// Classes inteiras: o Tailwind lê o fonte, então `md:grid-cols-${n}` montado
// em runtime não geraria CSS.
const gridColunas: Record<NonNullable<SectionCardProps['colunas']>, string> = {
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-4',
  5: 'md:grid-cols-5',
  6: 'md:grid-cols-3 xl:grid-cols-6'
}

/**
 * Seção do dashboard.
 *
 * O cabeçalho é uma régua — rótulo à esquerda, linha ocupando o vão e a
 * contagem à direita — em vez de um card com borda. Os KPIs são os únicos
 * elementos com superfície.
 */
const SectionCard: FC<SectionCardProps> = ({
  title,
  badge,
  badgeAlerta,
  actions,
  onDetails,
  detailsDisabled,
  colunas = 4,
  children
}) => {
  const { theme } = useTheme()

  return (
    <div className="text-left">
      <div className="flex flex-row items-center gap-3 flex-wrap mb-3">
        <span
          className="text-xs font-semibold uppercase tracking-wide whitespace-nowrap"
          style={{ color: theme.text.opacity }}
        >
          {title}
        </span>

        <div
          className="hidden sm:block flex-1 h-px"
          style={{ minWidth: 24, backgroundColor: theme.border.secondary }}
        />

        {actions && <div className="shrink-0">{actions}</div>}

        {badge && (
          <span
            className="text-xs font-semibold"
            style={{
              color: badgeAlerta ? theme.text.error : theme.text.opacity
            }}
          >
            {badge}
          </span>
        )}

        {onDetails && (
          <button
            disabled={detailsDisabled}
            onClick={onDetails}
            className="shrink-0 inline-flex items-center gap-0.5 text-xs font-medium border-0 bg-transparent cursor-pointer disabled:opacity-40 disabled:cursor-default"
            style={{ color: theme.text.secondary }}
          >
            Detalhes
            <IconChevronRight size={14} />
          </button>
        )}
      </div>

      <div
        className={`grid gap-3 grid-cols-1 sm:grid-cols-2 ${gridColunas[colunas]}`}
      >
        {children}
      </div>
    </div>
  )
}

export { SectionCard }
