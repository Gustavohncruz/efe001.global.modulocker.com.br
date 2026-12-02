import { TdItem, TdTitleTime, Tooltip } from '@/components/common'
import { Checkbox } from '@/components/form'
import { createTableColumns } from '@/helpers/createTbColumns'
import {
  formatAdminPhone,
  formatAdminProfile,
  formatAdminStatus
} from '../transformers'
import type { AdminResponse } from '../../types'

interface CustomColumnsOptions {
  selectedItems: string[]
  onSelectItem: (id: string) => void
}

const customColumns = (options?: CustomColumnsOptions) =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const admin = row.original as AdminResponse

        return (
          <div className="flex items-center gap-3">
            {options && (
              <div className="flex-none">
                <Tooltip text="Selecionar" direction="right">
                  <Checkbox
                    checked={options.selectedItems.includes(admin.id)}
                    onCheck={() => options.onSelectItem(admin.id)}
                  />
                </Tooltip>
              </div>
            )}
            <div className="grid grid-cols-12 gap-2 items-center flex-1">
              <TdTitleTime title={admin.name} subtitle={admin.email || '-'} />
              <TdItem
                attribute="Perfil"
                value={formatAdminProfile(admin.currentAccount?.type)}
                colProps="col-span-6 md:col-span-2"
              />
              <TdItem
                attribute="Telefone"
                value={formatAdminPhone(admin.phone)}
                colProps="col-span-6 md:col-span-2"
              />
              <TdItem
                attribute="WhatsApp"
                value={admin.whatsappSubscriber ? 'Sim' : 'Não'}
                colProps="col-span-6 md:col-span-2"
              />
              <TdItem
                attribute="App Status"
                value={admin.appStatus || '-'}
                colProps="col-span-6 md:col-span-2"
              />
              <TdItem
                attribute="Status"
                value={formatAdminStatus(admin.state)}
                colProps="col-span-6 md:col-span-2"
              />
              <TdItem
                attribute="Email Inscrito"
                value={admin.emailSubscriber ? 'Sim' : 'Não'}
                colProps="col-span-6 md:col-span-2"
              />
            </div>
          </div>
        )
      }
    }
  ])

export { customColumns }
