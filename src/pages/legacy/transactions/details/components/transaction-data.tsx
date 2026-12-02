import type { FC } from 'react'
import { CodeValue, FieldCard } from '@/components/common'
import { formatPhone } from '@/utils'
import type { ILegacyTransactionDetails } from '../../../types'
import { formatDateTime } from '../../helpers'

interface TransactionDataProps {
  data: ILegacyTransactionDetails
}

const TransactionData: FC<TransactionDataProps> = ({ data }) => {
  const phone = data.recipient?.phone
  const legacyState = data.legacyState
    ? `${data.legacyState.code} · ${(data.legacyState.name ?? '-').replace(/_/g, ' ')}`
    : '-'

  const fields = [
    { label: 'Modo de entrega', value: data.deliveryMode?.label ?? '-' },
    {
      label: 'Telefone',
      value: phone && phone !== '0' ? formatPhone(phone) : '-'
    },
    {
      label: 'Equipamento',
      value: data.mlSN ? (
        <CodeValue valueType="copy">{data.mlSN}</CodeValue>
      ) : (
        '-'
      )
    },
    { label: 'Estado no legado', value: legacyState },
    { label: 'Último evento', value: formatDateTime(data.lastEventAt) },
    {
      label: 'Mudança de estado',
      value: formatDateTime(data.stateChangedAt)
    },
    ...(data.pickedBy ? [{ label: 'Retirada por', value: data.pickedBy }] : []),
    ...(data.collectedBy
      ? [{ label: 'Coletada por', value: data.collectedBy }]
      : []),
    ...(data.canceledBy
      ? [{ label: 'Cancelada por', value: data.canceledBy }]
      : [])
  ]

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {fields.map(({ label, value }) => (
        <FieldCard key={label} label={label} value={value} />
      ))}
    </div>
  )
}

export { TransactionData }
