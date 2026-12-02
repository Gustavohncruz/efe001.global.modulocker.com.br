import { createTableColumns } from '@/helpers/createTbColumns'
import { ModulockerRow, type ModulockerRowOptions } from './modulocker-row'
import type { IModulockerResponse } from '../../types'

const customColumns = (options?: ModulockerRowOptions) =>
  createTableColumns<IModulockerResponse>([
    {
      id: 'row',
      cell: ({ row }) => (
        <ModulockerRow modulocker={row.original} options={options} />
      )
    }
  ])

export { customColumns }
