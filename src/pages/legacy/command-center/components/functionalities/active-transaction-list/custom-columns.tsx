/* eslint-disable react-hooks/rules-of-hooks */

import { useTheme } from '@/theme'
import { createTableColumns } from '@/helpers/createTbColumns'
import { TdItem } from '@/components/common'
import type { ITransactionsResponse } from '@/pages/legacy/types'
import dayjs from 'dayjs'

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

const customColumns = () =>
  createTableColumns([
    {
      id: 'row',
      cell: ({ row }) => {
        const { theme, isMobile } = useTheme()
        const transaction = row.original as ITransactionsResponse
        return (
          <div className="grid grid-cols-12 gap-2">
            <TdItem
              attribute="Destinatário"
              value={transaction.destinatario}
              colProps="col-span-12 sm:col-span-6 md:col-span-8"
            />
            <TdItem
              attribute="Status"
              value={statusConverter[transaction.status]}
              colProps="col-span-12 sm:col-span-6 md:col-span-4"
            />
            {!isMobile && (
              <div className="col-span-12 mt-2.5 mb-0.5">
                <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
              </div>
            )}
            <TdItem
              attribute="Transação"
              value={transaction.id_transaction}
              colProps="col-span-4"
            />
            <TdItem
              attribute="Tamanho do Box"
              value={transaction.tamanho_box}
              colProps="col-span-5 sm:col-span-4"
            />
            <TdItem
              attribute="Box"
              value={transaction.numero_box}
              colProps="col-span-3 sm:col-span-4"
            />
            <TdItem
              attribute="Complementos"
              value={transaction.complementos}
              colProps="col-span-12"
            />
            <TdItem
              attribute="Data da Criação"
              value={dayjs(transaction.data_criacao).format('DD/MM/YYYY HH:mm')}
              colProps="col-span-6"
            />
            <TdItem
              attribute="Data da Entrega"
              value={dayjs(transaction.data_retirada).format(
                'DD/MM/YYYY HH:mm',
              )}
              colProps="col-span-6"
            />
          </div>
        )
      },
    },
  ])

export { customColumns }
