import type { FC } from 'react'
import {
  IconBuildingWarehouse,
  IconCalendarMonth,
  IconHome,
  IconUser
} from '@tabler/icons-react'
import { Chip, Divider, TdItem } from '@/components/common'
import { useTheme } from '@/theme'
import { fixNameCase } from '@/utils'
import type { ILegacyTransactionsResponse } from '../../types'
import { formatDateTime } from '../helpers'
import { Status } from './status'

/**
 * @returns o rótulo e a data do desfecho: encomenda encerrada mostra quando
 * fechou; aberta mostra o vencimento
 */
const getEndInfo = (transaction: ILegacyTransactionsResponse) => {
  if (transaction.finished)
    return { title: 'Encerrada', date: transaction.closedAt }

  return { title: 'Vence', date: transaction.expiresAt }
}

interface TransactionProps {
  transaction: ILegacyTransactionsResponse
}

const Recipient: FC<TransactionProps> = ({ transaction }) => {
  const { theme } = useTheme()

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-1">
        <IconUser size={14} style={{ color: theme.decoration.main }} />
        <span
          className="text-sm font-semibold uppercase"
          style={{ color: theme.text.primary }}
        >
          {fixNameCase(transaction.recipient?.name ?? 'Sem destinatário')}
        </span>
      </div>
      {transaction.unit && (
        <span
          className="pl-5 text-xs font-medium"
          style={{ color: theme.text.opacity }}
        >
          {transaction.unit.toUpperCase()}
        </span>
      )}
    </div>
  )
}

const CondoData: FC<TransactionProps> = ({ transaction }) => {
  const { theme } = useTheme()

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-1">
        <IconHome size={14} style={{ color: theme.decoration.main }} />
        <span
          className="text-sm font-semibold uppercase"
          style={{ color: theme.text.primary }}
        >
          {fixNameCase(transaction.condoDescription ?? '-')}
        </span>
      </div>
      <span
        className="pl-5 text-xs font-medium"
        style={{ color: theme.text.opacity }}
      >
        {(transaction.mlDescription ?? transaction.mlSN ?? '-').toUpperCase()}
      </span>
    </div>
  )
}

const TransactionRow: FC<TransactionProps> = ({ transaction }) => {
  const { theme } = useTheme()
  const end = getEndInfo(transaction)

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-12 items-start gap-2">
        <TdItem
          attribute="Cód. ID"
          value={transaction.legacyCode?.toString() ?? '-'}
          colProps="col-span-6 md:col-span-1 code"
        />
        <TdItem
          attribute="Condomínio"
          value={<CondoData transaction={transaction} />}
          colProps="col-span-12 md:col-span-4"
        />
        <TdItem
          attribute="Destinatário"
          value={<Recipient transaction={transaction} />}
          colProps="col-span-12 md:col-span-3"
        />
        <TdItem
          attribute="Status"
          value={
            <Status
              status={transaction.transactionState}
              legacyState={transaction.legacyState}
            />
          }
          colProps="col-span-8 md:col-span-3"
        />
        <TdItem
          attribute="Box"
          value={`${transaction.tag ?? '-'} · ${transaction.size ?? '-'}`}
          colProps="col-span-4 md:col-span-1"
        />
      </div>

      <Divider />

      <div className="flex flex-wrap gap-2">
        <Chip icon={<IconCalendarMonth size={12} />}>
          Criada {formatDateTime(transaction.createdAt)}
        </Chip>
        <Chip icon={<IconBuildingWarehouse size={12} />}>
          Entregue {formatDateTime(transaction.deliveredAt)}
        </Chip>
        <Chip
          icon={<IconCalendarMonth size={12} />}
          active={!transaction.finished && !transaction.expired}
        >
          {end.title} {formatDateTime(end.date)}
        </Chip>
      </div>

      <div
        className="flex items-center gap-1 text-sm"
        style={{ color: theme.text.opacity }}
      >
        <span className="uppercase">Observação:</span>
        <span>{transaction.description ?? '-'}</span>
      </div>
    </div>
  )
}

export { CondoData, Recipient, TransactionRow }
