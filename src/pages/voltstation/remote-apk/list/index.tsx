import toast from 'react-hot-toast'
import { AddItemButton, Search } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { PageTitles } from '@/services/filters'
import { commonHeaders } from '@/helpers/headers'

const remoteApkHeader: ContentHeader = commonHeaders.voltstation.remoteApk

const RemoteApkList = () => {
  const handleUpload = () => {
    // TODO: integrar com o endpoint de envio de APK (/voltstation/tarball)
    // quando estiver disponível.
    toast('Envio de APK indisponível no momento.')
  }

  return (
    <ContentWrapper contentHeader={remoteApkHeader}>
      <PageContent>
        <div className="flex justify-between items-start gap-2">
          <Search filters={PageTitles.VOLTS_REMOTE_APK} />
          <AddItemButton
            label="+ Enviar APK"
            onClick={handleUpload}
            permission={['backoffice']}
          />
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export { RemoteApkList }
