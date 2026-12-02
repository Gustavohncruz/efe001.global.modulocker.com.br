import { useMemo, useState } from 'react'
import { AddItemButton, CardList, RefreshButton, Search } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { useListingFilters } from '@/contexts/filters-context'
import { PageTitles } from '@/services/filters'
import type { IVoltsFileResponse } from '../../types'
import { useServicesGetVoltsFiles } from '../services'
import { FileCard, ModalUploadFile } from '../components'
import { commonHeaders } from '@/helpers/headers'

const filesHeader: ContentHeader = commonHeaders.voltstation.files

const FilesList = () => {
  const [modalUpload, setModalUpload] = useState(false)

  const { activeFilters } = useListingFilters()

  const {
    filesData,
    filesInfo,
    getVoltsFiles,
    loadingFiles,
    refreshingFiles
  } = useServicesGetVoltsFiles(activeFilters)
  const fetchingFiles = loadingFiles || refreshingFiles

  const data = useMemo(
    () => ({
      list: filesData || [],
      info: filesInfo
    }),
    [filesData, filesInfo]
  )

  const handleUploadConfirm = () => {
    setModalUpload(false)
    getVoltsFiles()
  }

  return (
    <ContentWrapper contentHeader={filesHeader}>
      <PageContent>
        <div className="flex justify-between items-start gap-2">
          <Search
            onRefresh={() => getVoltsFiles()}
            refreshing={fetchingFiles}
            filters={PageTitles.VOLTS_MEDIAS}
          />
          <AddItemButton
            onClick={() => setModalUpload(true)}
            permission={['backoffice', 'voltstationManager']}
          />
        </div>
        <div className="flex justify-end items-center w-full">
          <RefreshButton
            onClick={() => getVoltsFiles()}
            loading={fetchingFiles}
            desktopOnly
          />
        </div>
        <CardList<IVoltsFileResponse>
          skeletonCount={Number(activeFilters.limit) || undefined}
          data={data.list}
          loading={fetchingFiles}
          paginationInfo={data.info}
          columns={5}
          renderCard={(file) => (
            <FileCard data={file} refetch={getVoltsFiles} />
          )}
        />
      </PageContent>

      <ModalUploadFile
        open={modalUpload}
        onClose={() => setModalUpload(false)}
        onConfirm={handleUploadConfirm}
      />
    </ContentWrapper>
  )
}

export { FilesList }
