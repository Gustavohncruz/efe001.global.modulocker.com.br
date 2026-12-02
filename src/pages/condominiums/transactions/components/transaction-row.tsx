import { useState, type FC, type ReactNode } from 'react'
import {
  IconAccessible,
  IconCalendarMonth,
  IconHome,
  IconMail,
  IconPackage,
  IconTemperature,
  IconToolsKitchen2,
  IconUser,
  IconUsers
} from '@tabler/icons-react'
import { Accordion, Chip, Divider, TdItem, Tooltip } from '@/components/common'
import { useTheme } from '@/theme'
import { fixNameCase, formatPhone } from '@/utils'
import type { ITransactionResidents, ITransactionsResponse } from '../../types'
import { resolveTransactionStatus } from '../helpers'
import { DoorErrorIcons } from './door-error-icons'
import { DoorFailureWarning } from './door-failure-warning'
import { NotifyFailureWarning } from './notify-failure-warning'
import { Status } from './status'
import { TransactionVideoCell } from './transaction-video-cell'

/**
 * @returns data/hora pt-BR (dd/mm/aa hh:mm), com os segundos só a partir do `md`
 */
const formatDateTime = (date?: string | null): ReactNode => {
  if (!date) return '-'
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return '-'
  const base = parsed.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
  const seconds = String(parsed.getSeconds()).padStart(2, '0')
  return (
    <>
      {base}
      <span className="hidden md:inline">:{seconds}</span>
    </>
  )
}

const getEndInfo = (transaction: ITransactionsResponse, status: string) => {
  switch (status) {
    case 'COLLECTED':
      return { title: 'Coletado', date: transaction.collectedAt }
    case 'PICKED':
    case 'FINISHED':
      return { title: 'Retirado', date: transaction.pickedAt }
    case 'CANCELED':
      return { title: 'Cancelado', date: transaction.canceledAt }
    default:
      return { title: 'Vence', date: transaction.expiresAt }
  }
}

interface RecipientProps {
  transaction: ITransactionsResponse
}

interface ResidentsTooltipProps {
  residents: Pick<ITransactionResidents, 'name' | 'phone'>[]
}

const ResidentsTooltip: FC<ResidentsTooltipProps> = ({ residents }) => {
  const { theme } = useTheme()

  return (
    <span className="flex flex-col gap-1">
      {residents.map((resident, index) => (
        <span
          key={`${resident.phone}-${index}`}
          className="flex flex-col leading-tight"
        >
          {index > 0 && (
            <hr style={{ color: theme.text.opacity, margin: '4px 0' }} />
          )}
          <span className="font-semibold uppercase">
            {fixNameCase(resident.name)}
          </span>
          <span style={{ color: theme.text.opacity }}>
            {formatPhone(resident.phone ?? '') || '-'}
          </span>
        </span>
      ))}
    </span>
  )
}

const Recipient: FC<RecipientProps> = ({ transaction }) => {
  const { theme } = useTheme()
  const list = transaction.residents ?? []
  const name = list[0]?.name || 'Sem destinatário'
  const rest = list.slice(1)
  const units = (transaction.unit ?? []).join(', ').toUpperCase()

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-1">
        <IconUser size={14} style={{ color: theme.decoration.main }} />
        <span
          className="text-sm font-semibold uppercase"
          style={{ color: theme.text.primary }}
        >
          {fixNameCase(name)}
        </span>
        {rest.length > 0 && (
          <Tooltip text={<ResidentsTooltip residents={rest} />}>
            <span
              className="flex cursor-pointer items-center gap-0.5 text-xs"
              style={{ color: theme.text.opacity }}
            >
              +{rest.length}
              <IconUsers size={14} style={{ color: theme.decoration.main }} />
            </span>
          </Tooltip>
        )}
        {transaction.notifyResidentFailed && (
          <NotifyFailureWarning recipients={list.length} />
        )}
      </div>
      {units && (
        <span
          className="pl-5 text-xs font-medium"
          style={{ color: theme.text.opacity }}
        >
          {units}
        </span>
      )}
    </div>
  )
}

