/* eslint-disable @typescript-eslint/no-explicit-any */

import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  AddItemButton,
  CustomTable,
  RefreshButton,
  Search
} from '@/components/common'
import { PageTitles } from '@/services/filters'
import { useListingFilters } from '@/contexts/filters-context'
import { useNavigate } from 'react-router-dom'
import type { ContentHeader } from '@/types/common'
import { useServicesGetVoltsCampaign } from '../services'
import { CampaignContextMenu, customColumns } from '../components'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const campaignHeader: ContentHeader = commonHeaders.voltstation.campaign

const CampaignList = () => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { activeFilters } = useListingFilters()

  const {
    campaignData,
    campaignInfo,
    getVoltsCampaign,
    loadingCampaign,
    refreshingCampaign
  } = useServicesGetVoltsCampaign(activeFilters)
  const fetchingCampaign = loadingCampaign || refreshingCampaign

  const data = useMemo(
    () => ({
      list: campaignData || [],
      info: campaignInfo
    }),
    [campaignData, campaignInfo]
  )

  const columns = useMemo<ColumnDef<any>[]>(
    () => (data?.list?.length ? customColumns() : []),
    [data]
  )


  return (
    <ContentWrapper contentHeader={campaignHeader}>
      <PageContent>
        <div className="flex justify-between items-start gap-2">
          <Search
            onRefresh={() => getVoltsCampaign()}
            refreshing={fetchingCampaign}
            filters={PageTitles.VOLTS_CAMPAIGNS}
          />
          <AddItemButton
            label="+ Incluir"
            permission={['backoffice', 'voltstationManager']}
            onClick={() =>
              navigate('/voltstation/campaign/add', { state: { from: origin } })
            }
          />
        </div>
        <div className="flex justify-end items-center w-full">
          <RefreshButton
            onClick={() => getVoltsCampaign()}
            loading={fetchingCampaign}
            desktopOnly
          />
        </div>
        <CustomTable
          columns={columns}
          data={data?.list ?? []}
          loading={fetchingCampaign}
          paginated={true}
          paginationInfo={data?.info}
          renderRowAction={({ original }) => (
            <CampaignContextMenu data={original} refetch={getVoltsCampaign} />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { CampaignList }
