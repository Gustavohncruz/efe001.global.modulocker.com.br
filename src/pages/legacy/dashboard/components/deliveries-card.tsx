import type { FC } from 'react'
import {
  IconCircleX,
  IconClockX,
  IconDoorEnter,
  IconPackageExport,
  IconPackageImport,
  IconTruckDelivery
} from '@tabler/icons-react'
import { MetricTile } from '@/pages/condominiums/dashboard/components'
import type { ILegacyDashboardDeliveries } from '@/pages/legacy/types'
import { useTheme } from '@/theme'

const numberFormat = new Intl.NumberFormat('pt-BR')

const percentFormat = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  maximumFractionDigits: 1
})

const formatCount = (value?: number) =>
  value == null ? '—' : numberFormat.format(value)

/**
 * @param rate fração entre 0 e 1
 * @param base o que o percentual mede, ex.: `das encerradas`
 */
const rateCaption = (rate: number | undefined, base: string) =>
  rate == null ? undefined : `${percentFormat.format(rate)} ${base}`

/**
 * @param change variação fracionária sobre o período anterior (`-0.96` = −96%)
 * @param previous total do período anterior
 */
const changeCaption = (change?: number, previous?: number) => {
  if (change == null) return undefined
  const signal = change > 0 ? '+' : ''
  const base = previous == null ? '' : ` (${formatCount(previous)})`
  return `${signal}${percentFormat.format(change)} vs. período anterior${base}`
}

const todayCaption = (value?: number) =>
  value == null ? undefined : `${formatCount(value)} hoje`

const joinCaptions = (...captions: (string | undefined)[]) =>
  captions.filter(Boolean).join(' · ') || undefined

interface DeliveriesCardProps {
  deliveries?: ILegacyDashboardDeliveries
  today?: { delivered: number; picked: number }
}

const DeliveriesCard: FC<DeliveriesCardProps> = ({ deliveries, today }) => {
  const { theme } = useTheme()

  const success = theme.text.success ?? theme.decoration.main
  const warning = theme.text.warning ?? theme.decoration.main
  const error = theme.text.error ?? theme.decoration.main

  const previous = deliveries?.previousPeriod
  const change = deliveries?.change
  const origins = deliveries?.canceled.byOrigin ?? []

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
            Desempenho das entregas
          </span>
          <span className="text-xs" style={{ color: theme.text.opacity }}>
            Desfecho das entregas encerradas no período
          </span>
        </div>
        <div className="flex flex-col items-end">
          <span
            className="text-[10px] font-semibold uppercase"
            style={{ color: theme.text.opacity }}
          >
            Encerradas
          </span>
          <span
            className="text-2xl font-semibold"
            style={{ color: theme.text.primary }}
          >
            {formatCount(deliveries?.closed)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <MetricTile
          title="Entregues"
          value={formatCount(deliveries?.delivered)}
          caption={joinCaptions(
            todayCaption(today?.delivered),
            changeCaption(change?.delivered, previous?.delivered)
          )}
          icon={<IconTruckDelivery size={18} />}
          color={theme.decoration.main}
        />
        <MetricTile
          title="Retiradas"
          value={formatCount(deliveries?.picked.total)}
          caption={joinCaptions(
            todayCaption(today?.picked),
            rateCaption(deliveries?.picked.rate, 'das encerradas'),
            changeCaption(change?.picked, previous?.picked)
          )}
          icon={<IconPackageImport size={18} />}
          color={success}
        />
        <MetricTile
          title="Coletadas"
          value={formatCount(deliveries?.collected.total)}
          caption={joinCaptions(
            rateCaption(deliveries?.collected.rate, 'das encerradas'),
            changeCaption(change?.collected, previous?.collected)
          )}
          icon={<IconPackageExport size={18} />}
          color={theme.decoration.main}
        />
        <MetricTile
          title="Canceladas"
          value={formatCount(deliveries?.canceled.total)}
          caption={joinCaptions(
            rateCaption(deliveries?.canceled.rate, 'das encerradas'),
            changeCaption(change?.canceled, previous?.canceled)
          )}
          icon={<IconCircleX size={18} />}
          color={theme.text.primary}
        />
        <MetricTile
          title="Expiradas agora"
          value={formatCount(deliveries?.expiredNow.total)}
          caption={rateCaption(deliveries?.expiredNow.rate, 'das entregues')}
          icon={<IconClockX size={18} />}
          color={error}
        />
        <MetricTile
          title="Porta aberta agora"
          value={formatCount(deliveries?.doorOpenNow.total)}
          caption={rateCaption(deliveries?.doorOpenNow.rate, 'das entregues')}
          icon={<IconDoorEnter size={18} />}
          color={warning}
        />
      </div>

      {origins.length > 0 && (
        <div className="flex flex-col gap-2">
          <span
            className="text-xs font-semibold uppercase"
            style={{ color: theme.text.opacity }}
          >
            Cancelamentos por origem
          </span>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {origins.map((origin) => (
              <div
                key={origin.state}
                className="flex items-center justify-between gap-2 rounded-lg border p-3"
                style={{ borderColor: theme.border.secondary }}
              >
                <span className="text-xs" style={{ color: theme.text.opacity }}>
                  {origin.label}
                </span>
                <span
                  className="text-base font-semibold"
                  style={{ color: theme.text.primary }}
                >
                  {formatCount(origin.total)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export { DeliveriesCard }
