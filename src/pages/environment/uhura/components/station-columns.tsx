import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import { statTone, toneColor, type StationView } from '../helpers'

const MONO = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }

const fieldOf = (station: StationView, label: string) =>
  station.fields.find((field) => field.label === label)

const fieldColumn = (
  theme: Theme,
  label: string,
  width: number
): DataTableColumn<StationView> => ({
  id: label,
  header: label,
  width,
  cell: (station) => {
    const field = fieldOf(station, label)
    return (
      <span
        className="text-sm font-semibold"
        style={{ color: toneColor(theme, field?.tone) }}
      >
        {field?.value ?? '-'}
      </span>
    )
  }
})

export const stationColumns = (
  theme: Theme
): DataTableColumn<StationView>[] => [
  {
    id: 'station',
    header: 'Station',
    cell: (station) => (
      <div className="flex min-w-0 flex-col items-start text-left">
        <span className="truncate text-sm font-semibold" style={MONO}>
          {station.name}
        </span>
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          {fieldOf(station, 'Banco')?.value}
        </span>
      </div>
    )
  },
  {
    id: 'estado',
    header: 'Estado',
    width: 150,
    cell: (station) => (
      <StatusBadge tone={statTone[station.tone]} dot>
        {station.state}
      </StatusBadge>
    )
  },
  fieldColumn(theme, 'Pendentes', 110),
  fieldColumn(theme, 'Mais antigo', 120),
  fieldColumn(theme, 'Publicadas', 120),
  fieldColumn(theme, 'Versão', 110)
]