const CondoData: FC<RecipientProps> = ({ transaction }) => {
  const { theme } = useTheme()
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-1">
        <IconHome size={14} style={{ color: theme.decoration.main }} />
        <span
          className="text-sm font-semibold uppercase"
          style={{ color: theme.text.primary }}
        >
          {fixNameCase(transaction.condoDescription)}
        </span>
      </div>
      <span
        className="pl-5 text-xs font-medium"
        style={{ color: theme.text.opacity }}
      >
        {(transaction.mlDescription ?? '-').toUpperCase()}
      </span>
    </div>
  )
}

interface TransactionRowProps {
  transaction: ITransactionsResponse
}

const TransactionRow: FC<TransactionRowProps> = ({ transaction }) => {
  const { theme } = useTheme()
  const { status, pickupDoorFailure } = resolveTransactionStatus(
    transaction.transactionState,
    transaction.fsmState
  )
  const end = getEndInfo(transaction, status)
  const hasVideo = Boolean(transaction.video?.count)
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-12 items-start gap-2">
        <TdItem
          attribute="Código"
          value={transaction.code || '-'}
          colProps="col-span-6 md:col-span-2 code"
        />
        <TdItem
          attribute="Cód. ID"
          value={transaction.legacyCode?.toString() ?? '-'}
          colProps="col-span-6 md:col-span-1 code"
        />
        <TdItem
          attribute="Condomínio"
          value={<CondoData transaction={transaction} />}
          colProps="col-span-12 md:col-span-3"
        />
        <TdItem
          attribute="Destinatário"
          value={<Recipient transaction={transaction} />}
          colProps="col-span-12 md:col-span-3"
        />
        <TdItem
          attribute="Status"
          value={
            <div className="flex flex-col items-start gap-1">
              <div className="flex items-center gap-1">
                <Status status={status} />
                <DoorErrorIcons transaction={transaction} />
              </div>
              {pickupDoorFailure && <DoorFailureWarning />}
            </div>
          }
          colProps="col-span-8 md:col-span-2"
        />
        <TdItem
          attribute="Box"
          value={`${transaction.tag ?? '-'} · ${transaction.size ?? '-'}`}
          colProps="col-span-4 md:col-span-1"
        />
      </div>

      <Divider />

      <Accordion
        onToggle={(open) => open && setExpanded(true)}
        title={
          <div className="flex flex-wrap gap-2">
            <Chip icon={<IconCalendarMonth size={12} />}>
              Entregue {formatDateTime(transaction.createdAt)}
            </Chip>
            <Chip
              icon={<IconCalendarMonth size={12} />}
              active={status === 'WAITING_PICKUP'}
            >
              {end.title} {formatDateTime(end.date)}
            </Chip>
          </div>
        }
      >
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <Chip
              icon={<IconAccessible size={12} />}
              active={transaction.isHandi}
            >
              Acessível
            </Chip>
            <Chip
              icon={<IconTemperature size={12} />}
              active={transaction.isThermal}
            >
              Térmico
            </Chip>
            <Chip
              icon={<IconToolsKitchen2 size={12} />}
              active={transaction.isIfood}
            >
              IFood
            </Chip>
            <Chip
              icon={<IconPackage size={12} />}
              active={transaction.deliveryByUnit}
            >
              Complemento
            </Chip>
            <Chip
              icon={<IconMail size={12} />}
              active={transaction.mode === 'CORREIOS'}
            >
              Correios
            </Chip>
          </div>

          <div
            className="flex items-center gap-1 text-sm"
            style={{ color: theme.text.opacity }}
          >
            <span className="uppercase">Observação:</span>
            <span>{transaction.description ?? '-'}</span>
          </div>
          {hasVideo && expanded && (
            <TdItem
              attribute="Vídeo da Operação"
              value={<TransactionVideoCell transaction={transaction} />}
              colProps=""
            />
          )}
        </div>
      </Accordion>
    </div>
  )
}

export { TransactionRow }
