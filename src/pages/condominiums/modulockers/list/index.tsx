import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { IconCloudUpload } from '@tabler/icons-react'
import {
  AddItemButton,
  CustomTable,
  FilterPills,
  IconButton,
  Modal,
  RefreshButton,
  Search,
  Tooltip,
  type FilterPillOption
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { useListingFilters } from '@/contexts/filters-context'
import { PageTitles } from '@/services/filters'
import { withoutUnknownClauses, withoutUnknownOrder } from '@/helpers/filters'
import {
  useModulockerSyncService,
  useServicesModulockerFilters,
  useServicesSearchModulockers
} from '../services'
import { customColumns, ModulockersContextMenu } from '../components'
import type { ICondoModulockerResponse } from '../../types'
import { commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'

const modulockersHeader: ContentHeader = commonHeaders.condominiums.modulockers

const STATE_PILLS: FilterPillOption[] = [
  { label: 'Ativo', attribute: 'state', operator: 'eq', value: '0' },
  { label: 'Inativo', attribute: 'state', operator: 'eq', value: '1' },
  { label: 'Excluído', attribute: 'state', operator: 'eq', value: '2' },
  { label: 'Bloqueado', attribute: 'state', operator: 'eq', value: '3' }
]

const ModulockersList = () => {
  const { theme, isMobile } = useTheme()
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const { activeFilters, filtersFetched } = useListingFilters()
  const [syncModal, setSyncModal] = useState(false)

  const { filterableAttributes, orderableAttributes } =
    useServicesModulockerFilters()

  const searchFilters = useMemo(
    () =>
      withoutUnknownOrder(
        withoutUnknownClauses(activeFilters, filterableAttributes),
        orderableAttributes
      ),
    [activeFilters, filterableAttributes, orderableAttributes]
  )

  const {
    modulockersData,
    modulockersInfo,
    searchModulockers,
    loadingModulockers,
    refreshingModulockers
  } = useServicesSearchModulockers(searchFilters)

  useDebouncedSearch(searchModulockers, [searchFilters, filtersFetched])

  const { postModulockerSync, loadingSync } = useModulockerSyncService()

  const modulockers = useMemo<ICondoModulockerResponse[]>(
    () => modulockersData ?? [],
    [modulockersData]
  )

  const columns = useMemo(
    () => (modulockers.length ? customColumns() : []),
    [modulockers]
  )

  const handleSync = async () => {
    await toast.promise(postModulockerSync(), {
      loading: 'Sincronizando modulockers...',
      success: 'Modulockers sincronizados com sucesso!',
      error: 'Falha ao sincronizar os modulockers.'
    })

    setSyncModal(false)
    searchModulockers()
  }

  const actions = (
    <div className="flex items-center justify-end gap-2">
      <Tooltip text="Sincronizar Modulockers">
        <IconButton onClick={() => setSyncModal(true)}>
          <IconCloudUpload size={20} color={theme.decoration.main} />
        </IconButton>
      </Tooltip>

      <RefreshButton
        onClick={() => searchModulockers()}
        loading={refreshingModulockers || loadingSync}
        desktopOnly
      />
    </div>
  )

  return (
    <ContentWrapper contentHeader={modulockersHeader}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => searchModulockers()}
            refreshing={refreshingModulockers || loadingSync}
            filters={PageTitles.CONDO_MODULOCKERS}
          />

          <div className="flex flex-col gap-1">
            <AddItemButton
              onClick={() => navigate('add', { state: { from: origin } })}
              permission={['backoffice']}
            />
            {isMobile && actions}
          </div>
        </div>

        <div className="flex justify-between gap-2">
          <FilterPills options={STATE_PILLS} required />
          {!isMobile && actions}
        </div>

        <CustomTable
          columns={columns}
          data={modulockers}
          loading={loadingModulockers || refreshingModulockers}
          paginated
          paginationInfo={modulockersInfo}
          renderRowAction={(row) => (
            <ModulockersContextMenu
              data={row.original}
              refetch={searchModulockers}
            />
          )}
        />

        <Modal
          open={syncModal}
          title="Sincronizar Modulockers"
          text="Confirma a sincronização do cadastro dos modulockers?"
          confirmText="Sincronizar"
          onClose={() => setSyncModal(false)}
          onConfirm={handleSync}
          loading={loadingSync}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { ModulockersList }
