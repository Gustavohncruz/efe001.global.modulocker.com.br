import type { FC } from 'react'
import { IconAlertTriangle } from '@tabler/icons-react'
import { useTheme, withAlpha } from '@/theme'
import { Segmented, type SegOption } from '@/components/common'
import type { ParkHealthSummary } from '../types'
import { dataHora, desdeQuando, parqueAtrasado } from '../helpers'

export type ParkView = 'geral' | 'problemas' | 'inventario'

const VISOES: SegOption<ParkView>[] = [
  { value: 'geral', label: 'Visão geral' },
  { value: 'problemas', label: 'Problemas' },
  { value: 'inventario', label: 'Inventário' }
]

interface ParkHeaderProps {
  summary?: ParkHealthSummary
  loading?: boolean
  view: ParkView
  onViewChange: (view: ParkView) => void
}

/**
 * Cabeçalho do parque: volume, frescor do cálculo e distribuição de severidade.
 * O frescor é informação de primeira classe.
 */
const ParkHeader: FC<ParkHeaderProps> = ({ summary, view, onViewChange }) => {
  const { theme } = useTheme()

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span
          className="text-[13px] font-medium"
          style={{ color: theme.text.opacity }}
        >
          {(summary?.total ?? 0).toLocaleString('pt-BR')} modulockers
          {summary?.computedAt &&
            ` · atualizado ${desdeQuando(summary.computedAt)}`}
        </span>

        <Segmented value={view} options={VISOES} onChange={onViewChange} />
      </div>

      {/* O dado continua visível de propósito: escondê-lo esconderia também o
          problema. O aviso diz o que está velho e desde quando. */}
      {parqueAtrasado(summary) && (
        <div
          className="flex items-center gap-2 rounded-[10px] border px-3 py-2 text-[13px]"
          style={{
            borderColor: withAlpha(theme.text.warning, 0.5),
            color: theme.text.warning
          }}
        >
          <IconAlertTriangle size={18} />
          Dados de {dataHora(summary?.computedAt)} — o cálculo do parque está
          atrasado.
        </div>
      )}
    </div>
  )
}

export { ParkHeader }
