import type { DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import { toneColor, type LegacyView } from '../helpers'

const MONO = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }

export const legacyColumns = (theme: Theme): DataTableColumn<LegacyView>[] => [
  {
    id: 'fila',
    header: 'Fila legada',
    cell: (legacy) => (
      <span className="text-sm font-semibold" style={MONO}>
        {legacy.queue}
      </span>
    )
  },
  {
    id: 'mensagens',
    header: 'Mensagens',
    width: 150,
    cell: (legacy) => (
      <span
        className="text-sm font-semibold"
        style={{ color: toneColor(theme, legacy.tone) }}
      >
        {legacy.value}
      </span>
    )
  },
  {
    id: 'consumidores',
    header: 'Consumidores',
    width: 200,
    cell: (legacy) => (
      <span className="text-sm" style={{ color: theme.text.opacity }}>
        {legacy.state}
      </span>
    )
  }
]
