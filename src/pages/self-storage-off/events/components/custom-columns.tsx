import dayjs from 'dayjs'
import { TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import type { IGvOffEventsResponse } from '../../types'

const customColumns = () =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const event = row.original as IGvOffEventsResponse
        return (
          <div className="grid grid-cols-12 gap-2">
            <TdItem
              attribute="Tamanho"
              value={event.boxSize ?? '-'}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Box"
              value={event.boxTag ?? '-'}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Modulocker"
              value={event.modulocker ?? '-'}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Status"
              value={event.rentalState ?? '-'}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Usuário"
              value={event.user ?? '-'}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="Iniciado em"
              value={
                event.createdAt
                  ? dayjs(event.createdAt).format('DD/MM/YYYY HH:mm')
                  : '-'
              }
              colProps="col-span-6 md:col-span-2"
            />
          </div>
        )
      }
    }
  ])

export { customColumns }
