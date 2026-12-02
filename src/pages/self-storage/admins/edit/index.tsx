import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { useLoginStore } from '@/store'
import { FormAdmin } from '../components'
import { useAdminByIdService } from '../services'
import { toAdminFormValues } from '../transformers'
import type { AdminResponse } from '../../types'
import { childHeader, commonHeaders } from '@/helpers/headers'

const editHeader: ContentHeader = childHeader(commonHeaders.selfStorage.admins, {
  title: 'Detalhes do Administrador',
  goBack: '/guarda-volumes/admins'
})

const GuardaVolumesAdminsEdit = () => {
  const { adminId } = useParams<{ adminId: string }>()

  const { getAdminById, loadingAdminById } = useAdminByIdService()
  const isBackoffice = useLoginStore().currentAccount?.type === 'backoffice'

  const [admin, setAdmin] = useState<AdminResponse>()

  useEffect(() => {
    // Erros de rede já são tratados pelo interceptor HTTP (toast/redirect).
    if (adminId)
      getAdminById(adminId)
        .then((res) => setAdmin(res?.data?.[0]))
        .catch(() => undefined)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminId])

  const initialValues = useMemo(() => toAdminFormValues(admin), [admin])

  return (
    <ContentWrapper contentHeader={editHeader}>
      <PageContent>
        <FormAdmin
          initialValues={initialValues}
          onSubmit={() => undefined}
          loading={loadingAdminById}
          showOwner={isBackoffice}
          readonly
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default GuardaVolumesAdminsEdit
