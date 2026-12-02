import { useMemo, type FC } from 'react'
import { IconChargingPile, IconDeviceMobileOff } from '@tabler/icons-react'
import { useTheme } from '@/theme'
import { CodeValue, StatusBadge } from '@/components/common'
import type { StatTone } from '@/components/common/stat-card'
import type { IVoltsBoxStatus } from '@/pages/voltstation/types'

const statusTone: Record<string, StatTone> = {
  IN_USE: 'error',
  AVAILABLE: 'success',
  OUT_OF_SERVICE: 'warning'
}

const statusLabel: Record<string, string> = {
  IN_USE: 'Em Uso',
  AVAILABLE: 'Disponível',
  OUT_OF_SERVICE: 'Fora de Serviço'
}

const BoxStatusCard: FC<{ data: IVoltsBoxStatus }> = ({ data }) => {
  const { theme } = useTheme()

  const hasPassword = useMemo(
    () => Boolean(data.password) && data.password !== '********',
    [data.password]
  )

  return (
    <div
      className="flex h-full flex-col gap-3 rounded-xl border p-4 shadow-sm"
      style={{
        backgroundColor: theme.background.primary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex items-center justify-between">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-full text-lg font-semibold"
          style={{
            backgroundColor: theme.decoration.opacity,
            color: theme.decoration.main
          }}
        >
          {data.boxTag}
        </div>
        <StatusBadge tone={statusTone[data.status] ?? 'default'} dot>
          {statusLabel[data.status] ?? data.status}
        </StatusBadge>
      </div>

      <div className="flex justify-center">
        {data.hasPhone ? (
          <IconChargingPile size={56} style={{ color: theme.decoration.main }} />
        ) : (
          <IconDeviceMobileOff size={44} style={{ color: theme.text.opacity }} />
        )}
      </div>

      <div className="flex min-h-6 items-center justify-center">
        {hasPassword && <CodeValue valueType="password">{data.password!}</CodeValue>}
      </div>

      <div
        className="flex items-center justify-end text-xs font-semibold uppercase"
        style={{ color: theme.text.secondary }}
      >
        Porta: {data.doorIsOpen ? 'Aberta' : 'Fechada'}
      </div>
    </div>
  )
}

export { BoxStatusCard }
