import { TdItem, TdTitleTime, Tooltip } from '@/components/common'
import { Checkbox } from '@/components/form'
import { createTableColumns } from '@/helpers/createTbColumns'
import { formatLocalStatus } from '../transformers'
import type { LocalResponse } from '../types'

interface CustomColumnsOptions {
  selectedItems: string[]
  onSelectItem: (id: string) => void
}

const customColumns = (options?: CustomColumnsOptions) =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const local = row.original as LocalResponse

        return (
          <div className="flex items-center gap-3">
            {options && (
              <div className="flex-none">
                <Tooltip text="Selecionar" direction="right">
                  <Checkbox
                    checked={options.selectedItems.includes(local.id)}
                    onCheck={() => options.onSelectItem(local.id)}
                  />
                </Tooltip>
              </div>
            )}
            <div className="grid grid-cols-12 gap-2 items-center flex-1">
              <TdTitleTime
                title={local.name}
                subtitle={local.ownerName?.toUpperCase() ?? '-'}
              />
              <TdItem
                attribute="Endereço"
                value={local.addressInfo}
                colProps="col-span-12 md:col-span-9"
              />
              <TdItem
                attribute="Modulockers"
                value={local.modulockers?.length || '-'}
                colProps="col-span-8 md:col-span-2"
              />
              <TdItem
                attribute="Status"
                value={formatLocalStatus(local.state)}
                colProps="col-span-4 md:col-span-1"
              />
            </div>
          </div>
        )
      }
    }
  ])

export { customColumns }
