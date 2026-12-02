import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { IconRefresh } from '@tabler/icons-react'
import {
  AddItemButton,
  CardList,
  EmptyState,
  RefreshButton,
  Search,
  type ISortByOption
} from '@/components/common'
import { Button } from '@/components/form'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useListingFilters } from '@/contexts/filters-context'
import {
  countActiveFilters,
  withoutUnknownClauses,
  withoutUnknownOrder
} from '@/helpers/filters'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters, useOriginPath } from '@/hooks/useOriginPath'
import { PageTitles } from '@/services/filters'
import type { ContentHeader } from '@/types/common'
import { ImportCard, ImportFilters } from '../components'
import { IMPORTS_BASE_PATH } from '../constants'
import { useServicesImportFilters, useServicesSearchImports } from '../services'
import { useServicesCondoContext } from '../../helpers/condo-context'
import { useServicesCondoOptions } from '../../helpers/condo-options'
import type { IImportFeedItem } from '../../types'
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'

const CONDO_CLAUSE = 'importCondoId[eq]'

const SORT_OPTIONS: ISortByOption[] = [
  {
    attribute: 'importCreatedAt',
    label: 'Data do envio Decrescente',
    ordenation: 'desc'
  },
  {
    attribute: 'importCreatedAt',
    label: 'Data do envio Crescente',
    ordenation: 'asc'
  },
  {
    attribute: 'importSituation',
    label: 'Situação Crescente',
    ordenation: 'asc'
  },
  {
    attribute: 'importSituation',
    label: 'Situação Decrescente',
    ordenation: 'desc'
  }
]

export const ResidentImportsList = () => {
  const { condominiumId } = useParams<{ condominiumId?: string }>()
  const navigate = useNavigate()
  const origin = useCurrentPathWithFilters()
  const condoListPath = useOriginPath('/condominiums/condominiums')

  const { activeFilters } = useListingFilters()

  const [filtersOpen, setFiltersOpen] = useState(false)

  const { condoOptions, loadingCondos } = useServicesCondoOptions({
    enabled: !condominiumId
  })
  const { condoName } = useServicesCondoContext(condominiumId)
  const { filterableAttributes, orderableAttributes, filtersReady } =
    useServicesImportFilters()

  const searchFilters = useMemo(
    () => ({
      ...withoutUnknownOrder(
        withoutUnknownClauses(activeFilters, filterableAttributes),
        orderableAttributes
      ),
      ...(condominiumId && { [CONDO_CLAUSE]: condominiumId })
    }),
    [activeFilters, filterableAttributes, orderableAttributes, condominiumId]
  )

  const {
    imports,
    importsInfo,
    searchImports,
    importsFailed,
    loadingImports,
    refreshingImports,
    pollingImports
  } = useServicesSearchImports(searchFilters)

  const fetchingImports =
    loadingImports || (refreshingImports && !pollingImports)

  useDebouncedSearch(searchImports, [searchFilters], filtersReady)

  const activeFiltersCount = countActiveFilters(activeFilters)

  const showCondo = !condominiumId && condoOptions.length !== 1

  const filtered = activeFiltersCount > 0 || Boolean(activeFilters.search)

  const header: ContentHeader = condominiumId
    ? childHeader(commonHeaders.condominiums.residentImports, {
        title: 'Importações de Destinatários',
        goBack: condoListPath,
        crumb: condoName || undefined
      })
    : commonHeaders.condominiums.residentImports

  const open = (item: IImportFeedItem) => {
    const to = item.planId
      ? `${IMPORTS_BASE_PATH}/${item.condo.id}/plan/${item.planId}`
      : `${IMPORTS_BASE_PATH}/${item.condo.id}/detail/${item.importId}`

    navigate(to, { state: { from: origin } })
  }

  const handleNew = () => {
    const condoId =
      condominiumId ?? (activeFilters[CONDO_CLAUSE] as string | undefined)

    navigate(
      condoId
        ? `${IMPORTS_BASE_PATH}/new/${condoId}`
        : `${IMPORTS_BASE_PATH}/new`,
      { state: { from: origin } }
    )
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            filters={PageTitles.CONDO_RESIDENT_IMPORTS}
            sortOptions={SORT_OPTIONS}
            filtersOpen={filtersOpen}
            onToggleFilters={() => setFiltersOpen((prev) => !prev)}
            onRefresh={() => void searchImports()}
            refreshing={fetchingImports}
          />

          <AddItemButton onClick={handleNew} />
        </div>

        <div className="flex w-full items-center justify-end">
          <RefreshButton
            onClick={() => void searchImports()}
            loading={fetchingImports}
            desktopOnly
          />
        </div>

        <ImportFilters
          open={filtersOpen}
          resultsCount={importsInfo?.total}
          condoOptions={condoOptions}
          loadingCondos={loadingCondos}
          showCondo={showCondo}
        />

        {importsFailed ? (
          <div className="flex flex-col items-center gap-3">
            <EmptyState
              className="w-full"
              message="Não foi possível carregar as importações"
            />
            <Button
              label="Tentar de novo"
              variant="outline"
              icon={<IconRefresh size={16} />}
              disabled={refreshingImports}
              onClick={() => void searchImports()}
            />
          </div>
        ) : (
          <CardList<IImportFeedItem>
            skeletonCount={Number(activeFilters.limit) || undefined}
            data={imports}
            loading={fetchingImports}
            paginationInfo={importsInfo}
            columns={3}
            emptyMessage={
              filtered
                ? 'Nenhuma importação com esse filtro'
                : 'Nenhuma importação por aqui ainda'
            }
            renderCard={(item) => <ImportCard data={item} onOpen={open} />}
          />
        )}
      </PageContent>
    </ContentWrapper>
  )
}
