import { createTableColumns } from '@/helpers/createTbColumns'
import { ModulockerRow } from './modulocker-row'
import type { ICondoModulockerResponse } from '../../types'

const customColumns = () =>
  createTableColumns<ICondoModulockerResponse>([
    {
      id: 'row',
      cell: ({ row }) => <ModulockerRow modulocker={row.original} />
    }
  ])

export { customColumns }
