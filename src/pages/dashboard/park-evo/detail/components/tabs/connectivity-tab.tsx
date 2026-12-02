import { useState, type FC } from 'react'
import { IconPlugConnected } from '@tabler/icons-react'
import {
  DataTable,
  EmptyState,
  Segmented,
  SkeletonBlock
} from '@/components/common'
import { ChartCard, KpiItem, SectionCard } from '@/pages/dashboard/components'
import {
  DeviceTimeline,
  MetricTrendChart,
  SimConsumptionChart,
  type TrendMetric
} from '../../../components'
import { connectionLabel } from '../../../helpers'
import { numero } from '../../helpers'
import { brokerHistoryColumns } from '../broker-history-columns'
import { NetworkDetail } from '../network-detail'
import type { DeviceTabProps } from './types'

const METRICAS: { value: TrendMetric; label: string }[] = [
  { value: 'encomendas', label: 'Encomendas' },
  { value: 'violados', label: 'Violados' },
  { value: 'abertos', label: 'Abertos' },
  { value: 'offline', label: 'Boxes off' },
  { value: 'tensao', label: 'Bateria' }
]

const ConnectivityTab: FC<DeviceTabProps> = ({ data, onDetail }) => {
  const [metrica, setMetrica] = useState<TrendMetric>('encomendas')
  const { atual, resumo, device, broker, keepalive, sim } = data
  const from = broker.brokerSeries?.from ?? device.connectionsFrom
  const to = broker.brokerSeries?.to ?? device.connectionsTo
  const mostrarChip =
    atual?.connectionKind === 'mobile' || sim.simHistory.length > 0
  const consumoChip = sim.simHistory.at(-1)

  return (
    <>
      <SectionCard title="Conectividade">
        <KpiItem
          label="Quedas do broker"
          value={broker.brokerSeries ? data.quedas : '-'}
          tone="atencao"
          loading={broker.loadingBrokerSeries}
          note={`em ${data.dias} dias`}
          {...(data.quedas > 0
            ? { onClick: () => onDetail('quedas'), hint: 'Detalhes' }
            : {})}
        />
        <KpiItem
          label="Keepalive fora da janela"
          value={keepalive.keepaliveSeries ? data.keepaliveFora.length : '-'}
          tone="atencao"
          loading={keepalive.loadingKeepaliveSeries}
          note={
            data.cadencia
              ? `cadência observada de ${data.cadencia} s`
              : undefined
          }
          {...(data.keepaliveFora.length
            ? { onClick: () => onDetail('perdidos'), hint: 'Detalhes' }
            : {})}
        />
        <KpiItem
          label="Taxa de resposta"
          value={
            resumo
              ? `${numero(resumo.disponibilidadePercent)}%`
              : '-'
          }
          loading={device.loadingDetail}
          note={
            resumo
              ? `${numero(resumo.observacoesComResposta)} de ${numero(resumo.observacoes)} leituras`
              : undefined
          }
          {...(device.deviceData?.ultimosErros.length
            ? { onClick: () => onDetail('leitura'), hint: 'Detalhes' }
            : {})}
        />
        {mostrarChip ? (
          <KpiItem
            label="Consumo do chip"
            value={
              consumoChip?.consumoMb != null
                ? `${numero(Math.round(consumoChip.consumoMb))} MB`
                : '-'
            }
            loading={sim.loadingSimHistory}
            note={
              consumoChip?.consumoPercentual != null
                ? `${numero(Math.round(consumoChip.consumoPercentual))}% do plano no ciclo`
                : (atual?.carrier ?? undefined)
            }
          />
        ) : (
          <KpiItem
            label="Conexão"
            value={connectionLabel(
              data.equipamento.rede?.kind ?? atual?.connectionKind ?? null
            )}
            loading={device.loadingDetail}
          />
        )}

        <div className="col-span-full flex min-w-0 flex-col gap-3">
          <ChartCard
            title="Linha do tempo"
            subtitle="Cada faixa é um período entre mudanças de estado; passe o mouse para ver a duração"
          >
            {from && to ? (
              <DeviceTimeline
                lanes={data.lanes}
                from={from}
                to={to}
                loading={
                  device.loadingHistory ||
                  device.loadingConnections ||
                  broker.loadingBrokerSeries
                }
              />
            ) : (
              <SkeletonBlock className="h-48 animate-pulse rounded" />
            )}
          </ChartCard>
          <ChartCard
            title="Tendência"
            subtitle="Série derivada do polling cíclico"
            actions={
              <Segmented<TrendMetric>
                value={metrica}
                options={METRICAS}
                onChange={setMetrica}
              />
            }
          >
            <MetricTrendChart
              points={device.historyData}
              metric={metrica}
              loading={device.loadingHistory}
            />
          </ChartCard>
          {mostrarChip && (
            <ChartCard
              title="Consumo do chip"
              subtitle="Consumo acumulado no ciclo da operadora"
            >
              <SimConsumptionChart
                points={sim.simHistory}
                loading={sim.loadingSimHistory}
              />
            </ChartCard>
          )}
        </div>
      </SectionCard>

      <SectionCard
        title="Rede"
        badge={data.equipamento.rede ? 'status do equipamento' : undefined}
      >
        <div className="col-span-full min-w-0">
          <NetworkDetail
            serialNumber={data.serialNumber}
            rede={data.equipamento.rede}
            fallback={{
              connectionKind: atual?.connectionKind ?? null,
              carrier: atual?.carrier ?? null,
              iccid: atual?.iccid ?? null
            }}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Histórico de conexão ao broker"
        badge={
          broker.brokerSeries
            ? `${numero(data.historicoBroker.length)} mudança(s) no período`
            : undefined
        }
      >
        <div className="col-span-full min-w-0">
          {broker.loadingBrokerSeries ? (
            <SkeletonBlock className="h-40 animate-pulse rounded-[13px]" />
          ) : data.historicoBroker.length ? (
            <DataTable
              data={data.historicoBroker}
              getRowKey={(row) => row.occurredAt}
              minWidth={0}
              pageSize={20}
              columns={brokerHistoryColumns}
            />
          ) : (
            <EmptyState
              message={`Sem mudança de conexão com o broker em ${data.dias} dias`}
              icon={<IconPlugConnected size={32} />}
            />
          )}
        </div>
      </SectionCard>
    </>
  )
}

export { ConnectivityTab }
