/* eslint-disable react-hooks/rules-of-hooks */

import { TdItem, Tooltip } from '@/components/common'
import { Checkbox } from '@/components/form'
import { createTableColumns } from '@/helpers/createTbColumns'
import { useTheme } from '@/theme'
import type { IOwnerResponse } from '../../types'
import { formatCNPJ, formatPhone } from '@/utils'

interface CustomColumnsOptions {
  selectedItems: string[]
  onSelectItem: (id: string) => void
}

const customColumns = (options?: CustomColumnsOptions) =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const { theme } = useTheme()
        const owner = row.original as IOwnerResponse
        return (
          <div className="flex items-center gap-3">
            {options && (
              <div className="flex-none">
                <Tooltip text="Selecionar" direction="right">
                  <Checkbox
                    checked={options.selectedItems.includes(owner.id)}
                    onCheck={() => options.onSelectItem(owner.id)}
                  />
                </Tooltip>
              </div>
            )}
            <div className="grid grid-cols-12 gap-2 items-center flex-1">
              <TdItem
                attribute="Razão Social"
                value={owner.name}
                colProps="col-span-12 md:col-span-4"
              />
              <TdItem
                attribute="CNPJ"
                value={formatCNPJ(owner.cnpj)}
                colProps="col-span-12 md:col-span-3"
              />
              <TdItem
                attribute="Suporte"
                value={formatPhone(owner.supportPhone)}
                colProps="col-span-8 md:col-span-3"
              />
              <TdItem
                attribute="Status"
                value={owner.state === 'active' ? 'Ativo' : 'Inativo'}
                colProps="col-span-4 md:col-span-2"
              />
              {owner?.manager && (
                <>
                  <div className="col-span-12 mt-2.5 mb-0.5">
                    <hr
                      style={{ color: theme.border.secondary, opacity: 0.5 }}
                    />
                  </div>
                  <div
                    className="text-sm col-span-12"
                    style={{ color: theme.text.opacity }}
                  >
                    <span>GESTOR(A):</span>{' '}
                    {owner?.manager?.name.toUpperCase() ?? '-'}
                    {' / '}
                    {owner?.manager?.phone
                      ? formatPhone(owner.manager.phone)
                      : '-'}
                  </div>
                </>
              )}
            </div>
          </div>
        )
      }
    }
  ])

export { customColumns }
