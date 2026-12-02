import type { FC } from 'react'
import {
  IconBuildingCommunity,
  IconClock,
  IconKey,
  IconHeadset,
  IconCube,
  IconCalendarWeek,
  IconChecks,
  IconBuilding
} from '@tabler/icons-react'
import { useTheme } from '@/theme'
import {
  CodeValue,
  EntityCard,
  EntityCardDivider,
  EntityCardRow
} from '@/components/common'
import { formatCNPJ, upperToFirstLetter } from '@/utils'
import { useLoginStore } from '@/store'
import type { ICondoCardData } from '../../types'
import { toCondominiumCardView } from '../transformers'
import { CondominiumsContextMenu } from './context-menu'
import { getCondoMenuMode } from './context-menu-items'
import { SerialNumberActions } from './serial-number-actions'

interface StatusDotProps {
  active: boolean
}

const StatusDot: FC<StatusDotProps> = ({ active }) => {
  const { theme } = useTheme()
  const color = active ? theme.text.success : theme.text.error
  const textLabel = active ? 'ATIVO' : 'INATIVO'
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

interface CondominiumCardProps {
  data: ICondoCardData
  refetch?: () => void
}

const CondominiumCard: FC<CondominiumCardProps> = ({ data, refetch }) => {
  const { theme } = useTheme()
  const condo = toCondominiumCardView(data)

  const { currentAccount, user } = useLoginStore()
  const isMasterAdmin = !!user?.id && data.masterAdmin?.userId === user.id
  const menuMode = getCondoMenuMode(currentAccount?.type, isMasterAdmin)
  const isBackoffice = currentAccount?.type === 'backoffice'

  const validityValue = condo.hasCredentialValidity
    ? [condo.validityHoursLabel, condo.validityApproxLabel]
        .filter(Boolean)
        .join(' · ')
    : 'Sem prazo de validade'

  const modulockers =
    data.modulockers?.map((modulocker) => modulocker.description).join(', ') ||
    'Nenhum'

  const condoVersion = condo.version === 'new' ? 'Novo' : 'Legado'

  return (
    <EntityCard
      title={condo.name}
      icon={
        condo.version === 'new' ? (
          <IconBuildingCommunity size={22} />
        ) : (
          <IconBuilding size={22} />
        )
      }
      subtitle={
        <>
          {isBackoffice && condo.version && (
            <div
              className="text-xs font-medium uppercase"
              style={{ color: theme.text.secondary }}
            >
              {condoVersion}
            </div>
          )}
          {condo.address && (
            <div
              className="text-xs font-medium uppercase"
              style={{ color: theme.text.opacity }}
            >
              {condo.address}
            </div>
          )}
          <div className="text-xs" style={{ color: theme.text.opacity }}>
            <span className="font-medium">{formatCNPJ(data.cnpj ?? '-')}</span>{' '}
            | {upperToFirstLetter(modulockers)}
          </div>
        </>
      }
      headerAction={
        menuMode ? (
          <CondominiumsContextMenu
            data={data}
            refetch={refetch}
            transactionsOnly={menuMode === 'transactions'}
          />
        ) : undefined
      }
      footer={
        <div className="flex items-end justify-between gap-2">
          <span
            className="inline-flex min-w-0 items-center gap-2 text-sm font-normal lowercase"
            style={{ color: theme.text.primary }}
          >
            <IconHeadset size={18} />
            {condo.agentsCount} {condo.agentsLabel}
          </span>
          <div className="flex flex-col justify-end gap-1">
            <div
              className="text-xs font-normal uppercase"
              style={{ color: theme.text.opacity }}
            >
              {condo.since}
            </div>
            <StatusDot active={condo.isActive} />
          </div>
        </div>
      }
    >
      <EntityCardRow
        icon={<IconKey size={18} />}
        label="Senha de entrega"
        value={
          condo.deliveryPassword ? (
            <CodeValue valueType="password">{condo.deliveryPassword}</CodeValue>
          ) : (
            'Inativo'
          )
        }
      />
      <EntityCardRow
        icon={<IconClock size={18} />}
        label="Validade da credencial"
        value={<span className="uppercase">{validityValue}</span>}
      />
      <EntityCardRow
        icon={<IconCalendarWeek size={18} />}
        label="Renovação automática"
        value={<span className="uppercase">{condo.autoRenewLabel}</span>}
      />

      <EntityCardDivider />

      <EntityCardRow
        icon={<IconChecks size={18} />}
        label="Aprovação de moradores"
        value={<span className="uppercase">{condo.autoApproveResident}</span>}
      />

      <EntityCardDivider />

      <div className="flex flex-col gap-2">
        <span
          className="inline-flex items-center gap-2 text-xs font-medium uppercase"
          style={{ color: theme.text.primary }}
        >
          <IconCube size={18} />
          Modulockers
        </span>
        <span
          className="inline-flex flex-wrap items-center gap-2 font-mono text-xs uppercase"
          style={{ color: theme.text.opacity }}
        >
          {isBackoffice && condo.serialNumbers.length
            ? condo.serialNumbers.map((sn, index) => (
                <span key={sn} className="inline-flex items-center gap-2">
                  {index > 0 && <span>|</span>}
                  <SerialNumberActions
                    serialNumber={sn}
                    legacy={condo.version === 'legacy'}
                  />
                </span>
              ))
            : condo.serialNumbers.join(' | ') || 'Nenhum'}
        </span>
      </div>
    </EntityCard>
  )
}

export { CondominiumCard }
