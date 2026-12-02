import type { FC, ReactNode } from 'react'
import {
  IconClock,
  IconCode,
  IconMapPin,
  IconWifi,
  IconWifiOff
} from '@tabler/icons-react'
import { StatusBadge, Tooltip, type StatTone } from '@/components/common'
import { useTheme } from '@/theme'
import { emqxLabel, formatDate, relativeFromNow, settingsLabel } from './status'

interface MlswChipProps {
  icon?: ReactNode
  children: ReactNode
  tone?: StatTone | 'muted'
}

/** Selo de metadado da linha: contorno discreto, ou apagado quando não há dado. */
const MlswChip: FC<MlswChipProps> = ({ icon, children, tone = 'default' }) => {
  const { theme } = useTheme()

  if (tone === 'muted')
    return (
      <span
        className="inline-flex w-fit items-center gap-1 text-xs font-medium"
        style={{ color: theme.text.opacity }}
      >
        {icon}
        {children}
      </span>
    )

  if (tone === 'default')
    return (
      <span
        className="inline-flex w-fit items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium"
        style={{
          borderColor: theme.border.secondary,
          color: theme.text.primary
        }}
      >
        {icon}
        {children}
      </span>
    )

  return (
    <StatusBadge tone={tone} icon={icon}>
      {children}
    </StatusBadge>
  )
}

const DeviceData: FC<{ description: string; serialNumber: string }> = ({
  description,
  serialNumber
}) => {
  const { theme } = useTheme()

  return (
    <div className="flex flex-col">
      <span className="text-sm font-semibold uppercase">
        {description || 'Sem descrição'}
      </span>
      <span
        className="font-mono text-xs"
        style={{ color: theme.text.secondary }}
      >
        {serialNumber}
      </span>
    </div>
  )
}

const VenueCell: FC<{ name?: string; since?: string | null }> = ({
  name,
  since
}) => {
  const { theme } = useTheme()

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-1">
        <IconMapPin
          size={14}
          style={{ color: name ? theme.text.secondary : theme.text.opacity }}
        />
        <span
          className="text-sm font-semibold uppercase"
          style={{ color: name ? theme.text.primary : theme.text.opacity }}
        >
          {name || '-'}
        </span>
      </div>

      {!!since && (
        <span
          className="pl-5 text-xs font-medium"
          style={{ color: theme.text.secondary }}
        >
          desde {formatDate(since)}
        </span>
      )}
    </div>
  )
}

const LastSeenChip: FC<{ at?: string | null }> = ({ at }) => {
  const relative = relativeFromNow(at)

  return (
    <MlswChip
      icon={<IconClock size={12} />}
      tone={relative ? 'default' : 'muted'}
    >
      {relative ? `Visto ${relative}` : 'Nunca visto'}
    </MlswChip>
  )
}

const SyncBadges: FC<{
  emqxSynched?: boolean
  settingsSynched?: boolean
}> = ({ emqxSynched, settingsSynched }) => {
  const emqx = emqxLabel(emqxSynched)
  const config = settingsLabel(settingsSynched)

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Tooltip text={emqx.hint}>
        <MlswChip
          icon={
            emqx.synched ? <IconWifi size={12} /> : <IconWifiOff size={12} />
          }
          tone={emqx.synched ? 'primary' : 'muted'}
        >
          IoT
        </MlswChip>
      </Tooltip>

      <Tooltip text={config.hint}>
        <MlswChip
          icon={<IconCode size={12} />}
          tone={config.synched ? 'primary' : 'warning'}
        >
          {config.label}
        </MlswChip>
      </Tooltip>
    </div>
  )
}

export { DeviceData, LastSeenChip, MlswChip, SyncBadges, VenueCell }
