import type { FC } from 'react'
import { IconChevronRight } from '@tabler/icons-react'
import { useTheme, withAlpha } from '@/theme'
import type { ParkHealthSummary } from '../types'
import { contarSeveridades } from '../helpers'

interface TileProps {
  label: string
  total: number
  sub: string
  color?: string
  onClick?: () => void
  loading?: boolean
}

const Tile: FC<TileProps> = ({
  label,
  total,
  sub,
  color,
  onClick,
  loading
}) => {
  const { theme } = useTheme()
  const clicavel = !!onClick && total > 0

  return (
    <div
      onClick={clicavel ? onClick : undefined}
      className="relative overflow-hidden p-3.5 md:p-4 rounded-[14px] text-left border transition-transform"
      style={{
        borderColor: withAlpha(color, 0.3),
        backgroundColor: withAlpha(color, 0.1),
        cursor: clicavel ? 'pointer' : 'default'
      }}
    >
      <div className="flex flex-row items-center justify-between gap-2">
        <div className="flex flex-row items-center gap-2.5">
          <span
            className={`rounded-full ${total > 0 ? 'animate-pulse' : ''}`}
            style={{ width: 9, height: 9, backgroundColor: color }}
          />
          <span
            className="text-[13px] font-semibold uppercase tracking-wide"
            style={{ color }}
          >
            {label}
          </span>
        </div>

        {clicavel && (
          <span
            className="flex flex-row items-center text-xs font-medium"
            style={{ color }}
          >
            Ver dispositivos
            <IconChevronRight size={16} />
          </span>
        )}
      </div>

      <div className="flex flex-row items-baseline gap-3 mt-3">
        {loading ? (
          <div
            className="w-16 h-10 rounded animate-pulse"
            style={{ backgroundColor: withAlpha(color, 0.25) }}
          />
        ) : (
          <span
            className="font-extrabold leading-none tabular-nums text-3xl md:text-4xl"
            style={{ color: theme.text.primary }}
          >
            {total.toLocaleString('pt-BR')}
          </span>
        )}
        <span className="text-xs leading-tight" style={{ color: theme.text.opacity }}>
          {sub}
        </span>
      </div>
    </div>
  )
}

interface TriageTilesProps {
  summary?: ParkHealthSummary
  loading?: boolean
  onSelect: (severidade: 'critico' | 'atencao') => void
}

/**
 * Triagem por severidade no topo do dashboard — clicável, levando à lista de
 * afetados.
 */
const TriageTiles: FC<TriageTilesProps> = ({ summary, loading, onSelect }) => {
  const { theme } = useTheme()
  const sev = contarSeveridades(summary?.estados ?? {})

  return (
    <div className="grid gap-3 grid-cols-1 sm:grid-cols-3">
      <Tile
        label="Críticos"
        total={sev.critico}
        sub="sem comunicação ou bridges fora"
        color={theme.text.error}
        onClick={() => onSelect('critico')}
        loading={loading}
      />
      <Tile
        label="Atenção"
        total={sev.atencao}
        sub="parte das bridges fora"
        color={theme.text.warning}
        onClick={() => onSelect('atencao')}
        loading={loading}
      />
      <Tile
        label="Operacionais"
        total={sev.ok}
        sub="todas as bridges online"
        color={theme.text.success}
        loading={loading}
      />
    </div>
  )
}

export { TriageTiles }
