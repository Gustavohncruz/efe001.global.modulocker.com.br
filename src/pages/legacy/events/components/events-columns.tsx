import dayjs from 'dayjs'
import type { DataViewerField } from '@/components/common'
import type { Theme } from '@/theme'
import { reduceString } from '@/utils'
import type { ILegacyEventsResponse } from '../../types'

export const eventsColumns = (
  theme: Theme
): DataViewerField<ILegacyEventsResponse>[] => [
  {
    id: 'serialNumber',
    label: 'Número de Série',
    width: 180,
    code: true,
    colSpan: 6,
    value: (event) => event.serialNumber
  },
  {
    id: 'at',
    label: 'Data/Hora',
    width: 170,
    colSpan: 6,
    value: (event) => (
      <span className="whitespace-nowrap" style={{ color: theme.text.opacity }}>
        {dayjs(event.at).format('DD/MM/YYYY HH:mm:ss')}
      </span>
    )
  },
  {
    id: 'mcmid',
    label: 'Código',
    width: 90,
    align: 'center',
    colSpan: 4,
    value: (event) => event.mcmid
  },
  {
    id: 'tag',
    label: 'Box',
    width: 80,
    align: 'center',
    colSpan: 4,
    value: (event) => event.tag
  },
  {
    id: 'arg',
    label: 'Arg',
    width: 80,
    align: 'center',
    colSpan: 4,
    value: (event) => event.arg
  },
  {
    id: 'notifCode',
    label: 'NotifCode',
    width: 140,
    colSpan: 6,
    value: (event) => event.notifCode
  },
  {
    id: 'notifTag',
    label: 'NotifTag',
    width: 140,
    colSpan: 6,
    value: (event) => event.notifTag
  },
  {
    id: 'obj',
    label: 'Objeto',
    colSpan: 12,
    code: true,
    value: (event, view) =>
      event.obj
        ? reduceString(event.obj.toString(), view === 'cards' ? 30 : 60)
        : null
  }
]
