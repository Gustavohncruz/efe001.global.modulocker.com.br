import dayjs from 'dayjs'
import { TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import type { IVoltsEventsResponse } from '../../types'
import { getVoltsEventLabel } from './event-labels'

const customColumns = () =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const event = row.original as IVoltsEventsResponse
        return (
          <div className="grid grid-cols-12 gap-2">
            <TdItem
              attribute="Dispositivo"
              value={event.voltstations?.description ?? '-'}
              colProps="col-span-12 md:col-span-3"
            />
            <TdItem
              attribute="Evento"
              value={getVoltsEventLabel(event.event)}
              colProps="col-span-6 md:col-span-3"
            />
            <TdItem
              attribute="Número de Série"
              value={event.voltstations?.serialNumber ?? '-'}
              colProps="col-span-6 md:col-span-3 code"
            />
            <TdItem
              attribute="Data/Hora"
              value={dayjs(event.ocurredAt).format('DD/MM/YYYY HH:mm:ss')}
              colProps="col-span-12 md:col-span-3"
            />
          </div>
        )
      }
    }
  ])

export { customColumns }
