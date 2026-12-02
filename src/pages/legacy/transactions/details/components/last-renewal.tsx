import type { FC } from 'react'
import { FieldCard, StatusBadge } from '@/components/common'
import type { StatTone } from '@/components/common'
import type { ILegacyTransactionRenewal } from '../../../types'
import { formatDateTime } from '../../helpers'

const RENEWAL_STATUS: Record<string, { label: string; tone: StatTone }> = {
  done: { label: 'Concluída', tone: 'success' },
  pending: { label: 'Pendente', tone: 'warning' },
  processing: { label: 'Processando', tone: 'warning' },
  failed: { label: 'Falhou', tone: 'error' },
  error: { label: 'Falhou', tone: 'error' }
}

interface LastRenewalProps {
  renewal: ILegacyTransactionRenewal
}

const LastRenewal: FC<LastRenewalProps> = ({ renewal }) => {
  const status = RENEWAL_STATUS[renewal.status?.toLowerCase()] ?? {
    label: renewal.status ?? '-',
    tone: 'default' as const
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <FieldCard
        label="Situação"
        value={
          <StatusBadge tone={status.tone} dot>
            {status.label}
          </StatusBadge>
        }
      />
      <FieldCard label="Tentativas" value={renewal.attempts ?? '-'} />
      <FieldCard
        label="Solicitada"
        value={formatDateTime(renewal.requestedAt)}
      />
      <FieldCard label="Concluída" value={formatDateTime(renewal.finishedAt)} />
      <FieldCard
        label="Resposta do legado"
        value={renewal.response?.code ?? '-'}
      />
    </div>
  )
}

export { LastRenewal }
