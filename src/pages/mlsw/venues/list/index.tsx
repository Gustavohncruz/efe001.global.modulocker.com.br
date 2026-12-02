import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AddItemButton,
  CardList,
  RefreshButton,
  Search
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useListingFilters } from '@/contexts/filters-context'
import { commonHeaders } from '@/helpers/headers'
import { PageTitles } from '@/services/filters'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import type { IMlswVenueCard } from '../../types'
import { ModalVenueForm, VenueCard, VenueOverviewPanel } from '../components'
import { useServicesSearchVenues } from '../services'
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const venuesHeader: ContentHeader = commonHeaders.mlsw.venues

const MlswVenuesList = () => {
  const { theme } = useTheme()
  const { activeFilters, filtersFetched } = useListingFilters()

  const navigate = useNavigate()
  const origin = useCurrentPathWithFilters()

  const [target, setTarget] = useState<Partial<IMlswVenueCard> | null>(null)
  const [opened, setOpened] = useState<IMlswVenueCard | null>(null)

  const {
    venuesData,
    venuesInfo,
    searchVenues,
    loadingVenues,
    refreshingVenues
  } = useServicesSearchVenues(activeFilters)
  const fetchingVenues = loadingVenues || refreshingVenues

  useDebouncedSearch(searchVenues, [activeFilters, filtersFetched])

  // Local com equipamento montado agora vem primeiro; entre os demais, o que
  // teve reserva mais recente.
  const ordered = useMemo<IMlswVenueCard[]>(() => {
    const list = [...((venuesData ?? []) as IMlswVenueCard[])]

    return list.sort((a, b) => {
      if (!!a.devicesNow !== !!b.devicesNow) return a.devicesNow ? -1 : 1

      const left = a.lastRentAt ? new Date(a.lastRentAt).getTime() : 0
      const right = b.lastRentAt ? new Date(b.lastRentAt).getTime() : 0

      return right - left
    })
  }, [venuesData])

  return (
    <ContentWrapper contentHeader={venuesHeader}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => searchVenues()}
            refreshing={fetchingVenues}
            filters={PageTitles.MLSW_VENUES}
          />

          <AddItemButton label="+ Incluir" onClick={() => setTarget({})} />
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-sm" style={{ color: theme.text.opacity }}>
            Eventos, feiras e shows por onde os equipamentos passam. Os locais
            com equipamento montado agora vêm primeiro.
          </span>

          <RefreshButton
            onClick={() => searchVenues()}
            loading={fetchingVenues}
            desktopOnly
          />
        </div>

        <CardList<IMlswVenueCard>
          skeletonCount={Number(activeFilters.limit) || undefined}
          data={ordered}
          loading={fetchingVenues}
          paginationInfo={venuesInfo}
          columns={3}
          renderCard={(venue) => (
            <VenueCard
              data={venue}
              onSelect={() => setOpened(venue)}
              onSettings={(venueId) =>
                navigate(`/mlsw/locais/${venueId}/settings`, {
                  state: { from: origin }
                })
              }
            />
          )}
        />

        <VenueOverviewPanel venue={opened} onClose={() => setOpened(null)} />

        <ModalVenueForm
          venue={target}
          onClose={(changed) => {
            setTarget(null)
            if (changed) searchVenues()
          }}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { MlswVenuesList }
