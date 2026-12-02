import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { IconBox, IconBuildingCommunity } from '@tabler/icons-react'
import {
  CardList,
  EmptyState,
  MovementChart,
  RefreshButton,
  Segmented,
  type SegOption,
  SelectSheet,
  type SelectSheetOption,
  SkeletonCard
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters, useOriginPath } from '@/hooks/useOriginPath'
import {
  BoxesAvailableCard,
  CondoDashboardSelector,
  PeriodScopeBanner,
  PeriodToggleGroup
} from '@/pages/condominiums/dashboard/components'
import {
  condoModulockerOptions,
  useShowCondoSelector
} from '@/pages/condominiums/dashboard/helpers'
import { useServicesCondoContext } from '@/pages/condominiums/helpers/condo-context'
import { useServicesCondoList } from '@/pages/condominiums/helpers/condo-options'
import type { ICondominiumModulocker } from '@/pages/condominiums/types'
import {
  LEGACY_DASHBOARD_PERIODS,
  type LegacyDashboardChartView,
  type LegacyDashboardPeriod
} from '@/pages/legacy/types'
import type { ContentHeader } from '@/types/common'
import { upperToFirstLetter } from '@/utils'
import {
  DeliveriesCard,
  HeatmapChart,
  KpiCardsGrid,
  LegacyTransactionsListingCta,
  ModulockerCard,
  NotDepositedCard,
  OccupancyReading,
  PickupTimeChart
} from '../components'
import {
  useServicesGetLegacyDashboardCharts,
  useServicesGetLegacyDashboardDeliveries,
  useServicesGetLegacyDashboardKpis,
  useServicesGetLegacyDashboardModulockers
} from '../services'

const ALL_CONDOS_LABEL = 'Todos os condomínios'
const CONDO_LIST_PATH = '/condominiums/condominiums'

const CHART_VIEWS: SegOption<LegacyDashboardChartView>[] = [
  { value: 'movement', label: 'Movimentação' },
  { value: 'pickupTime', label: 'Tempo de retirada' },
  { value: 'heatmap', label: 'Dia e hora' }
]

const dashboardHeader: ContentHeader = commonHeaders.legacy.dashboard

