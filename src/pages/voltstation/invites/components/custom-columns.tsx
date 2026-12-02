import dayjs from 'dayjs'
import { TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import { fixNameCase, formatPhone } from '@/utils'
import type { IVoltsInvitesResponse } from '../../types'

const customColumns = () =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const invite = row.original as IVoltsInvitesResponse
        return (
          <div className="grid grid-cols-12 gap-2">
            <TdItem
              attribute="Nome"
              value={fixNameCase(invite.name) || '-'}
              colProps="col-span-12 md:col-span-4"
            />
            <TdItem
              attribute="Telefone"
              value={formatPhone(invite.phone) || '-'}
              colProps="col-span-6 md:col-span-3"
            />
            <TdItem
              attribute="Data de Criação"
              value={dayjs(invite.createdAt).format('DD/MM/YYYY HH:mm')}
              colProps="col-span-6 md:col-span-3"
            />
            <TdItem
              attribute="Data de Expiração"
              value={dayjs(invite.expiresAt).format('DD/MM/YYYY HH:mm')}
              colProps="col-span-6 md:col-span-2"
            />
          </div>
        )
      }
    }
  ])

export { customColumns }
