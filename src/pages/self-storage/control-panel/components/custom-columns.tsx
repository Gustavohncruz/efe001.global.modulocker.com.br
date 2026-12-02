import { Tooltip } from '@/components/common'
import { Checkbox } from '@/components/form'
import { createTableColumns } from '@/helpers/createTbColumns'
import { BoxCell } from './box-cell'
import type { IGvHandledBox } from '../types'

interface CustomColumnsOptions {
  selectedTags: number[]
  onSelectBox: (tag: number) => void
}

const customColumns = (options?: CustomColumnsOptions) =>
  createTableColumns<IGvHandledBox>([
    {
      id: 'row',
      cell: ({ row }) => {
        const box = row.original

        return (
          <div className="flex items-center gap-3">
            {options && (
              <div className="flex-none">
                <Tooltip text="Selecionar" direction="right">
                  <Checkbox
                    checked={options.selectedTags.includes(box.tag)}
                    onCheck={() => options.onSelectBox(box.tag)}
                  />
                </Tooltip>
              </div>
            )}
            <div className="flex-1">
              <BoxCell box={box} />
            </div>
          </div>
        )
      },
    },
  ])

export { customColumns }
