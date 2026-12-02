import type { FC } from 'react'
import { IconBox } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { EntityCard, EntityCardRow, StatusBadge } from '@/components/common'
import type { ICondominiumModulocker } from '@/pages/condominiums/types'
import { relativeTime } from '@/pages/condominiums/resident-imports/helpers/relative-time'
import type { ILegacyDashboardModulocker } from '@/pages/legacy/types'

interface ModulockerCardProps {
  data: ICondominiumModulocker
  status?: ILegacyDashboardModulocker
  selected?: boolean
  onSelect?: () => void
}

const ModulockerCard: FC<ModulockerCardProps> = ({
  data,
  status,
  selected,
  onSelect
}) => {
  const { theme } = useTheme()

  return (
    <EntityCard
      title={<span className="font-mono">{data.serialNumber}</span>}
      icon={<IconBox size={22} />}
      selected={selected}
      onSelect={onSelect}
      headerAction={
        status && (
          <StatusBadge tone={status.online ? 'success' : 'error'} dot>
            {status.online ? 'Online' : 'Offline'}
          </StatusBadge>
        )
      }
      subtitle={
        <div
          className="truncate text-xs font-medium uppercase"
          style={{ color: theme.text.opacity }}
          title={data.description}
        >
          {data.description || '-'}
        </div>
      }
    >
      {status && (
        <>
          <EntityCardRow
            label="Último sinal"
            value={
              status.lastKeepAlive ? relativeTime(status.lastKeepAlive) : '-'
            }
          />
          <EntityCardRow
            label="Aguardando retirada"
            value={status.awaitingPickup}
          />
        </>
      )}
    </EntityCard>
  )
}

export { ModulockerCard }
