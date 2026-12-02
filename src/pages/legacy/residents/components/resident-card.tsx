import type { FC } from 'react'
import dayjs from 'dayjs'
import {
  IconBoxSeam,
  IconCalendarMonth,
  IconDeviceMobile,
  IconHome,
  IconLayoutGrid,
  IconPhone,
  IconUser
} from '@tabler/icons-react'
import {
  EntityCard,
  EntityCardRow,
  StatusBadge,
  type StatTone
} from '@/components/common'
import { useTheme } from '@/theme'
import { fixNameCase, formatPhone } from '@/utils'
import type { ILegacyUserRow } from '@/pages/condominiums/types'

const stateTone: Record<number, StatTone> = {
  0: 'success',
  3: 'error',
  4: 'warning'
}

/**
 * @param date data ISO devolvida pela API
 * @returns data/hora em pt-BR (dd/mm/aa hh:mm) ou '-' quando ausente
 */
const formatDateTime = (date?: string | null): string => {
  const parsed = dayjs(date)
  return date && parsed.isValid() ? parsed.format('DD/MM/YY HH:mm') : '-'
}

interface LegacyResidentCardProps {
  data: ILegacyUserRow
}

const LegacyResidentCard: FC<LegacyResidentCardProps> = ({ data }) => {
  const { theme } = useTheme()

  return (
    <EntityCard
      title={fixNameCase(data.name)}
      icon={<IconUser size={22} />}
      iconShape="circle"
      subtitle={
        <div className="truncate text-xs" style={{ color: theme.text.opacity }}>
          {data.email || 'Sem e-mail'}
        </div>
      }
      headerAction={
        <StatusBadge tone={stateTone[data.state] ?? 'default'} dot>
          {data.stateLabel || '-'}
        </StatusBadge>
      }
    >
      <EntityCardRow
        icon={<IconPhone size={18} />}
        label="Telefone"
        value={formatPhone(data.phone ?? '') || '-'}
      />
      <EntityCardRow
        icon={<IconHome size={18} />}
        label="Condomínio"
        value={
          <span className="uppercase" title={data.condoDescription}>
            {fixNameCase(data.condoDescription) || '-'}
          </span>
        }
      />
      <EntityCardRow
        icon={<IconBoxSeam size={18} />}
        label="Modulocker"
        value={
          <span className="font-mono" title={data.mlSN}>
            {data.mcmDescription || data.mlSN || '-'}
          </span>
        }
      />
      <EntityCardRow
        icon={<IconLayoutGrid size={18} />}
        label="Unidade"
        value={data.unit || '-'}
      />
      <EntityCardRow
        icon={<IconDeviceMobile size={18} />}
        label="Aplicativo"
        value={data.activated ? 'Ativado' : 'Não ativado'}
      />
      <EntityCardRow
        icon={<IconCalendarMonth size={18} />}
        label="Alterado em"
        value={
          <span
            className="text-xs uppercase"
            style={{ color: theme.text.opacity }}
          >
            {formatDateTime(data.updatedAt)}
          </span>
        }
      />
    </EntityCard>
  )
}

export { LegacyResidentCard }
