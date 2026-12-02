import type { FC } from 'react'
import {
  IconAccessPoint,
  IconAccessPointOff,
  IconBolt,
  IconChargingPile,
  IconPhone,
  IconUser
} from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { Accordion, Tooltip } from '@/components/common'
import { formatPhone } from '@/utils'
import type { IVoltsOwnerDevice, IVoltsOwnersResponse } from '../../types'
import { OwnersContextMenu } from './context-menu'

interface StatusDotProps {
  active: boolean
}

const StatusDot: FC<StatusDotProps> = ({ active }) => {
  const { theme } = useTheme()
  const color = active ? theme.text.success : theme.text.error
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-normal uppercase">
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />
      <span style={{ color: active ? theme.text.primary : theme.text.opacity }}>
        {active ? 'Ativo' : 'Inativo'}
      </span>
    </span>
  )
}

interface OwnerDeviceItemProps {
  device: IVoltsOwnerDevice
}

const OwnerDeviceItem: FC<OwnerDeviceItemProps> = ({ device }) => {
  const { theme } = useTheme()
  return (
    <div
      className="flex w-full items-center justify-between gap-2 rounded-lg p-2"
      style={{ backgroundColor: theme.background.secondary }}
    >
      <div className="flex min-w-0 items-center gap-2">
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
          style={{
            backgroundColor: theme.decoration.opacity,
            color: theme.decoration.main
          }}
        >
          <IconChargingPile size={20} />
        </div>
        <div className="min-w-0">
          <div
            className="truncate text-sm font-semibold"
            style={{ color: theme.text.primary }}
            title={device.description}
          >
            {device.description || '-'}
          </div>
          <div className="text-xs" style={{ color: theme.text.secondary }}>
            SN.: {device.serialNumber}
          </div>
        </div>
      </div>
      <Tooltip
        text={
          device.brokerSynched
            ? 'Sincronizado no Broker'
            : 'Não sincronizado no Broker'
        }
      >
        {device.brokerSynched ? (
          <IconAccessPoint size={20} style={{ color: theme.text.success }} />
        ) : (
          <IconAccessPointOff size={20} style={{ color: theme.text.error }} />
        )}
      </Tooltip>
    </div>
  )
}

interface OwnerCardProps {
  data: IVoltsOwnersResponse
  refetch?: () => void
}

const OwnerCard: FC<OwnerCardProps> = ({ data, refetch }) => {
  const { theme } = useTheme()

  const devices = data.voltstations ?? []

  return (
    <div
      className="flex h-full flex-col rounded-xl border p-4 shadow-sm"
      style={{
        backgroundColor: theme.background.primary,
        borderColor: theme.border.secondary
      }}
    >
      {/* Cabeçalho: ícone + nome + status */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
            style={{
              backgroundColor: theme.decoration.opacity,
              color: theme.decoration.main
            }}
          >
            <IconUser size={22} />
          </div>
          <div className="min-w-0">
            <div
              className="truncate font-semibold"
              style={{ color: theme.text.primary }}
              title={data.name}
            >
              {data.name}
            </div>
            <StatusDot active={data.state === 'active'} />
          </div>
        </div>
        <OwnersContextMenu data={data} refetch={refetch} />
      </div>

      <hr
        className="my-3"
        style={{ borderColor: theme.border.secondary, opacity: 0.5 }}
      />

      {/* Telefone */}
      <div className="flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-2 text-xs uppercase"
          style={{ color: theme.text.opacity }}
        >
          <IconPhone size={18} />
          Telefone
        </span>
        <span
          className="text-sm font-normal"
          style={{ color: theme.text.primary }}
        >
          {formatPhone(data.phone)}
        </span>
      </div>

      {/* Equipamentos */}
      <div className="mt-2 flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-2 text-xs uppercase"
          style={{ color: theme.text.opacity }}
        >
          <IconBolt size={18} />
          Equipamentos
        </span>
        <span
          className="text-sm font-normal"
          style={{ color: theme.text.primary }}
        >
          {devices.length}{' '}
          {devices.length === 1 ? 'dispositivo' : 'dispositivos'}
        </span>
      </div>

      {devices.length > 0 ? (
        <Accordion title="Ver Equipamentos" className="mt-2">
          <div className="flex flex-col gap-2 w-full">
            {devices.map((device) => (
              <OwnerDeviceItem key={device.id} device={device} />
            ))}
          </div>
        </Accordion>
      ) : (
        <div
          className="mt-3 text-sm italic"
          style={{ color: theme.text.opacity }}
        >
          Nenhum equipamento associado
        </div>
      )}
    </div>
  )
}

export { OwnerCard }
