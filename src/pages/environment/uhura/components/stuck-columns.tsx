import type { DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import { toneColor, type StuckRow } from '../helpers'

const MONO = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }

export const stuckColumns = (theme: Theme): DataTableColumn<StuckRow>[] => [
  {
    id: 'item',
    header: 'Parado',
    cell: (row) => (
      <div className="flex min-w-0 items-center gap-2.5 text-left">
        <span
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: toneColor(theme, row.tone) }}
        />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-semibold" style={MONO}>
            {row.name}
          </span>
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            {row.kind}
          </span>
        </div>
      </div>
    )
  },
  {
    id: 'estado',
    header: 'Estado',
    width: 280,
    cell: (row) => (
      <span
        className="text-sm font-semibold"
        style={{ color: toneColor(theme, row.tone) }}
      >
        {row.state}
      </span>
    )
  }
]
