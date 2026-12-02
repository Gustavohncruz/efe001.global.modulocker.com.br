/* eslint-disable react-hooks/rules-of-hooks */

import dayjs from 'dayjs'
import { TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import { useTheme } from '@/theme'
import type { IInstabilityResult } from '../../types'

const customColumns = () =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const { theme } = useTheme()
        const instability = row.original as IInstabilityResult
        return (
          <div className="grid grid-cols-12 gap-2">
            <TdItem
              attribute="Condomínio"
              value={instability.description}
              colProps="col-span-12"
            />
            <div className="col-span-12 mt-2.5 mb-0.5">
              <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
            </div>
            <TdItem
              attribute="Desde"
              value={dayjs(instability.updatedAt).format('DD/MM/YYYY HH:mm:ss')}
              colProps="col-span-6 md:col-span-3"
            />
            <TdItem
              attribute="Número de Série"
              value={instability.serialNumber}
              colProps="col-span-6 code md:col-span-3"
            />
            <TdItem
              attribute="Id Modulocker"
              value={instability.mlId}
              colProps="col-span-6 md:col-span-3"
            />
            <TdItem
              attribute="Oscilações"
              value={instability.total}
              colProps="col-span-6 md:col-span-3"
            />
          </div>
        )
      },
    },
  ])

export { customColumns }
