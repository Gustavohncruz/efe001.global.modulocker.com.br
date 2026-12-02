/* eslint-disable react-hooks/rules-of-hooks */

import { CodeValue, TdItem } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import { useTheme } from '@/theme'
import type { ILegacyModulockerResponse } from '../../types'

const customColumns = () =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const { theme } = useTheme()
        const modulocker = row?.original as ILegacyModulockerResponse
        return (
          <div className="grid grid-cols-12 gap-2">
            <TdItem
              attribute="Modulocker"
              value={modulocker?.description}
              colProps="col-span-12 md:col-span-6 lg:col-span-9"
            />
            <TdItem
              attribute="Número de Série"
              value={modulocker?.serialNumber}
              colProps="col-span-12 md:col-span-6 lg:col-span-3 code"
            />
            <div className="col-span-12 mt-2.5 mb-0.5">
              <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
            </div>
            <TdItem
              attribute="Operação"
              value={modulocker?.connIgnore ? 'Inativo' : 'Ativo'}
              colProps="col-span-6 md:col-span-2"
            />
            <TdItem
              attribute="DraftSettings Code"
              value={
                <CodeValue valueType="password">
                  {modulocker?.draftSettings?.code ?? '-'}
                </CodeValue>
              }
              colProps="col-span-6 md:col-span-3"
            />
            <TdItem
              attribute="Código"
              value={modulocker?.mlId}
              colProps="col-span-4 md:col-span-2"
            />
            <TdItem
              attribute="SimCard"
              value={modulocker?.simCard ?? '-'}
              colProps="col-span-4 md:col-span-2"
            />
            <TdItem
              attribute="Operadora"
              value={modulocker?.carrier ?? '-'}
              colProps="col-span-4 md:col-span-3"
            />
          </div>
        )
      }
    }
  ])

export { customColumns }
