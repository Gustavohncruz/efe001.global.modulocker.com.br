import type { FC } from 'react'
import {
  IconCircleCheck,
  IconCircleX,
  IconCirclesRelation,
  IconDeviceMobile,
  IconLockOpen,
  IconUser
} from '@tabler/icons-react'
import {
  EntityCard,
  EntityCardRow,
  RowOptions,
  StatusBadge
} from '@/components/common'
import { useTheme } from '@/theme'
import { fixNameCase, formatPhone } from '@/utils'
import type { IResidentApprovalItem } from '../../types'
import { formatUnits } from './resident-format'

interface ApprovalCardProps {
  data: IResidentApprovalItem
  onApprove: (item: IResidentApprovalItem) => void
  onDeny: (item: IResidentApprovalItem) => void
  onUnblock: (item: IResidentApprovalItem) => void
}

const ApprovalCard: FC<ApprovalCardProps> = ({
  data,
  onApprove,
  onDeny,
  onUnblock
}) => {
  const { theme } = useTheme()

  const items = data.waiting
    ? [
        {
          Icon: <IconCircleCheck size={14} />,
          label: 'Aprovar',
          fn: () => onApprove(data)
        },
        {
          Icon: <IconCircleX size={14} />,
          label: 'Recusar',
          fn: () => onDeny(data)
        }
      ]
    : [
        {
          Icon: <IconLockOpen size={14} />,
          label: 'Desbloquear',
          fn: () => onUnblock(data)
        }
      ]

  return (
    <EntityCard
      title={fixNameCase(data.name) || '-'}
      icon={<IconUser size={22} />}
      iconShape="circle"
      subtitle={
        <div
          className="text-xs uppercase"
          style={{ color: theme.text.opacity }}
        >
          {data.unit || 'Sem unidade'}
        </div>
      }
      headerAction={<RowOptions items={items} />}
      footer={
        data.residents.length ? (
          <div className="flex flex-col gap-1 text-xs">
            {data.residents.map((resident) => (
              <span key={resident.id} style={{ color: theme.text.primary }}>
                {fixNameCase(resident.name)}
                <span style={{ color: theme.text.opacity }}>
                  {` · ${formatUnits(resident.units) || 'Sem unidade'}`}
                </span>
              </span>
            ))}
          </div>
        ) : undefined
      }
    >
      <EntityCardRow
        icon={<IconDeviceMobile size={18} />}
        label="Telefone"
        value={formatPhone(data.phone ?? '') || '-'}
      />
      <EntityCardRow
        icon={<IconCirclesRelation size={18} />}
        label="Situação"
        value={
          data.waiting ? (
            <StatusBadge tone="warning" dot>
              Aguardando aprovação
            </StatusBadge>
          ) : (
            <StatusBadge tone="error" dot>
              Bloqueado
            </StatusBadge>
          )
        }
      />
    </EntityCard>
  )
}

export { ApprovalCard }
