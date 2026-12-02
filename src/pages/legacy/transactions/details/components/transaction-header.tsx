import type { FC } from 'react'
import { IconBuildingWarehouse, IconCalendarMonth } from '@tabler/icons-react'
import { Chip, CodeValue, Divider, TdItem } from '@/components/common'
import { useTheme } from '@/theme'
import type { ILegacyTransactionDetails } from '../../../types'
import { CondoData, Recipient, Status } from '../../components'
import { formatDateTime } from '../../helpers'

/**
 * @returns o rótulo e a data do desfecho; encomenda aberta mostra o vencimento
 */
const getEndInfo = (data: ILegacyTransactionDetails) => {
  if (data.canceledAt) return { title: 'Cancelada', date: data.canceledAt }
  if (data.collectedAt) return { title: 'Coletada', date: data.collectedAt }
  if (data.pickedAt) return { title: 'Retirada', date: data.pickedAt }
  if (data.finished) return { title: 'Encerrada', date: data.closedAt }

  return { title: 'Vence', date: data.expiresAt }
}

interface TransactionHeaderProps {
  data: ILegacyTransactionDetails
}

const TransactionHeader: FC<TransactionHeaderProps> = ({ data }) => {
  const { theme } = useTheme()
  const end = getEndInfo(data)

  return (
    <div className="flex w-full flex-col gap-2 overflow-hidden text-left">
      <div className="grid grid-cols-12 items-start gap-2">
        <TdItem
          attribute="Cód. ID"
          value={
            <CodeValue valueType="code">
              {data.legacyCode?.toString() ?? '-'}
            </CodeValue>
          }
          colProps="col-span-6 md:col-span-2 code"
        />
        <TdItem
          attribute="Condomínio"
          value={<CondoData transaction={data} />}
          colProps="col-span-6 md:col-span-3"
        />
        <TdItem
          attribute="Destinatário"
          value={<Recipient transaction={data} />}
          colProps="col-span-6 md:col-span-4"
        />
        <TdItem
          attribute="Status"
          value={
            <Status
              status={data.transactionState}
              legacyState={data.legacyState}
            />
          }
          colProps="col-span-8 md:col-span-2"
        />
        <TdItem
          attribute="Box"
          value={`${data.tag ?? '-'} · ${data.size ?? '-'}`}
          colProps="col-span-4 md:col-span-1"
        />
      </div>

      <Divider />

      <div className="flex flex-wrap gap-2">
        <Chip icon={<IconCalendarMonth size={12} />}>
          Criada {formatDateTime(data.createdAt)}
        </Chip>
        <Chip icon={<IconBuildingWarehouse size={12} />}>
          Entregue {formatDateTime(data.deliveredAt)}
        </Chip>
        <Chip
          icon={<IconCalendarMonth size={12} />}
          active={!data.finished && !data.expired}
        >
          {end.title} {formatDateTime(end.date)}
        </Chip>
        <Chip icon={<IconCalendarMonth size={12} />} active={data.expired}>
          Expirada
        </Chip>
      </div>

      <div
        className="mt-3 flex items-center gap-1 text-sm"
        style={{ color: theme.text.opacity }}
      >
        <span className="uppercase">Observação:</span>
        <span>{data.description || '-'}</span>
      </div>
    </div>
  )
}

export { TransactionHeader }
