import { useState } from 'react'
import {
  AddItemButton,
  CardList,
  FilterPills,
  RefreshButton,
  type FilterPillOption
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { useListingFilters } from '@/contexts/filters-context'
import { commonHeaders } from '@/helpers/headers'
import {
  AssetCard,
  ModalSaveAsset,
  assetKindLabel,
  assetStatusLabel
} from '../components'
import { useServicesGetAssets } from '../services'

const kindPills: FilterPillOption[] = Object.entries(assetKindLabel).map(
  ([value, label]) => ({ label, attribute: 'kind', operator: 'eq', value })
)

const statusPills: FilterPillOption[] = Object.entries(assetStatusLabel).map(
  ([value, label]) => ({ label, attribute: 'status', operator: 'eq', value })
)

const AssetsList = () => {
  const [modalOpen, setModalOpen] = useState(false)

  const { activeFilters } = useListingFilters()

  const { assets, loadingAssets, refreshingAssets, getAssets } =
    useServicesGetAssets(activeFilters)
  const fetchingAssets = loadingAssets || refreshingAssets

  return (
    <ContentWrapper contentHeader={commonHeaders.networkDevices.assets}>
      <PageContent>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-2">
            <FilterPills options={kindPills} allLabel="Todos os tipos" />
            <FilterPills options={statusPills} allLabel="Todas as situações" />
          </div>

          <div className="flex items-center gap-2">
            <RefreshButton onClick={getAssets} loading={fetchingAssets} />
            <AddItemButton
              label="Novo equipamento"
              onClick={() => setModalOpen(true)}
            />
          </div>
        </div>

        <CardList
          data={assets}
          loading={fetchingAssets}
          columns={3}
          emptyMessage="Nenhum equipamento no inventário com esse filtro."
          renderCard={(asset) => (
            <AssetCard key={asset.id} data={asset} refetch={getAssets} />
          )}
        />

        <ModalSaveAsset
          asset={null}
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSaved={getAssets}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export { AssetsList }
