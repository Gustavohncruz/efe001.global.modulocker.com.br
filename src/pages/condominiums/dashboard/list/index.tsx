import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { IconChartHistogram } from '@tabler/icons-react'
import {
  EmptyState,
  MovementChart,
  RefreshButton,
  Spinner
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useGetCondoDashboardStats } from '@/services/condominiums'
import type { ContentHeader } from '@/types/common'
import {
  BoxesAvailableCard,
  CondoDashboardSelector,
  PeriodScopeBanner,
  PeriodToggleGroup,
  StatCardsGrid,
  TimingMetricsCard,
  TransactionsListingCta
} from '../components'
import type { TransactionIntervals } from '../types'
import { occupancyToBoxSizes, useShowCondoSelector } from '../helpers'
import { useServicesCondoContext } from '../../helpers/condo-context'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters, useOriginPath } from '@/hooks/useOriginPath'

const CONDO_LIST_PATH = '/condominiums/condominiums'

const dashboardHeader: ContentHeader = commonHeaders.condominiums.dashboard

const DashboardList = () => {
  const { condoId } = useParams<{ condoId: string }>()
  const condoListPath = useOriginPath(CONDO_LIST_PATH)
  const currentPath = useCurrentPathWithFilters()
  const [period, setPeriod] = useState<TransactionIntervals>('7d')

  const showSelector = useShowCondoSelector(condoId)
  const { condoName, loadingCondo } = useServicesCondoContext(condoId)

  const {
    data: stats,
    isLoading: loadingStats,
    isValidating: validatingStats,
    mutate: getStats
  } = useGetCondoDashboardStats(period, condoId)

  const loading = loadingStats || loadingCondo

  if (!condoId) {
    return (
      <ContentWrapper contentHeader={dashboardHeader}>
        <PageContent>
          <CondoDashboardSelector />

          <EmptyState
            className="flex-1"
            message="Não há informações disponíveis"
            icon={<IconChartHistogram size={40} />}
          />
        </PageContent>
      </ContentWrapper>
    )
  }

  return (
    <ContentWrapper
      contentHeader={
        showSelector
          ? dashboardHeader
          : {
              ...dashboardHeader,
              breadcrumbs: ['Condomínios', condoName],
              goBack: condoListPath
            }
      }
    >
      <PageContent>
        <Spinner active={loading} />

        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          {showSelector && <CondoDashboardSelector condoId={condoId} />}

          <div className="flex items-start gap-2 md:ml-auto">
            <PeriodToggleGroup value={period} onChange={setPeriod} />
            <RefreshButton
              onClick={() => getStats()}
              loading={loading || validatingStats}
            />
          </div>
        </div>

        <PeriodScopeBanner period={period} condoName={condoName} />

        {period !== '24h' && (
          <MovementChart
            labels={stats?.series?.labels}
            series={[
              { name: 'Entregas', data: stats?.series?.created ?? [] },
              { name: 'Retiradas', data: stats?.series?.picked ?? [] },
              { name: 'Coletadas', data: stats?.series?.collected ?? [] },
              { name: 'Canceladas', data: stats?.series?.canceled ?? [] },
              { name: 'Falhas', data: stats?.series?.failed ?? [] }
            ]}
          />
        )}
        <StatCardsGrid stats={stats} />
        <TimingMetricsCard summary={stats?.summary} />
        <BoxesAvailableCard sizes={occupancyToBoxSizes(stats?.occupancy)} />
        <TransactionsListingCta
          path={`/condominiums/condominiums/transactions/${condoId}`}
          from={currentPath}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { DashboardList }
