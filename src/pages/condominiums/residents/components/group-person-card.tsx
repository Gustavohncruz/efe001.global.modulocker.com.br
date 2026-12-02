import type { FC } from 'react'
import { IconPencil, IconUser } from '@tabler/icons-react'
import {
  EntityCard,
  IconButton,
  StatusBadge,
  Tooltip,
  type StatTone
} from '@/components/common'
import { useTheme } from '@/theme'
import { fixNameCase } from '@/utils'
import type { ICondoResidentResponse } from '../../types'
import { formatUnits, residentStatusConfig } from './resident-format'

interface GroupPersonCardProps {
  data: ICondoResidentResponse
  onEdit: (id: string) => void
}

const GroupPersonCard: FC<GroupPersonCardProps> = ({ data, onEdit }) => {
  const { theme } = useTheme()

  const statusKey = data.residentStatus ?? data.status
  const status = residentStatusConfig[statusKey] ?? {
    label: statusKey || '-',
    tone: 'default' as StatTone
  }

  return (
    <EntityCard
      title={fixNameCase(data.name)}
      icon={<IconUser size={20} />}
      iconShape="circle"
      subtitle={
        <div className="text-xs" style={{ color: theme.text.opacity }}>
          {formatUnits(data.units) || 'Sem unidade'}
        </div>
      }
      headerAction={
        <Tooltip text="Editar">
          <IconButton onClick={() => onEdit(data.id)}>
            <IconPencil size={18} color={theme.text.secondary} />
          </IconButton>
        </Tooltip>
      }
      footer={
        <StatusBadge tone={status.tone} dot>
          {status.label}
        </StatusBadge>
      }
    />
  )
}

export { GroupPersonCard }
