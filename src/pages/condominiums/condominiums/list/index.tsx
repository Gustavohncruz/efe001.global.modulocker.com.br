import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconCloudUpload } from '@tabler/icons-react'
import {
  AddItemButton,
  CardList,
  IconButton,
  RefreshButton,
  Search,
  Tooltip
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import type { ICondoCardData } from '../../types'
import { useListingFilters } from '@/contexts/filters-context'
import { PageTitles } from '@/services/filters'
import { useLoginStore } from '@/store'
import { useTheme } from '@/theme'
import {
  useCondominiumsActions,
  useSearchCondominiumsService
} from '../services'
import { CondominiumCard, CondominiumFilters } from '../components'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'

const condominiumsHeader: ContentHeader =
  commonHeaders.condominiums.condominiums

const CondominiumsList = () => {
  const { activeFilters, filtersFetched } = useListingFilters()
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { theme, isMobile } = useTheme()

  const [filtersOpen, setFiltersOpen] = useState(false)

  const isBackoffice = useLoginStore().currentAccount?.type === 'backoffice'

  const {
    condosData,
    condosInfo,
    searchCondos,
    loadingCondos,
    refreshingCondos
  } = useSearchCondominiumsService(activeFilters)

  useDebouncedSearch(searchCondos, [activeFilters, filtersFetched])

  const { postCondoSync, loadingSync } = useCondominiumsActions()

  const data = useMemo(
    () => ({
      list: condosData || [],
      info: condosInfo
    }),
    [condosData, condosInfo]
  )

  const refreshing = useMemo(
    () => refreshingCondos || loadingSync,
    [refreshingCondos, loadingSync]
  )

  const handleSync = () => {
    toast
      .promise(postCondoSync(), {
        loading: 'Sincronizando...',
        success: 'Condomínios sincronizados com sucesso!',
        error: 'Falha ao sincronizar condomínios.'
      })
      .then(() => searchCondos())
  }

  const actions = (
    <div className="flex items-center justify-end gap-2">
      {isBackoffice && (
        <Tooltip text="Sincronizar Condomínios">
          <IconButton onClick={handleSync}>
            <IconCloudUpload size={20} color={theme.decoration.main} />
          </IconButton>
        </Tooltip>
      )}

      <RefreshButton
        onClick={() => searchCondos()}
        loading={refreshing}
        desktopOnly
      />
    </div>
  )

  return (
    <ContentWrapper contentHeader={condominiumsHeader}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => searchCondos()}
            refreshing={refreshing}
            filters={PageTitles.CONDOMINIUMS}
            noSortByButton
            filtersOpen={filtersOpen}
            onToggleFilters={() => setFiltersOpen((prev) => !prev)}
          />

          <div className="flex flex-col gap-1">
            <AddItemButton
              onClick={() => navigate('add', { state: { from: origin } })}
              permission={['backoffice']}
            />
            {isMobile && actions}
          </div>
        </div>

        {!isMobile && actions}

        <CondominiumFilters
          open={filtersOpen}
          resultsCount={data.info?.total}
        />

        <CardList<ICondoCardData>
          skeletonCount={Number(activeFilters.limit) || undefined}
          data={data.list}
          loading={loadingCondos || refreshingCondos}
          paginationInfo={data.info}
          renderCard={(condo) => (
            <CondominiumCard data={condo} refetch={searchCondos} />
          )}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { CondominiumsList }
