import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconCloudUpload } from '@tabler/icons-react'
import {
  AddItemButton,
  CardList,
  IconButton,
  InfoBanner,
  Modal,
  RefreshButton,
  Segmented,
  Tooltip
} from '@/components/common'
import { SearchContainer, Select } from '@/components/form'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { AccountType, ContentHeader } from '@/types/common'
import { useListingFilters } from '@/contexts/filters-context'
import debounce from '@/helpers/debounce'
import {
  countActiveFilters,
  searchInputValue,
  withoutUnknownClauses,
  withoutUnknownOrder
} from '@/helpers/filters'
import { useFilterKeys } from '@/hooks/useFilterKeys'
import { LEGACY_ORDERABLE_ATTRIBUTES } from '@/services/legacy/condo-admin-users'
import { useLoginStore } from '@/store'
import { useTheme } from '@/theme'
import type { IResidentListItem } from '../../types'
import { ENROLL_PHONE_KEY, EnrollsTab } from '../../resident-enrolls/components'
import { useServicesCondoContext } from '../../helpers/condo-context'
import { useServicesCondoSelectOptions } from '../../helpers/condo-options'
import {
  useServicesResidentApprovals,
  useServicesResidentFilters,
  useServicesResidentReindex,
  useServicesSearchLegacyResidents,
  useServicesSearchResidents
} from '../services'
import {
  ApprovalsTab,
  RESIDENT_CONDO_KEY,
  RESIDENT_DEFAULT_ORDER,
  ResidentCard,
  ResidentFilters,
  ResidentsBulkModal,
  RetryState
} from '../components'
import { useAgentAccess } from '../../agents/hooks'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'

interface ResidentsListProps {
  buildHeader: (condoName: string) => ContentHeader
  editPath?: (residentId: string) => string
  legacyEditPath?: (residentId: string, condoId: string) => string
}

export type ResidentsTab = 'residents' | 'enrolls' | 'approvals'

export const RESIDENTS_TAB_KEY = 'tab'

const CONDO_CLAUSE = RESIDENT_CONDO_KEY

/**
 * @param filters filtros ativos, compartilhados entre as abas
 * @param orderable atributos que a busca de destinatários sabe ordenar
 * @returns os filtros com a ordenação da aba; a que sobrou de outra aba vira a
 * alfabética
 */
const withResidentOrder = (
  filters: Record<string, unknown>,
  orderable: Set<string>
) => {
  const known = withoutUnknownOrder(filters, orderable)
  const hasOrder = Object.keys(known).some((key) => key.startsWith('order['))
  return hasOrder ? known : { ...known, ...RESIDENT_DEFAULT_ORDER }
}

const REINDEX_PERMISSION: AccountType[] = ['backoffice']

const ResidentsList = ({
  buildHeader,
  editPath,
  legacyEditPath
}: ResidentsListProps) => {
  const { condominiumId } = useParams<{ condominiumId: string }>()
  const {
    activeFilters,
    filtersFetched,
    setFiltersFetched,
    setActiveSearchFilterNoRegex
  } = useListingFilters()
  const { setKeys } = useFilterKeys()

  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { theme, isMobile } = useTheme()
  const { currentAccount } = useLoginStore()

  const [reindexModal, setReindexModal] = useState(false)
  const [bulkModal, setBulkModal] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const canReindex = REINDEX_PERMISSION.includes(
    currentAccount?.type as AccountType
  )

  const { isDevops } = useAgentAccess()

  const requestedTab = activeFilters[RESIDENTS_TAB_KEY] as
    | ResidentsTab
    | undefined
  const tab: ResidentsTab =
    requestedTab === 'approvals' || requestedTab === 'enrolls'
      ? requestedTab
      : 'residents'

  const setTab = (next: ResidentsTab) =>
    setKeys(
      [RESIDENTS_TAB_KEY],
      next === 'residents' ? undefined : { [RESIDENTS_TAB_KEY]: next }
    )

  useEffect(() => {
    setFiltersFetched(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const condoId =
    condominiumId ?? (activeFilters[CONDO_CLAUSE] as string | undefined)

  const {
    condo,
    condoName: scopedCondoName,
    condoPlatform = 'new',
    condoEnrollMode,
    loadingCondo
  } = useServicesCondoContext(condoId)

  const isLegacy = Boolean(condoId) && condoPlatform === 'legacy'

  const { filterableAttributes, orderableAttributes } =
    useServicesResidentFilters()

  const searchFilters = useMemo(
    () => ({
      ...withResidentOrder(
        withoutUnknownClauses(activeFilters, filterableAttributes),
        orderableAttributes
      ),
      ...(condominiumId && { [CONDO_CLAUSE]: condominiumId })
    }),
    [activeFilters, filterableAttributes, orderableAttributes, condominiumId]
  )

  const legacyFilters = useMemo(
    () => ({
      ...withResidentOrder(activeFilters, LEGACY_ORDERABLE_ATTRIBUTES),
      ...(condoId && { [CONDO_CLAUSE]: condoId })
    }),
    [activeFilters, condoId]
  )

  const {
    residentsData,
    residentsInfo,
    searchResidents,
    loadingResidents,
    refreshingResidents,
    residentsError
  } = useServicesSearchResidents(searchFilters)

  const {
    legacyResidentsData,
    legacyResidentsInfo,
    searchLegacyResidents,
    loadingLegacyResidents,
    refreshingLegacyResidents,
    legacyResidentsError
  } = useServicesSearchLegacyResidents(legacyFilters)

  const showResidents = tab === 'residents'

  const search = () => (isLegacy ? searchLegacyResidents() : searchResidents())

  useDebouncedSearch(
    search,
    [searchFilters, legacyFilters, filtersFetched, isLegacy],
    showResidents && !loadingCondo
  )

  const { postResidentReindex, loadingReindex } = useServicesResidentReindex()

  const { approvalsData } = useServicesResidentApprovals(
    condoId,
    condoId && !loadingCondo ? condoPlatform : undefined
  )

  const { condoOptions } = useServicesCondoSelectOptions(undefined, {
    enabled: tab === 'approvals' && !condominiumId
  })

  const data = useMemo(
    () =>
      isLegacy
        ? { list: legacyResidentsData ?? [], info: legacyResidentsInfo }
        : { list: residentsData ?? [], info: residentsInfo },
    [
      isLegacy,
      legacyResidentsData,
      legacyResidentsInfo,
      residentsData,
      residentsInfo
    ]
  )

  const loadingList =
    loadingCondo || (isLegacy ? loadingLegacyResidents : loadingResidents)
  const refreshingList = isLegacy
    ? refreshingLegacyResidents
    : refreshingResidents
  const fetchingList = loadingList || refreshingList
  const listError = isLegacy ? legacyResidentsError : residentsError

  const condoName = condominiumId ? scopedCondoName : ''

  const activeFiltersCount = useMemo(
    () => countActiveFilters(activeFilters, [RESIDENTS_TAB_KEY]),
    [activeFilters]
  )

  const enrollFiltersCount = useMemo(
    () =>
      countActiveFilters(activeFilters, [RESIDENTS_TAB_KEY, ENROLL_PHONE_KEY]),
    [activeFilters]
  )

  const handleSearch = useMemo(
    () =>
      debounce((e: React.ChangeEvent<HTMLInputElement>) => {
        setActiveSearchFilterNoRegex(encodeURIComponent(e.target.value.trim()))
      }),
    [setActiveSearchFilterNoRegex]
  )

  const handleEnrollSearch = useMemo(
    () =>
      debounce((e: React.ChangeEvent<HTMLInputElement>) => {
        const digits = e.target.value.replace(/\D/g, '')
        setKeys(
          [ENROLL_PHONE_KEY],
          digits ? { [ENROLL_PHONE_KEY]: digits } : undefined
        )
      }),
    [setKeys]
  )

  const handleReindex = async () => {
    await toast.promise(postResidentReindex(), {
      loading: 'Reindexando destinatários...',
      success: 'Reindexação enfileirada com sucesso!',
      error: 'Falha ao reindexar os destinatários.'
    })

    setReindexModal(false)
    searchResidents()
  }

  const approvalsCount = approvalsData?.length ?? 0

  const tabs = [
    { value: 'residents' as const, label: 'Destinatários' },
    { value: 'enrolls' as const, label: 'Convites' },
    {
      value: 'approvals' as const,
      label: approvalsCount ? `Aprovações (${approvalsCount})` : 'Aprovações'
    }
  ]

  const actions = (
    <div className="flex items-center justify-end gap-2">
      {canReindex && !isLegacy && (
        <Tooltip text="Reindexar busca de destinatários">
          <IconButton onClick={() => setReindexModal(true)}>
            <IconCloudUpload size={20} color={theme.decoration.main} />
          </IconButton>
        </Tooltip>
      )}

      <RefreshButton
        onClick={() => search()}
        loading={fetchingList || loadingReindex}
      />
    </div>
  )

  const invitePath = isLegacy
    ? `/condominiums/condominiums/legacy-complements/add/${condominiumId}`
    : `/condominiums/condominiums/resident-enrolls/add/${condominiumId}`

  const directPath = `/condominiums/condominiums/residents/add/${condominiumId}`

  const insertPath = '/condominiums/residents/add'

  const enrollsDirectly = condoEnrollMode === 'direct'

  const goTo = (path: string) => navigate(path, { state: { from: origin } })

  const inviteButton = condominiumId && !loadingCondo && !enrollsDirectly && (
    <AddItemButton label="+ Convidar" onClick={() => goTo(invitePath)} />
  )

  const addButton = condominiumId ? (
    !loadingCondo &&
    (enrollsDirectly ? (
      <AddItemButton label="+ Adicionar" onClick={() => goTo(directPath)} />
    ) : (
      inviteButton
    ))
  ) : (
    <AddItemButton label="+ Adicionar" onClick={() => goTo(insertPath)} />
  )

  const residentsBody = () => {
    if (listError && !data.list.length && !fetchingList)
      return (
        <RetryState
          message="Não foi possível carregar os destinatários."
          onRetry={() => search()}
        />
      )

    return (
      <CardList<IResidentListItem>
        skeletonCount={Number(activeFilters.limit) || undefined}
        data={data.list}
        loading={fetchingList}
        paginationInfo={data.info}
        columns={3}
        renderCard={(resident) => (
          <ResidentCard
            data={resident}
            refetch={search}
            editPath={editPath}
            legacyEditPath={legacyEditPath}
          />
        )}
      />
    )
  }

  return (
    <ContentWrapper contentHeader={buildHeader(condoName)}>
      <PageContent>
        <div className="mb-3.5">
          <Segmented<ResidentsTab>
            value={tab}
            options={tabs}
            onChange={setTab}
          />
        </div>

        {tab === 'enrolls' && (
          <>
            <div className="mb-3.5 flex flex-col items-start justify-between gap-2 md:flex-row">
              <SearchContainer
                className="md:w-1/2"
                placeholder="Buscar por telefone"
                defaultValue={String(activeFilters[ENROLL_PHONE_KEY] ?? '')}
                onChange={handleEnrollSearch}
                activeFiltersCount={enrollFiltersCount}
                onToggleFilters={() => setFiltersOpen((prev) => !prev)}
              />
              {inviteButton}
            </div>
            <EnrollsTab condoId={condominiumId} filtersOpen={filtersOpen} />
          </>
        )}

        {tab === 'approvals' && (
          <>
            {!condominiumId && (
              <div className="mb-3.5 w-full sm:w-72">
                <Select
                  placeholder="Escolha um condomínio"
                  value={condoId ?? ''}
                  onChange={(value) =>
                    setKeys(
                      [CONDO_CLAUSE, 'residentKindValueIds[eq]', 'unit[like]'],
                      value ? { [CONDO_CLAUSE]: value } : undefined
                    )
                  }
                  options={condoOptions}
                  searchable
                />
              </div>
            )}
            <ApprovalsTab
              condoId={loadingCondo ? undefined : condoId}
              platform={condoId ? condoPlatform : undefined}
              onDecided={search}
            />
          </>
        )}

        {showResidents && (
          <>
            <div className="mb-3.5 flex flex-col items-start justify-between gap-2 md:flex-row">
              <SearchContainer
                className="md:w-1/2"
                placeholder="Buscar por nome, telefone, condomínio ou unidade"
                defaultValue={searchInputValue(activeFilters.search)}
                onChange={handleSearch}
                activeFiltersCount={activeFiltersCount}
                onToggleFilters={() => setFiltersOpen((prev) => !prev)}
              />
              <div className="flex w-full items-center justify-between gap-2 md:w-auto">
                {isMobile && actions}
                {addButton}
              </div>
            </div>

            {!isMobile && (
              <div className="mb-3.5 flex justify-end">{actions}</div>
            )}

            <ResidentFilters
              open={filtersOpen}
              resultsCount={data.info?.total}
              platform={isLegacy ? 'legacy' : 'new'}
              scopedCondoId={condominiumId}
            />

            {isLegacy && condo?.activated && (
              <div className="mb-3.5">
                <InfoBanner variant="warning">
                  Este condomínio ainda está na plataforma legada, mas já foi
                  ativado nos modulockers: o roteamento pode já tratá-lo como da
                  plataforma nova. Confira a plataforma do condomínio.
                </InfoBanner>
              </div>
            )}

            {residentsBody()}
          </>
        )}

        {isDevops && bulkModal && (
          <ResidentsBulkModal
            condoId={condominiumId}
            onClose={() => setBulkModal(false)}
            onSaved={searchResidents}
          />
        )}

        <Modal
          open={reindexModal}
          title="Reindexar destinatários"
          text="A reindexação recria o índice de busca dos destinatários e pode levar alguns minutos. Confirma?"
          confirmText="Reindexar"
          onClose={() => setReindexModal(false)}
          onConfirm={handleReindex}
          loading={loadingReindex}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { ResidentsList }
