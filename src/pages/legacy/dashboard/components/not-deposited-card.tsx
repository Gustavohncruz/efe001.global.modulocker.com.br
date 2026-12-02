import type { FC } from 'react'
import {
  IconCircleX,
  IconClockX,
  IconPackageOff,
  IconRefresh
} from '@tabler/icons-react'
import { MetricTile } from '@/pages/condominiums/dashboard/components'
import {
  LEGACY_TRANSACTION_STATE_LABELS,
  type ILegacyDashboardKpis
} from '@/pages/legacy/types'
import { useTheme } from '@/theme'

const STATE_ICONS: Record<string, typeof IconClockX> = {
  '4': IconClockX,
  '14': IconRefresh,
  '16': IconCircleX
}

interface NotDepositedCardProps {
  notDeposited?: ILegacyDashboardKpis['notDeposited']
}

const NotDepositedCard: FC<NotDepositedCardProps> = ({ notDeposited }) => {
  const { theme } = useTheme()

  const states = Object.entries(notDeposited?.byState ?? {})
    .filter(([, total]) => total > 0)
    .sort(([, a], [, b]) => b - a)

  const stateColor = (state: string) =>
    state === '4'
      ? (theme.text.error ?? theme.decoration.main)
      : (theme.text.warning ?? theme.decoration.main)

  return (
    <div
      className="flex flex-col gap-4 rounded-xl border p-4"
      style={{
        backgroundColor: theme.background.secondary,
        borderColor: theme.border.secondary
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col">
          <span
            className="text-base font-semibold"
            style={{ color: theme.text.primary }}
          >
            Abertas sem Depósito
          </span>
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            Transações abertas sem a encomenda depositada · agora, independe do
            período
          </span>
        </div>
        <div className="flex flex-col items-end">
          <span
            className="text-[10px] font-semibold uppercase"
            style={{ color: theme.text.opacity }}
          >
            Total
          </span>
          <span
            className="text-2xl font-semibold"
            style={{ color: theme.text.primary }}
          >
            {notDeposited?.total ?? '—'}
          </span>
        </div>
      </div>

      {states.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {states.map(([state, total]) => {
            const Icon = STATE_ICONS[state] ?? IconPackageOff
            return (
              <MetricTile
                key={state}
                title={
                  LEGACY_TRANSACTION_STATE_LABELS[state] ?? `Estado ${state}`
                }
                value={String(total)}
                caption={`Código ${state} no legado`}
                icon={<Icon size={18} />}
                color={stateColor(state)}
              />
            )
          })}
        </div>
      ) : (
        <span className="text-xs" style={{ color: theme.text.opacity }}>
          Nenhuma transação aberta sem depósito.
        </span>
      )}
    </div>
  )
}

export { NotDepositedCard }
