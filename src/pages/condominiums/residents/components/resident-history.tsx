import type { FC } from 'react'
import dayjs from 'dayjs'
import {
  EmptyState,
  SkeletonCard,
  StepsTimeline,
  type ITimelineStep
} from '@/components/common'
import { Button } from '@/components/form'
import { useTheme } from '@/theme'
import { fixNameCase, formatPhone } from '@/utils'
import type {
  IResidentHistoryEntry,
  ResidentHistoryEvent,
  ResidentHistoryOrigin
} from '../../types'
import { RetryState } from './retry-state'

const EVENT_LABELS: Record<ResidentHistoryEvent, string> = {
  Created: 'Cadastrado',
  Updated: 'Alterado',
  PhoneChanged: 'Telefone trocado',
  Blocked: 'Bloqueado',
  Reactivated: 'Reativado',
  Approved: 'Aprovado',
  Denied: 'Recusado',
  Removed: 'Removido',
  Synced: 'Sincronizado'
}

const ORIGIN_LABELS: Record<ResidentHistoryOrigin, string> = {
  panel: 'painel',
  app: 'aplicativo',
  bus: 'integração',
  import: 'importação',
  enroll: 'cadastro pelo convite'
}

const FIELD_LABELS: Record<string, string> = {
  name: 'Nome',
  unit: 'Unidade',
  status: 'Status',
  phone: 'Telefone',
  isHandicap: 'Acessibilidade',
  receiveOnlyOnHandiBoxes: 'Só box acessível',
  isIfoodUser: 'iFood'
}

const STATUS_LABELS: Record<string, string> = {
  Active: 'Ativo',
  Inactive: 'Inativo',
  Deleted: 'Deletado',
  Blocked: 'Bloqueado',
  WaitingAgreement: 'Aguardando aceite',
  Denied: 'Negado'
}

/**
 * @param field campo gravado no histórico
 * @param value valor cru do `from`/`to`
 * @returns o valor legível; vazio vira '-'
 */
const fieldValue = (field: string, value: unknown): string => {
  if (value === null || value === undefined || value === '') return '-'
  if (typeof value === 'boolean') return value ? 'Sim' : 'Não'
  if (field === 'status') return STATUS_LABELS[String(value)] ?? String(value)
  if (field === 'phone') return formatPhone(String(value)) || String(value)
  return String(value)
}

const fieldChanges = (entry: IResidentHistoryEntry): string[] =>
  Object.keys({ ...entry.from, ...entry.to })
    .filter((field) => FIELD_LABELS[field])
    .map(
      (field) =>
        `${FIELD_LABELS[field]}: ${fieldValue(field, entry.from?.[field])} → ${fieldValue(field, entry.to?.[field])}`
    )

/**
 * @returns o que mudou, por extenso, para a descrição da etapa
 */
const entryDetails = (entry: IResidentHistoryEntry): string[] => {
  switch (entry.event) {
    case 'PhoneChanged': {
      const condos = (entry.to?.condoIds as unknown[] | undefined)?.length
      return [
        `${fieldValue('phone', entry.from?.phone)} → ${fieldValue('phone', entry.to?.phone)}`,
        ...(condos ? [`Vale para ${condos} condomínio(s)`] : [])
      ]
    }
    case 'Synced': {
      const total = Number(entry.to?.identifiers ?? 0)
      return [`${total} pessoa(s) reenviada(s) aos armários e ao legado`]
    }
    case 'Created':
      return [entry.to?.unit ? `Unidade: ${String(entry.to.unit)}` : '']
    case 'Updated':
      return fieldChanges(entry)
    default:
      return []
  }
}

interface ResidentHistoryProps {
  entries: IResidentHistoryEntry[]
  loading: boolean
  failed: boolean
  hasMore: boolean
  showPerson?: boolean
  onLoadMore: () => void
  onRetry: () => void
}

const ResidentHistory: FC<ResidentHistoryProps> = ({
  entries,
  loading,
  failed,
  hasMore,
  showPerson = false,
  onLoadMore,
  onRetry
}) => {
  const { theme } = useTheme()

  const eventColor: Partial<Record<ResidentHistoryEvent, string | undefined>> =
    {
      Created: theme.text.success,
      Approved: theme.text.success,
      Reactivated: theme.text.success,
      Blocked: theme.text.error,
      Denied: theme.text.error,
      Removed: theme.text.error
    }

  if (!entries.length && loading) return <SkeletonCard mode="list" />

  if (!entries.length && failed)
    return (
      <RetryState
        message="Não foi possível carregar o histórico."
        onRetry={onRetry}
      />
    )

  if (!entries.length)
    return <EmptyState message="Nenhuma alteração registrada." />

  const steps: ITimelineStep[] = entries.map((entry) => {
    const person =
      entry.identifierName ??
      (entry.event === 'Removed' ? (entry.from?.name as string) : undefined)

    const author = [
      entry.actorName ? `por ${fixNameCase(entry.actorName)}` : '',
      ORIGIN_LABELS[entry.origin] ? `pelo ${ORIGIN_LABELS[entry.origin]}` : ''
    ]
      .filter(Boolean)
      .join(' ')

    const lines = [...entryDetails(entry), author].filter(Boolean)

    return {
      step:
        showPerson && person
          ? `${EVENT_LABELS[entry.event] ?? entry.event} · ${fixNameCase(person)}`
          : (EVENT_LABELS[entry.event] ?? entry.event),
      description: lines.length ? (
        <div className="flex flex-col">
          {lines.map((line, index) => (
            <span key={index}>{line}</span>
          ))}
        </div>
      ) : undefined,
      datetime: dayjs(entry.createdAt).format('DD/MM/YY HH:mm'),
      color: eventColor[entry.event]
    }
  })

  return (
    <div className="flex flex-col gap-3">
      <StepsTimeline steps={steps} />
      {failed && (
        <span className="text-xs" style={{ color: theme.text.error }}>
          Falha ao carregar mais alterações.
        </span>
      )}
      {(hasMore || failed) && (
        <div>
          <Button
            label={failed ? 'Tentar de novo' : 'Carregar mais'}
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={failed ? onRetry : onLoadMore}
          />
        </div>
      )}
    </div>
  )
}

export { ResidentHistory }
