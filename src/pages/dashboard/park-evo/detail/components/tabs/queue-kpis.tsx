import type { FC } from 'react'
import { KpiItem } from '@/pages/dashboard/components'
import type { DeviceTabProps } from './types'

const QueueKpis: FC<Omit<DeviceTabProps, 'onTab'>> = ({ data, onDetail }) => (
  <>
    {data.queues.queues.map((indicador) => (
      <KpiItem
        key={indicador.key}
        label={indicador.title}
        value={indicador.unavailable ? '-' : (indicador.total ?? '-')}
        tone={
          indicador.severity === 'informativo' ? 'neutro' : indicador.severity
        }
        loading={data.queues.loadingQueues}
        note={
          indicador.unavailable
            ? indicador.unavailableReason
            : indicador.description
        }
        {...(indicador.total
          ? {
              onClick: () => onDetail(`fila-${indicador.key}`),
              hint: 'Detalhes'
            }
          : {})}
      />
    ))}
  </>
)

export { QueueKpis }
