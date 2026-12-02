import dayjs from 'dayjs'
import classNames from 'classnames'
import { TdItem, Tooltip } from '@/components/common'
import { createTableColumns } from '@/helpers/createTbColumns'
import type { ITransactionsResponse } from '@/pages/legacy/types'
import { Checkbox } from '@/components/form'

export const statusConverter: Record<string, string> = {
  WAITING_FIRST_PICKUP: 'Aguardando retirada',
  WAITING_NEW_PICKUP: 'Aguardando nova retirada',
  PICKED_UP_BY_USER: 'Retirado pelo usuário',
  FINISHED: 'Finalizado',
  PENDING_APPROVAL_OPENED_BOX: 'Aguardando aprovação (porta do box aberta)',
  CANCELED_APROVAL_OPENED_BOX: 'Cancelado (porta do box aberta)',
  WAITING_DELIVERER_APROVAL: 'Aguardando aprovação do administrador',
  COLLECTED_BY_ADMIN: 'Coletado pelo administrador',
}

const customColumns = ({
  isMobile,
  selectedItems,
  onSelectItem,
}: {
  isMobile: boolean
  selectedItems: string[]
  onSelectItem: (id: string) => void
}) =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const transaction = row.original as ITransactionsResponse
        return (
          <div className="grid grid-cols-12 gap-2 items-center">
            <div
              className={classNames('col-span-1 flex justify-start', {
                'row-span-2': isMobile,
              })}
            >
              <Tooltip text="Selecionar">
                <Checkbox
                  checked={selectedItems.includes(transaction.id_transaction)}
                  onCheck={() => onSelectItem(transaction.id_transaction)}
                />
              </Tooltip>
            </div>
            <TdItem
              attribute="Transação"
              value={transaction.id_transaction}
              colProps="col-span-3 sm:col-span-2"
            />
            <TdItem
              attribute="Destinatário"
              value={transaction.destinatario}
              colProps="col-span-8 sm:col-span-4"
            />
            <TdItem
              attribute="Box"
              value={transaction.numero_box}
              colProps="col-span-3 sm:col-span-1"
            />
            <TdItem
              attribute="Tamanho"
              value={transaction.tamanho_box}
              colProps="col-span-3 sm:col-span-2"
            />
            <TdItem
              attribute="Data Criação"
              value={dayjs(transaction.data_criacao).format('DD/MM/YYYY HH:mm')}
              colProps="col-span-5 sm:col-span-2"
            />
          </div>
        )
      },
    },
  ])

export { customColumns }
