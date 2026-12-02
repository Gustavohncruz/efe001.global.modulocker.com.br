import type { FC } from 'react'
import { SkeletonBlock } from '@/components/common'
import { ChartCard, SectionCard } from '@/pages/dashboard/components'
import { DeviceTimeline } from '../../../components'
import { numero } from '../../helpers'
import { EventsPanel } from '../events-panel'
import { AlarmList } from './alarm-list'
import { DeliveryKpis } from './delivery-kpis'
import { LockerKpis } from './locker-kpis'
import { PowerKpis } from './power-kpis'
import { QueueKpis } from './queue-kpis'
import type { DeviceTabProps } from './types'

const OverviewTab: FC<DeviceTabProps> = (props) => {
  const { data, onTab } = props
  const from = data.broker.brokerSeries?.from ?? data.device.connectionsFrom
  const to = data.broker.brokerSeries?.to ?? data.device.connectionsTo
  const problemasNasFilas = data.queues.queues.reduce(
    (soma, indicador) => soma + (indicador.total ?? 0),
    0
  )

  return (
    <>
      <SectionCard
        title="Alarmes"
        badge={
          data.alertas.length ? `${data.alertas.length} ativo(s)` : undefined
        }
        badgeAlerta={data.alertas.some((alerta) => alerta.tone === 'critico')}
      >
        <div className="col-span-full">
          <AlarmList {...props} />
        </div>
      </SectionCard>

      <SectionCard
        title="Armário"
        colunas={6}
        onDetails={() => onTab('armario')}
      >
        <LockerKpis {...props} />
      </SectionCard>

      <SectionCard
        title="Encomendas no período"
        colunas={6}
        badge={`últimos ${data.dias} dias`}
        onDetails={() => onTab('encomendas')}
      >
        <DeliveryKpis {...props} compact />
      </SectionCard>

      <SectionCard
        title="Conectividade"
        onDetails={() => onTab('conectividade')}
      >
        <div className="col-span-full min-w-0">
          <ChartCard
            title="Linha do tempo"
            subtitle="Cada faixa é um período entre mudanças de estado"
          >
            {from && to ? (
              <DeviceTimeline
                lanes={data.lanes}
                from={from}
                to={to}
                loading={
                  data.device.loadingHistory || data.broker.loadingBrokerSeries
                }
              />
            ) : (
              <SkeletonBlock className="h-48 animate-pulse rounded" />
            )}
          </ChartCard>
        </div>
      </SectionCard>

      <SectionCard
        title="Energia e hardware"
        colunas={5}
        onDetails={() => onTab('energia')}
      >
        <PowerKpis {...props} compact />
      </SectionCard>

      <SectionCard
        title="Inbox e outbox"
        badge={
          data.queues.queues.length
            ? `${numero(problemasNasFilas)} item(ns) com problema`
            : undefined
        }
        badgeAlerta={problemasNasFilas > 0}
        onDetails={() => onTab('filas')}
      >
        <QueueKpis {...props} />
      </SectionCard>

      <SectionCard title="Últimos eventos" onDetails={() => onTab('eventos')}>
        <div className="col-span-full min-w-0">
          <EventsPanel
            serialNumber={data.serialNumber}
            from={data.de}
            to={data.ate}
          />
        </div>
      </SectionCard>
    </>
  )
}

export { OverviewTab }
