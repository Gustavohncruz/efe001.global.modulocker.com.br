import { createTableColumns } from '@/helpers/createTbColumns'
import { LocationRow } from './location-row'
import type { ILocationResponse } from '../types'

const customColumns = () =>
  createTableColumns<ILocationResponse>([
    {
      id: 'row',
      cell: ({ row }) => <LocationRow location={row.original} />,
    },
  ])

export { customColumns }
