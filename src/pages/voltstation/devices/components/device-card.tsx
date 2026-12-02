import { useMemo, type FC, type ReactNode } from 'react'
import dayjs from 'dayjs'
import {
  IconCalendar,
  IconChargingPile,
  IconCircleCheck,
  IconPhone,
  IconQrcode,
  IconSettings,
  IconUserShield
} from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { Tooltip } from '@/components/common'
import { Checkbox } from '@/components/form'
import { useLoginStore } from '@/store'
import { formatPhone } from '@/utils'
import type { IVoltsDeviceResponse } from '../../types'
import { DevicesContextMenu } from './context-menu'

interface StatusDotProps {
  online: boolean
}

const StatusDot: FC<StatusDotProps> = ({ online }) => {
  const { theme } = useTheme()
  const color = online ? theme.text.success : theme.text.error
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-normal uppercase">
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />
      <span style={{ color: online ? theme.text.primary : theme.text.opacity }}>
        {online ? 'Online' : 'Offline'}
      </span>
    </span>
  )
}

interface CardRowProps {
  Icon: ReactNode
  label: string
  value: string
}

const CardRow: FC<CardRowProps> = ({ Icon, label, value }) => {
  const { theme } = useTheme()
  return (
    <div className="mt-2 flex items-center justify-between gap-2 first:mt-0">
      <span
        className="inline-flex items-center gap-2 text-xs uppercase"
        style={{ color: theme.text.opacity }}
      >
        {Icon}
        {label}
      </span>
      <span
        className="truncate text-sm font-normal"
        style={{ color: theme.text.primary }}
        title={value}
      >
        {value}
      </span>
    </div>
  )
}

interface DeviceCardProps {
  data: IVoltsDeviceResponse
  selected?: boolean
  onSelect?: (deviceId: string) => void
  refetch?: () => void
}

const DeviceCard: FC<DeviceCardProps> = ({
  data,
  selected = false,
  onSelect,
  refetch
}) => {
  const { theme } = useTheme()
  const { currentAccount } = useLoginStore()

  const isBackoffice = useMemo(
    () => currentAccount?.type === 'backoffice',
    [currentAccount]
  )

  const hasOwner = Boolean(data.ownerPhone)

  return (
    <div
      className="flex h-full flex-col rounded-xl border p-4 shadow-sm"
      style={{
        backgroundColor: theme.background.primary,
        borderColor: theme.border.secondary
      }}
    >
      {/* Cabeçalho: seleção + ícone + descrição + status */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          {onSelect && (
            <Checkbox checked={selected} onCheck={() => onSelect(data.id)} />
          )}
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
            style={{
              backgroundColor: theme.decoration.opacity,
              color: theme.decoration.main
            }}
          >
            <IconChargingPile size={22} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <div
                className="truncate font-semibold"
                style={{ color: theme.text.primary }}
                title={data.description}
              >
                {data.description || `SN: ${data.serialNumber}`}
              </div>
              {hasOwner && (
                <Tooltip text="Possui administrador">
                  <IconUserShield
                    size={18}
                    style={{ color: theme.decoration.main }}
                  />
                </Tooltip>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span
                className="text-xs"
                style={{ color: theme.text.secondary }}
              >
                SN: {data.serialNumber}
              </span>
              <StatusDot online={data.isAlive} />
            </div>
          </div>
        </div>
        <DevicesContextMenu data={data} refetch={refetch} />
      </div>

      <hr
        className="my-3"
        style={{ borderColor: theme.border.secondary, opacity: 0.5 }}
      />

      {isBackoffice && (
        <>
          <CardRow
            Icon={<IconUserShield size={18} />}
            label="Administrador"
            value={data.ownerName || '-'}
          />
          <CardRow
            Icon={<IconPhone size={18} />}
            label="Telefone"
            value={data.ownerPhone ? formatPhone(data.ownerPhone) : '-'}
          />
        </>
      )}
      <CardRow
        Icon={<IconCircleCheck size={18} />}
        label="Ativado"
        value={data.activeted ? 'Sim' : 'Não'}
      />
      {isBackoffice && (
        <CardRow
          Icon={<IconSettings size={18} />}
          label="DraftSettings"
          value={data.code || '-'}
        />
      )}
      <CardRow
        Icon={<IconQrcode size={18} />}
        label="Código de Vinculação"
        value={data.vsc || '-'}
      />
      <CardRow
        Icon={<IconCalendar size={18} />}
        label="Criado em"
        value={dayjs(data.createdAt).format('DD/MM/YYYY HH:mm')}
      />
    </div>
  )
}

export { DeviceCard }
