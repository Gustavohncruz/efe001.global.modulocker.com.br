import dayjs from 'dayjs'
import { StatusBadge, type DataTableColumn } from '@/components/common'
import type { Theme } from '@/theme'
import { formatPhone } from '@/utils'
import type { IWppMessage } from '../../types'
import {
  errorText,
  formatterLabel,
  messageStatus,
  sourceLabel
} from './status-maps'

export const messageColumns = (
  theme: Theme
): DataTableColumn<IWppMessage>[] => [
  {
    id: 'messageCreatedAt',
    header: 'Criada em',
    width: 170,
    cell: (message) => (
      <span className="whitespace-nowrap" style={{ color: theme.text.opacity }}>
        {message.messageCreatedAt
          ? dayjs(message.messageCreatedAt).format('DD/MM/YYYY HH:mm:ss')
          : '-'}
      </span>
    )
  },
  {
    id: 'to',
    header: 'Destinatário',
    width: 170,
    cell: (message) => (
      <span className="font-mono whitespace-nowrap">
        {message.to ? formatPhone(message.to) : '-'}
      </span>
    )
  },
  {
    id: 'senderFrom',
    header: 'Número de saída',
    width: 170,
    cell: (message) => (
      <span className="font-mono whitespace-nowrap">
        {message.senderFrom ? formatPhone(message.senderFrom) : '-'}
      </span>
    )
  },
  {
    id: 'formatter',
    header: 'Tipo',
    cell: (message) => formatterLabel(message.formatter)
  },
  {
    id: 'source',
    header: 'Origem',
    width: 150,
    cell: (message) => sourceLabel(message.source)
  },
  {
    id: 'status',
    header: 'Status',
    width: 200,
    cell: (message) => {
      const { Icon, ...status } = messageStatus(message)
      const erro = errorText(message.lastErrorCode, message.lastErrorFamily)

      return (
        <div className="flex flex-col items-start gap-1">
          <StatusBadge tone={status.tone} icon={<Icon size={14} />}>
            {status.label}
          </StatusBadge>
          {erro && (
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              {erro}
            </span>
          )}
        </div>
      )
    }
  },
  {
    id: 'attemptCount',
    header: 'Tentativas',
    width: 110,
    align: 'center',
    cell: (message) =>
      `${message.attemptCount ?? '-'}${message.resent ? ' (reenvio)' : ''}`
  }
]
