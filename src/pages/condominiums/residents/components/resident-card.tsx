import type { FC } from 'react'
import {
  IconAccessible,
  IconBoxSeam,
  IconCalendarMonth,
  IconBox,
  IconCirclesRelation,
  IconDeviceMobile,
  IconHome,
  IconRefresh,
  IconToolsKitchen2,
  IconUser
} from '@tabler/icons-react'
import {
  Chip,
  EntityCard,
  EntityCardRow,
  StatusBadge,
  type StatTone
} from '@/components/common'
import { useTheme } from '@/theme'
import { fixNameCase, formatPhone } from '@/utils'
import type { IResidentListItem } from '../../types'
import { ResidentsContextMenu } from './context-menu'
import {
  formatDateTime,
  formatUnits,
  residentStatusConfig
} from './resident-format'

interface ResidentCardProps {
  data: IResidentListItem
  refetch?: () => void
  editPath?: (id: string) => string
  legacyEditPath?: (id: string, condoId: string) => string
}

const ResidentCard: FC<ResidentCardProps> = ({
  data,
  refetch,
  editPath,
  legacyEditPath
}) => {
  const { theme } = useTheme()

  const isLegacy = data.platform === 'legacy'
  const units = isLegacy ? (data.unitText ?? '') : formatUnits(data.units)

  const status = residentStatusConfig[data.status] ?? {
    label: data.status || '-',
    tone: 'default' as StatTone
  }

  return (
    <EntityCard
      title={fixNameCase(data.name)}
      icon={<IconUser size={22} />}
      iconShape="circle"
      subtitle={
        <div className="text-xs" style={{ color: theme.text.opacity }}>
          {units || 'Sem unidade'}
        </div>
      }
      headerAction={
        <ResidentsContextMenu
          data={data}
          refetch={refetch}
          editPath={editPath}
          legacyEditPath={legacyEditPath}
        />
      }
      footer={
        isLegacy ? undefined : (
          <div className="flex flex-wrap gap-2">
            <Chip icon={<IconAccessible size={12} />} active={data.isHandicap}>
              Acessibilidade
            </Chip>
            <Chip
              icon={<IconBoxSeam size={12} />}
              active={data.receiveOnlyOnHandiBoxes}
            >
              Só box acessível
            </Chip>
            <Chip
              icon={<IconToolsKitchen2 size={12} />}
              active={data.isIfoodUser}
            >
              IFood
            </Chip>
            <Chip icon={<IconRefresh size={12} />} active={data.legacySynched}>
              Sincronizado
            </Chip>
          </div>
        )
      }
    >
      <EntityCardRow
        icon={<IconHome size={18} />}
        label="Condomínio"
        value={
          <span className="uppercase" title={fixNameCase(data.condoName)}>
            {fixNameCase(data.condoName) || '-'}
          </span>
        }
      />
      <EntityCardRow
        icon={<IconDeviceMobile size={18} />}
        label="Telefone"
        value={formatPhone(data.phone) || '-'}
      />
      {isLegacy && (
        <EntityCardRow
          icon={<IconBox size={18} />}
          label="Modulocker"
          value={data.legacy?.modulocker || '-'}
        />
      )}
      <EntityCardRow
        icon={<IconCirclesRelation size={18} />}
        label="Status"
        value={
          <StatusBadge tone={status.tone} dot>
            {status.label}
          </StatusBadge>
        }
      />
      <EntityCardRow
        icon={<IconCalendarMonth size={18} />}
        label={isLegacy ? 'Alterado em' : 'Cadastrado'}
        value={
          <span
            className="text-xs uppercase"
            style={{ color: theme.text.opacity }}
          >
            {formatDateTime(isLegacy ? data.updatedAt : data.createdAt)}
          </span>
        }
      />
    </EntityCard>
  )
}

export { ResidentCard }
