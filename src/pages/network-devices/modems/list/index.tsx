import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { IconMap } from '@tabler/icons-react'
import { Button } from '@/components/form'
import {
  AddItemButton,
  CardList,
  InfoBanner,
  RefreshButton,
  Search
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useFilterKeys } from '@/hooks/useFilterKeys'
import { commonHeaders } from '@/helpers/headers'
import { PageTitles } from '@/services/filters'
import type { ContentHeader } from '@/types/common'
import { ModemCard, SiteFilter } from '../components'
import {
  MODEM_FLEET_LIMIT,
  MODEM_SITE_FILTER_KEY
} from '@/services/network-devices'
import {
  useServicesInstallationSites,
  useServicesSearchModems
} from '../services'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const modemsHeader: ContentHeader = commonHeaders.networkDevices.modems

const ModemsList = () => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { activeFilters, setKeys } = useFilterKeys()

  const siteId = (activeFilters[MODEM_SITE_FILTER_KEY] as string) ?? ''

  const selectSite = (id: string) =>
    setKeys(
      [MODEM_SITE_FILTER_KEY],
      id ? { [MODEM_SITE_FILTER_KEY]: id } : undefined
    )

  const {
    modemsData,
    modemsInfo,
    modemsTruncated,
    searchModems,
    loadingModems,
    refreshingModems
  } = useServicesSearchModems(activeFilters)
  const fetchingModems = loadingModems || refreshingModems

  const { sites, loadingSites, refetchSites } = useServicesInstallationSites()

  const data = useMemo(
    () => ({ list: modemsData || [], info: modemsInfo }),
    [modemsData, modemsInfo]
  )

  return (
    <ContentWrapper contentHeader={modemsHeader}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => searchModems()}
            refreshing={fetchingModems}
            filters={PageTitles.NETWORK_DEVICES_MODEMS}
          />

          <div className="flex items-center gap-2">
            <Button
              label="Mapa"
              variant="outline"
              icon={<IconMap size={16} />}
              onClick={() =>
                navigate('/network-devices/map', { state: { from: origin } })
              }
            />
            <AddItemButton
              label="Adicionar"
              onClick={() => navigate('add', { state: { from: origin } })}
            />
          </div>
        </div>

        <div className="flex w-full items-center gap-2">
          <SiteFilter
            sites={sites}
            value={siteId}
            onChange={selectSite}
            loading={loadingSites}
          />
          <div className="ml-auto">
            <RefreshButton
              onClick={() => searchModems()}
              loading={fetchingModems}
              desktopOnly
            />
          </div>
        </div>

        {modemsTruncated && (
          <InfoBanner variant="warning">
            {`A frota passa de ${MODEM_FLEET_LIMIT} modens: o filtro por local considera só os ${MODEM_FLEET_LIMIT} primeiros da busca.`}
          </InfoBanner>
        )}

        <CardList
          skeletonCount={Number(activeFilters.limit) || undefined}
          data={data.list}
          renderCard={(modem) => (
            <ModemCard
              data={modem}
              site={sites.find((item) => item.id === modem.siteId)}
              refetch={() => {
                searchModems()
                refetchSites()
              }}
            />
          )}
          loading={fetchingModems}
          paginated={true}
          paginationInfo={data.info}
          columns={3}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { ModemsList }
