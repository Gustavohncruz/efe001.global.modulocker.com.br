import { useMemo, type FC } from 'react'
import { IconAlertTriangle } from '@tabler/icons-react'
import {
  EmptyState,
  MovementChart,
  RefreshButton,
  SkeletonBlock
} from '@/components/common'
import { ChartCard, SectionCard } from '@/pages/dashboard/components'
import { useDeliveriesSearch } from '../../hooks/use-deliveries-search'
import { DeliveriesList } from '../deliveries-panel'
import { DeliveryKpis } from './delivery-kpis'
import type { DeviceTabProps } from './types'

const DeliveriesTab: FC<DeviceTabProps> = (props) => {
  const { data } = props
  const {
    deliveryStats,
    deliveryStatsSemFiltro,
    errorDeliveryStats,
    loadingDeliveryStats
  } = data.deliveries
  const doPeriodo = useMemo(
    () => [
      {
        attribute: 'createdAt',
        operator: 'between' as const,
        value: [data.de, data.ate]
      }
    ],
    [data.de, data.ate]
  )
  const entregas = useDeliveriesSearch({
    serialNumber: data.serialNumber,
    filters: doPeriodo
  })

  const indisponivel = errorDeliveryStats
    ? 'Não foi possível carregar as encomendas do período.'
    : deliveryStatsSemFiltro
      ? 'O serviço de encomendas ainda não filtra por Modulocker. Os números aparecem quando ele for atualizado.'
      : null

  return (
    <>
      <SectionCard
        title="Encomendas no período"
        colunas={5}
        badge={`últimos ${data.dias} dias`}
      >
        {indisponivel ? (
          <div className="col-span-full">
            <EmptyState
              message={indisponivel}
              icon={<IconAlertTriangle size={32} />}
            />
          </div>
        ) : (
          <>
            <DeliveryKpis {...props} />
            <div className="col-span-full min-w-0">
              <ChartCard
                title="Movimentação"
                subtitle="Encomendas por dia no período, por situação"
              >
                {loadingDeliveryStats ? (
                  <SkeletonBlock className="h-64 animate-pulse rounded" />
                ) : (
                  <MovementChart
                    labels={deliveryStats?.series?.labels}
                    series={[
                      {
                        name: 'Entregas',
                        data: deliveryStats?.series?.created ?? []
                      },
                      {
                        name: 'Retiradas',
                        data: deliveryStats?.series?.picked ?? []
                      },
                      {
                        name: 'Coletadas',
                        data: deliveryStats?.series?.collected ?? []
                      },
                      {
                        name: 'Canceladas',
                        data: deliveryStats?.series?.canceled ?? []
                      },
                      {
                        name: 'Falhas',
                        data: deliveryStats?.series?.failed ?? []
                      }
                    ]}
                  />
                )}
              </ChartCard>
            </div>
          </>
        )}
      </SectionCard>

      <SectionCard
        title="Últimas entregas"
        actions={
          <RefreshButton
            text="Atualizar entregas"
            onClick={entregas.refresh}
            loading={
              entregas.loadingDeliveries || entregas.refreshingDeliveries
            }
          />
        }
      >
        <div className="col-span-full min-w-0">
          <DeliveriesList
            search={entregas}
            emptyMessage={`Nenhuma entrega nos últimos ${data.dias} dias`}
          />
        </div>
      </SectionCard>
    </>
  )
}

export { DeliveriesTab }
