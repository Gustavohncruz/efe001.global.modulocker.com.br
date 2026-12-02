import type { FC, ReactNode } from 'react'
import {
  IconMapPin,
  IconMapPinOff,
  IconNote,
  IconRouter
} from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { Chip, Tooltip } from '@/components/common'
import type { IInstallationSite } from '../../types'
import { SiteContextMenu } from './context-menu'

interface FieldRowProps {
  icon: ReactNode
  label: string
  children: ReactNode
}

const FieldRow: FC<FieldRowProps> = ({ icon, label, children }) => {
  const { theme } = useTheme()

  return (
    <div className="flex items-start justify-between gap-3">
      <span
        className="inline-flex shrink-0 items-center gap-2 text-xs uppercase"
        style={{ color: theme.text.opacity }}
      >
        {icon}
        {label}
      </span>
      <div
        className="min-w-0 text-right text-sm font-normal"
        style={{ color: theme.text.primary }}
      >
        {children}
      </div>
    </div>
  )
}

interface SiteCardProps {
  data: IInstallationSite
  refetch: () => void
}

/**
 * @param data o local da listagem
 * @param refetch recarrega a listagem depois de editar ou remover
 */
const SiteCard: FC<SiteCardProps> = ({ data, refetch }) => {
  const { theme } = useTheme()

  const hasCoordinates = Boolean(data.latitude && data.longitude)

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
              className="truncate font-semibold"
              style={{ color: theme.text.primary }}
              title={data.name}
            >
              {data.name}
            </div>
            <span className="text-xs" style={{ color: theme.text.opacity }}>
              {data.address || '-'}
            </span>
          </div>
        </div>
        <SiteContextMenu data={data} refetch={refetch} />
      </div>

      <hr
        className="my-3"
        style={{ borderColor: theme.border.secondary, opacity: 0.5 }}
      />

      <div className="flex flex-col gap-2">
        <FieldRow icon={<IconRouter size={18} />} label="Modens">
          {data.modemCount}
        </FieldRow>

        <FieldRow icon={<IconNote size={18} />} label="Descrição">
          {data.description || '-'}
        </FieldRow>
      </div>

      <div className="mt-3 flex min-w-0">
        <Tooltip
          className="min-w-0"
          text={
            hasCoordinates
              ? 'Aparece na visão de mapa'
              : 'Local sem coordenadas não aparece na visão de mapa'
          }
        >
          <Chip
            className="min-w-0"
            icon={
              hasCoordinates ? (
                <IconMapPin size={14} />
              ) : (
                <IconMapPinOff size={14} />
              )
            }
            active={hasCoordinates}
          >
            <span className="truncate">
              {hasCoordinates
                ? `${data.latitude}, ${data.longitude}`
                : 'Sem coordenadas'}
            </span>
          </Chip>
        </Tooltip>
      </div>
    </div>
  )
}

export { SiteCard }
