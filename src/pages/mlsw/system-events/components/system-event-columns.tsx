import dayjs from 'dayjs'
import { Tooltip, type DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import type { IMlswSystemEventRow } from '../../types'
import { argsLine, lagOf } from './event-visuals'

interface SystemEventColumnsOptions {
  /** Rótulo legível do tipo de evento, vindo do descritor de busca. */
  humanize: Record<string, string>
  /** Nome de cadastro do equipamento, pelo serial que o evento traz. */
  deviceNames: Map<string, string>
  /** Com um equipamento só na tela, repetir o nome em toda linha é ruído. */
  singleDevice: boolean
}

const systemEventColumns = (
  theme: Theme,
  { humanize, deviceNames, singleDevice }: SystemEventColumnsOptions
): DataTableColumn<IMlswSystemEventRow>[] => [
  {
    id: 'at',
    header: 'Quando',
    width: 150,
    cell: (event) => (
      <div className="flex flex-col">
        <span className="text-sm tabular-nums">
          {dayjs(event.at).format('DD/MM/YYYY HH:mm:ss')}
        </span>

        {!!lagOf(event.at, event.receivedAt) && (
          <Tooltip
            text={`Chegou ao servidor em ${dayjs(event.receivedAt).format(
              'DD/MM/YYYY HH:mm:ss'
            )}`}
          >
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              {lagOf(event.at, event.receivedAt)}
            </span>
          </Tooltip>
        )}
      </div>
    )
  },
  {
    id: 'event',
    header: 'Evento',
    width: 240,
    cell: (event) => (
      <span className="text-sm font-semibold">
        {humanize[event.event] ?? event.event}
      </span>
    )
  },
  {
    id: 'args',
    header: 'Detalhe',
    cell: (event) => argsLine(event.args) || '-'
  },
  ...(singleDevice
    ? []
    : [
        {
          id: 'device',
          header: 'Equipamento',
          width: 200,
          cell: (event: IMlswSystemEventRow) =>
            deviceNames.get(event.mlswSn ?? '') ||
            event.mlswDescription ||
            event.mlswSn ||
            '-'
        }
      ])
]

export { systemEventColumns }
