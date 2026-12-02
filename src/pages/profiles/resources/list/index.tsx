import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { IconFileExport, IconFileImport } from '@tabler/icons-react'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import {
  AddItemButton,
  CardList,
  RefreshButton,
  Search,
  SelectionToolbar
} from '@/components/common'
import { Button } from '@/components/form'
import { useListingFilters } from '@/contexts/filters-context'
import { useSelection } from '@/hooks/useSelection'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'
import { commonHeaders } from '@/helpers/headers'
import { PageTitles } from '@/services/filters'
import { ModalImportResources, ResourceCard } from '../components'
import {
  useServicesResourcesTransfer,
  useServicesSearchResources
} from '../services'
import { downloadJson } from '../transformers'

const ResourcesList = () => {
  const navigate = useNavigate()
  const origin = useCurrentPathWithFilters()
  const { activeFilters } = useListingFilters()

  const [importOpen, setImportOpen] = useState(false)

  const {
    resourcesData,
    resourcesInfo,
    searchResources,
    loadingResources,
    refreshingResources
  } = useServicesSearchResources(activeFilters)
  const fetchingResources = loadingResources || refreshingResources

  const { exportResources, importResources } = useServicesResourcesTransfer()

  const ids = useMemo(() => resourcesData.map((item) => item.id), [resourcesData])
  const { selected, count, toggle, toggleAll, clear } = useSelection(ids)

  const handleExport = () =>
    toast
      .promise(exportResources(selected), {
        loading: 'Montando o arquivo...',
        success: 'Resources exportados!'
      })
      .then((file) => {
        downloadJson(file, `resources-${new Date().toISOString().slice(0, 10)}.json`)
        clear()
      })

  const handleImport = async (file: File) => {
    const report = await importResources(file)
    searchResources()
    return report
  }

  return (
    <ContentWrapper contentHeader={commonHeaders.profiles.resources}>
      <PageContent>
        <div className="flex items-start justify-between gap-2">
          <Search
            onRefresh={() => searchResources()}
            refreshing={fetchingResources}
            filters={PageTitles.PROFILE_RESOURCES}
          />
          <div className="flex items-center gap-2">
            <Button
              label="Importar"
              variant="outline"
              icon={<IconFileImport size={16} />}
              onClick={() => setImportOpen(true)}
            />
            <AddItemButton
              label="Adicionar"
              onClick={() => navigate('add', { state: { from: origin } })}
            />
          </div>
        </div>

        <div className="flex w-full items-center gap-2">
          <SelectionToolbar
            total={resourcesData.length}
            selectedCount={count}
            onToggleAll={toggleAll}
            actions={[
              {
                key: 'export',
                icon: <IconFileExport size={18} />,
                label: 'Exportar',
                onClick: handleExport
              }
            ]}
          />
          <div className="ml-auto">
            <RefreshButton
              onClick={() => searchResources()}
              loading={fetchingResources}
              desktopOnly
            />
          </div>
        </div>

        <CardList
          skeletonCount={Number(activeFilters.limit) || undefined}
          data={resourcesData}
          renderCard={(resource) => (
            <ResourceCard
              data={resource}
              selected={selected.includes(resource.id)}
              onSelect={() => toggle(resource.id)}
              refetch={() => searchResources()}
            />
          )}
          loading={fetchingResources}
          paginationInfo={resourcesInfo}
          columns={3}
        />

        <ModalImportResources
          open={importOpen}
          onClose={() => setImportOpen(false)}
          onImport={handleImport}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { ResourcesList }
