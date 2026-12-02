import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  AddItemButton,
  DataTable,
  FilterPills,
  RefreshButton,
  Search,
  type FilterPillOption
} from '@/components/common'
import { PageTitles } from '@/services/filters'
import { useListingFilters } from '@/contexts/filters-context'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import {
  campaignStateLabel,
  CampaignState,
  isCampaignScheduled,
  type ICampaign
} from '../../types'
import { useServicesGetCampaigns } from '../services'
import { campaignColumns } from '../components'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const batchUpdateHeader: ContentHeader = commonHeaders.manufacturing.batchUpdate

// Ordem operacional: o que exige ação da fábrica primeiro.
const STATE_PILLS: FilterPillOption[] = [
  CampaignState.inProgress,
  CampaignState.errorOnAtLeastOne,
  CampaignState.notStarted,
  CampaignState.success
].map((state) => ({
  label: campaignStateLabel(state),
  attribute: 'campaignState',
  operator: 'eq',
  value: state
}))

const BatchUpdateList = () => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { theme } = useTheme()
  const { activeFilters } = useListingFilters()

  const {
    campaignsData,
    campaignsInfo,
    getCampaigns,
    isLoading,
    isValidating
  } = useServicesGetCampaigns(activeFilters)
  const fetching = isLoading || isValidating

  const columns = useMemo(() => campaignColumns(theme), [theme])

  // Destaque só no que pede atenção: falha em vermelho, agendada em âmbar.
  const rowAccent = (campaign: ICampaign) => {
    if (campaign.campaignState === CampaignState.errorOnAtLeastOne)
      return theme.text.error
    if (isCampaignScheduled(campaign)) return theme.text.warning
    return undefined
  }

  return (
    <ContentWrapper contentHeader={batchUpdateHeader}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => getCampaigns()}
            refreshing={fetching}
            filters={PageTitles.MANUFACTURING_BATCH_UPDATE}
          />
          <AddItemButton
            label="Nova campanha +"
            permission={['backoffice']}
            onClick={() =>
              navigate('/fabricacao/atualizacao-em-lote/add', {
                state: { from: origin }
              })
            }
          />
        </div>
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <FilterPills options={STATE_PILLS} allLabel="Todas" />
          <RefreshButton
            onClick={() => getCampaigns()}
            loading={fetching}
            desktopOnly
          />
        </div>
        <DataTable
          columns={columns}
          data={campaignsData ?? []}
          getRowKey={(campaign) => campaign.id}
          getRowAccentColor={rowAccent}
          loading={fetching}
          minWidth={1100}
          paginated
          paginationInfo={campaignsInfo}
          onRowClick={(campaign) =>
            navigate(`/fabricacao/atualizacao-em-lote/${campaign.id}`, {
              state: { from: origin }
            })
          }
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { BatchUpdateList }
