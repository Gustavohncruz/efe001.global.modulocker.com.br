import { createTableColumns } from '@/helpers/createTbColumns'
import type { ISiteVisitData } from '../types'
import { SupportRow } from './support-row'

const customColumns = (refetch?: () => void) =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => (
        <SupportRow item={row.original as ISiteVisitData} refetch={refetch} />
      )
    }
  ])

export { customColumns }
