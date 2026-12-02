import { createTableColumns } from '@/helpers/createTbColumns'
import { InviteRow } from './invite-row'
import type { IInviteResponse } from '../../types'

const customColumns = () =>
  createTableColumns<IInviteResponse>([
    {
      id: 'row',
      cell: ({ row }) => <InviteRow invite={row.original} />
    }
  ])

export { customColumns }
