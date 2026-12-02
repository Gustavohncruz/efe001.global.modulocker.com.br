import type { FC } from 'react'
import {
  IconCalendarStats,
  IconDeviceMobile,
  IconExternalLink,
  IconMapPin,
  IconSettings,
  IconTicket,
  IconUsers
} from '@tabler/icons-react'
import { IconButton, Tooltip } from '@/components/common'
import { useTheme } from '@/theme'
import type { IMlswVenueCard } from '../../types'
import { compactNumber, formatVenueDate } from './helpers'
import { Sparkline } from './sparkline'

interface StatusDotProps {
  active: boolean
  lastArrivalAt?: string | null
}

const StatusDot: FC<StatusDotProps> = ({ active, lastArrivalAt }) => {
  const { theme } = useTheme()

  const color = active ? theme.text.success : theme.text.error
  const arrival = formatVenueDate(lastArrivalAt, '')
  const textLabel = active
    ? `ATIVO${arrival ? ` DESDE ${arrival}` : ''}`
    : 'ENCERRADO'

  return (
    <span className="inline-flex items-center justify-end gap-1.5 text-xs font-normal uppercase">
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />
      <span style={{ color: active ? theme.text.primary : theme.text.opacity }}>
        {textLabel}
      </span>
    </span>
  )
}

interface VenueMetricProps {
  icon: FC<{ size?: number }>
  label: string
  value: string | number
}

const VenueMetric: FC<VenueMetricProps> = ({ icon: Icon, label, value }) => {
  const { theme } = useTheme()

  return (
    <div className="mt-2 flex items-center justify-between gap-2 first:mt-0">
      <span
        className="inline-flex items-center gap-2 text-xs uppercase"
        style={{ color: theme.text.opacity }}
      >
        <Icon size={18} />
        {label}
      </span>
      <span
        className="text-sm font-normal uppercase"
        style={{ color: theme.text.primary }}
      >
        {value}
      </span>
    </div>
  )
}

interface VenueCardProps {
  data: IMlswVenueCard
  onSelect?: (id: string) => void
  onSettings?: (id: string) => void
}

const VenueCard: FC<VenueCardProps> = ({
  data: venue,
  onSelect,
  onSettings
}) => {
  const { theme } = useTheme()

  const active = venue.devicesNow > 0

  return (
    <div
      className="flex h-full flex-col rounded-xl border p-4 shadow-sm"
      style={{
        backgroundColor: theme.background.primary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
            style={{
              backgroundColor: theme.decoration.opacity,
              color: theme.decoration.main
            }}
          >
            <IconMapPin size={22} />
          </div>
          <div className="min-w-0">
            <div
              className="truncate font-semibold uppercase"
              style={{ color: theme.text.primary }}
              title={venue.name}
            >
              {venue.name}
            </div>

            <div
              className="truncate text-xs"
              style={{ color: theme.text.opacity }}
            >
              {venue.location || 'Sem local informado'}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center">
          {onSettings && (
            <Tooltip text="Settings">
              <IconButton onClick={() => onSettings(venue.id)}>
                <IconSettings size={18} style={{ color: theme.text.primary }} />
              </IconButton>
            </Tooltip>
          )}

          <Tooltip text="Abrir">
            <IconButton onClick={() => onSelect?.(venue.id)}>
              <IconExternalLink
                size={18}
                style={{ color: theme.text.primary }}
              />
            </IconButton>
          </Tooltip>
        </div>
      </div>

      <hr
        className="my-3"
        style={{ borderColor: theme.border.secondary, opacity: 0.5 }}
      />

      <VenueMetric
        icon={IconDeviceMobile}
        label="Equipamentos agora"
        value={venue.devicesNow}
      />
      <VenueMetric
        icon={IconTicket}
        label="Reservas"
        value={compactNumber(venue.rents)}
      />
      <VenueMetric
        icon={IconUsers}
        label="Usuários únicos"
        value={compactNumber(venue.users)}
      />
      <VenueMetric
        icon={IconCalendarStats}
        label="Dias com movimento"
        value={venue.activeDays}
      />

      <hr
        className="my-3"
        style={{ borderColor: theme.border.secondary, opacity: 0.5 }}
      />

      {venue.series.length > 0 ? (
        <div className="flex flex-col gap-1">
          <Sparkline points={venue.series} />
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            reservas por dia — últimos 30 dias
          </span>
        </div>
      ) : (
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          Sem reservas nos últimos 30 dias
        </span>
      )}

      <hr
        className="my-3"
        style={{ borderColor: theme.border.secondary, opacity: 0.5 }}
      />

      <div className="mt-auto flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-2 text-sm font-normal lowercase"
          style={{ color: theme.text.primary }}
        >
          <IconDeviceMobile size={18} />
          {`${venue.devicesEver} equipamento(s) já passaram`}
        </span>
        <StatusDot active={active} lastArrivalAt={venue.lastArrivalAt} />
      </div>
    </div>
  )
}

export { VenueCard }