const DashboardList = () => {
  const { condoId } = useParams<{ condoId: string }>()
  const condoListPath = useOriginPath(CONDO_LIST_PATH)
  const currentPath = useCurrentPathWithFilters()
  const showCondoSelector = useShowCondoSelector(condoId)
  const [selectedCondoId, setSelectedCondoId] = useState(condoId ?? '')
  const [selectedModulockerId, setSelectedModulockerId] = useState('')
  const [period, setPeriod] = useState<LegacyDashboardPeriod>('7d')
  const [chartView, setChartView] =
    useState<LegacyDashboardChartView>('movement')

  const { condos, getCondos, loadingCondos, refreshingCondos } =
    useServicesCondoList({ enabled: !condoId })
  const {
    condo: scopedCondo,
    getCondo,
    loadingCondo,
    refreshingCondo
  } = useServicesCondoContext(condoId)
  const loadingScope = loadingCondos || loadingCondo
  const refreshingScope = refreshingCondos || refreshingCondo

  const kpisParams = {
    condoId: selectedCondoId || undefined,
    modulockerId: selectedModulockerId || undefined,
    period
  }

  const { kpis, boxSizes, getKpis, loadingKpis, refreshingKpis } =
    useServicesGetLegacyDashboardKpis(kpisParams)

  const {
    movement,
    pickupTime,
    heatmap,
    getChart,
    loadingChart,
    refreshingChart
  } = useServicesGetLegacyDashboardCharts(kpisParams, chartView)

  const { deliveries, getDeliveries, loadingDeliveries, refreshingDeliveries } =
    useServicesGetLegacyDashboardDeliveries(kpisParams)

  const { modulockerStatus } =
    useServicesGetLegacyDashboardModulockers(kpisParams)

  const condoOptions = useMemo<SelectSheetOption[]>(
    () => [
      { value: '', title: ALL_CONDOS_LABEL },
      ...condoModulockerOptions(condos)
    ],
    [condos]
  )

  const selectedCondo = useMemo(
    () =>
      condoId
        ? scopedCondo
        : condos.find((condo) => condo.id === selectedCondoId),
    [condoId, scopedCondo, condos, selectedCondoId]
  )

  const modulockers = selectedCondo?.modulockers ?? []

  const selectedModulocker = modulockers.find(
    (modulocker) => modulocker.id === selectedModulockerId
  )

  const condoName = upperToFirstLetter(selectedCondo?.name ?? '')

  const scopeName = selectedModulocker
    ? `${condoName} › ${selectedModulocker.serialNumber}`
    : condoName

  const changeCondo = (condoId: string) => {
    setSelectedCondoId(condoId)
    setSelectedModulockerId('')
  }

  const toggleModulocker = (modulockerId: string) =>
    setSelectedModulockerId((current) =>
      current === modulockerId ? '' : modulockerId
    )

  const refresh = () => {
    if (condoId) getCondo()
    else getCondos()
    if (selectedCondoId) {
      getKpis()
      getDeliveries()
      getChart()
    }
  }

  return (
    <ContentWrapper
      contentHeader={
        !condoId
          ? dashboardHeader
          : showCondoSelector
            ? commonHeaders.condominiums.dashboard
            : {
                ...dashboardHeader,
                breadcrumbs: ['Condomínios', condoName || 'Dashboard'],
                goBack: condoListPath
              }
      }
    >
      <PageContent>
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          {condoId && showCondoSelector && (
            <CondoDashboardSelector condoId={condoId} />
          )}

          {!condoId && (
            <div className="w-full md:w-1/2">
              <SelectSheet
                value={selectedCondoId}
                options={condoOptions}
                onChange={changeCondo}
                icon={<IconBuildingCommunity size={22} />}
                sheetTitle="Selecionar Condomínio"
                placeholder="Selecione um condomínio"
                searchPlaceholder="Buscar por nome..."
                countLabel={(total) => `${total} condomínios disponíveis`}
                emptyText="Nenhum condomínio encontrado"
                loading={loadingCondos}
              />
            </div>
          )}

          <div className="flex items-start gap-2 md:ml-auto">
            <PeriodToggleGroup
              value={period}
              onChange={setPeriod}
              periods={LEGACY_DASHBOARD_PERIODS}
            />
            <RefreshButton
              onClick={refresh}
              loading={
                loadingScope ||
                refreshingScope ||
                loadingKpis ||
                refreshingKpis ||
                loadingDeliveries ||
                refreshingDeliveries ||
                loadingChart ||
                refreshingChart
              }
            />
          </div>
        </div>

        {selectedCondo ? (
          <>
            <PeriodScopeBanner period={period} condoName={scopeName} />
            <div className="w-full">
              <CardList<ICondominiumModulocker>
                data={modulockers}
                loading={loadingScope || refreshingScope}
                paginated={false}
                columns={4}
                emptyMessage="Nenhum modulocker vinculado a este condomínio"
                renderCard={(modulocker) => (
                  <ModulockerCard
                    data={modulocker}
                    status={
                      modulockerStatus.get(modulocker.id) ??
                      modulockerStatus.get(modulocker.serialNumber)
                    }
                    selected={modulocker.id === selectedModulockerId}
                    onSelect={() => toggleModulocker(modulocker.id)}
                  />
                )}
              />
            </div>
            <div className="flex justify-end">
              <Segmented
                value={chartView}
                options={CHART_VIEWS}
                onChange={setChartView}
              />
            </div>
            {loadingChart ? (
              <SkeletonCard mode="chart" />
            ) : (
              {
                movement: (
                  <MovementChart
                    labels={movement.labels}
                    series={movement.series}
                  />
                ),
                pickupTime: <PickupTimeChart pickupTime={pickupTime} />,
                heatmap: <HeatmapChart heatmap={heatmap} />
              }[chartView]
            )}
            <KpiCardsGrid kpis={kpis} loading={loadingKpis} />
            {loadingDeliveries ? (
              <SkeletonCard mode="section" columnCount={6} actionCount={0} />
            ) : (
              <DeliveriesCard
                deliveries={deliveries}
                today={
                  kpis && {
                    delivered: kpis.deliveries.today,
                    picked: kpis.pickups.today
                  }
                }
              />
            )}
            {loadingKpis ? (
              <SkeletonCard mode="section" columnCount={3} actionCount={0} />
            ) : (
              <NotDepositedCard notDeposited={kpis?.notDeposited} />
            )}
            {loadingKpis ? (
              <SkeletonCard mode="section" columnCount={4} actionCount={0} />
            ) : (
              <BoxesAvailableCard
                sizes={boxSizes}
                subtitle={
                  <OccupancyReading
                    occupancy={kpis?.occupancy}
                    modulockersTotal={kpis?.modulockers.total}
                  />
                }
              />
            )}
            <LegacyTransactionsListingCta
              {...(condoId && {
                path: `/condominiums/condominiums/transactions/${condoId}/lg`,
                from: currentPath
              })}
            />
          </>
        ) : (
          <EmptyState
            icon={<IconBox size={32} />}
            message="Selecione um condomínio para ver os modulockers"
          />
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export { DashboardList }
