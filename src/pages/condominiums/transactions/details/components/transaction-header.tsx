import type { FC } from 'react'
import { useMemo } from 'react'
import {
  IconAccessible,
  IconCalendarMonth,
  IconHome,
  IconMail,
  IconPackage,
  IconTemperature,
  IconToolsKitchen2,
  IconUser
} from '@tabler/icons-react'
import { Chip, CodeValue, Divider, TdItem } from '@/components/common'
import { useTheme } from '@/theme'
import { fixNameCase } from '@/utils'
import type { ITransactionDetailsResponse } from '../../../types'
import { Status } from '../../components'
import { lastPickupDoorError, resolveTransactionStatus } from '../../helpers'
import { DoorFailureBanner } from './door-failure-banner'

/** Formata data/hora curta (dd/mm hh:mm). */
const formatShort = (date?: string | null): string => {
  if (!date) return '-'
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return '-'
  return parsed.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getEndInfo = (data: ITransactionDetailsResponse, status: string) => {
  switch (status) {
    case 'COLLECTED':
      return { title: 'Coletado', date: data.collectedAt }
    case 'PICKED':
    case 'FINISHED':
      return { title: 'Retirado', date: data.pickedAt }
    case 'CANCELED':
      return { title: 'Cancelado', date: data.canceledAt }
    default:
      return { title: 'Vence', date: data.expiresAt }
  }
}

interface TransactionHeaderProps {
  data?: ITransactionDetailsResponse
  onShowPickupVideo?: () => void
}

const TransactionHeader: FC<TransactionHeaderProps> = ({
  data,
  onShowPickupVideo
}) => {
  const { theme } = useTheme()

  const { recipient, others } = useMemo(() => {
    const list = data?.residents
    if (!list?.length) return { recipient: 'Sem destinatário', others: 0 }
    return {
      recipient: list[0]?.name || 'Sem destinatário',
      others: list.length - 1
    }
  }, [data?.residents])

  const units = useMemo(
    () => (data?.unitKinds ?? []).join(', ').toUpperCase(),
    [data?.unitKinds]
  )

  if (!data) return null

  const { status, pickupDoorFailure } = resolveTransactionStatus(
    data.transactionState,
    data.fsmState
  )
  const end = getEndInfo(data, status)

  return (
    <div className="flex flex-col w-full overflow-hidden text-left gap-2">
      <div className="grid grid-cols-12 items-start gap-2">
        <TdItem
          attribute="Código"
          value={<CodeValue valueType="code">{data.code || '-'}</CodeValue>}
          colProps="col-span-6 md:col-span-2 code"
        />
        <TdItem
          attribute="Condomínio"
          value={
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <IconHome size={14} style={{ color: theme.decoration.main }} />
                <span
                  className="text-sm font-semibold uppercase"
                  style={{ color: theme.text.primary }}
                >
                  {fixNameCase(data.condoDescription)}
                </span>
              </div>
              <span
                className="pl-5 text-xs font-medium"
                style={{ color: theme.text.opacity }}
              >
                {(data.mlDescription ?? '-').toUpperCase()}
              </span>
            </div>
          }
          colProps="col-span-6 md:col-span-3"
        />
        <TdItem
          attribute="Destinatário"
          value={
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <IconUser size={14} style={{ color: theme.decoration.main }} />
                <span
                  className="text-sm font-semibold uppercase"
                  style={{ color: theme.text.primary }}
                >
                  {fixNameCase(recipient)}
                </span>
                {others > 0 && (
                  <span
                    className="text-xs"
                    style={{ color: theme.text.opacity }}
                  >
                    +{others}
                  </span>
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
          }
          colProps="col-span-6 md:col-span-4"
        />
        <TdItem
          attribute="Status"
          value={<Status status={status} />}
          colProps="col-span-8 md:col-span-2"
        />
        <TdItem
          attribute="Box"
          value={`${data.tag ?? '-'} · ${data.size ?? '-'}`}
          colProps="col-span-4 md:col-span-1"
        />
      </div>

      {pickupDoorFailure && (
        <DoorFailureBanner
          failureAt={lastPickupDoorError(data.steps)?.at}
          tag={data.tag}
          onShowVideo={onShowPickupVideo}
        />
      )}

      <Divider />

      <div className="flex flex-wrap gap-2">
        <Chip icon={<IconCalendarMonth size={12} />}>
          Entregue {formatShort(data.createdAt)}
        </Chip>
        <Chip
          icon={<IconCalendarMonth size={12} />}
          active={status === 'WAITING_PICKUP'}
        >
          {end.title} {formatShort(end.date)}
        </Chip>
        <Chip icon={<IconAccessible size={12} />} active={data.isHandi}>
          Acessível
        </Chip>
        <Chip icon={<IconTemperature size={12} />} active={data.isThermal}>
          Térmico
        </Chip>
        <Chip icon={<IconToolsKitchen2 size={12} />} active={data.isIfood}>
          IFood
        </Chip>
        <Chip icon={<IconPackage size={12} />} active={data.deliveryByUnit}>
          Complemento
        </Chip>
        <Chip icon={<IconMail size={12} />} active={data.mode === 'CORREIOS'}>
          Correios
        </Chip>
      </div>

      {data.description && (
        <div
          className="mt-3 flex items-center gap-1 text-sm"
          style={{ color: theme.text.opacity }}
        >
          <span className="uppercase">Observação:</span>
          <span>{data.description}</span>
        </div>
      )}
    </div>
  )
}

export { TransactionHeader }
