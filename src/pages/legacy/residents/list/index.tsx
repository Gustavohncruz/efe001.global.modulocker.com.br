import { useEffect, useMemo } from 'react'
import {
  CardList,
  EmptyState,
  RefreshButton,
  Search
} from '@/components/common'
import { Button } from '@/components/form'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { useListingFilters } from '@/contexts/filters-context'
import { PageTitles } from '@/services/filters'
import { commonHeaders } from '@/helpers/headers'
import type { ILegacyUserRow } from '@/pages/condominiums/types'
import { useServicesGetLegacyResidents } from '../services'
import { LegacyResidentCard } from '../components'
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'

const SEARCH_PLACEHOLDER = 'Pesquisa por nome, telefone, CPF ou unidade'

const legacyResidentsHeader = () =>
  ({ ...commonHeaders.legacy.residents }) as ContentHeader

const LegacyResidentsList = () => {
  const {
    activeFilters,
    filtersFetched,
    setSearchPlaceholder,
    setFiltersFetched
  } = useListingFilters()

  useEffect(() => {
    setSearchPlaceholder(SEARCH_PLACEHOLDER)
    setFiltersFetched(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const {
    residentsData,
    residentsInfo,
    getLegacyResidents,
    loadingResidents,
    refreshingResidents,
    residentsError
  } = useServicesGetLegacyResidents(activeFilters)
  const fetchingResidents = loadingResidents || refreshingResidents

  useDebouncedSearch(getLegacyResidents, [activeFilters], filtersFetched)

  const data = useMemo(
    () => ({ list: residentsData, info: residentsInfo }),
    [residentsData, residentsInfo]
  )

  return (
    <ContentWrapper contentHeader={legacyResidentsHeader()}>
      <PageContent>
        <div className="mb-3.5 flex items-start justify-between gap-2">
          <Search
            onRefresh={() => getLegacyResidents()}
            refreshing={fetchingResidents}
            filters={PageTitles.LEGACY_RESIDENTS}
            noFilterButton
            noSortByButton
          />
          <RefreshButton
            onClick={() => getLegacyResidents()}
            loading={fetchingResidents}
            desktopOnly
          />
        </div>

        {residentsError && !data.list?.length ? (
          <div className="flex flex-col items-center gap-3">
            <EmptyState
              message="Não foi possível carregar os moradores."
              className="w-full"
            />
            <Button
              label="Tentar de novo"
              variant="outline"
              onClick={() => getLegacyResidents()}
            />
          </div>
        ) : (
          <CardList<ILegacyUserRow>
            skeletonCount={Number(activeFilters.limit) || undefined}
            data={data.list ?? []}
            loading={fetchingResidents}
            paginationInfo={data.info}
            columns={3}
            renderCard={(resident) => <LegacyResidentCard data={resident} />}
          />
        )}
      </PageContent>
    </ContentWrapper>
  )
}

export { LegacyResidentsList }
