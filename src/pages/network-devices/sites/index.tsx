import { useState } from 'react'
import { AddItemButton, CardList, RefreshButton } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { commonHeaders } from '@/helpers/headers'
import { ModalSaveSite, SiteCard } from './components'
import { useServicesSites } from './services'

const NetworkDevicesSites = () => {
  const [modalOpen, setModalOpen] = useState(false)

  const {
    sites,
    isLoading: loadingSites,
    isValidating,
    refetchSites
  } = useServicesSites()
  const fetching = loadingSites || isValidating

  return (
    <ContentWrapper contentHeader={commonHeaders.networkDevices.sites}>
      <PageContent>
        <div className="flex items-center justify-end gap-2">
          <RefreshButton
            onClick={refetchSites}
            loading={fetching}
          />
          <AddItemButton
            label="Novo local"
            onClick={() => setModalOpen(true)}
          />
        </div>

        <CardList
          data={sites}
          loading={fetching}
          columns={3}
          emptyMessage="Nenhum local cadastrado ainda."
          renderCard={(site) => (
            <SiteCard key={site.id} data={site} refetch={refetchSites} />
          )}
        />

        <ModalSaveSite
          site={null}
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSaved={refetchSites}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default NetworkDevicesSites
