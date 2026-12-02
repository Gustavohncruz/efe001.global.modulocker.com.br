import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { ContentHeader } from '@/types/common'
import { useLoginStore } from '@/store'
import { FormAdmin } from '../components'
import { useAdminInviteService } from '../services'
import { toAdminFormValues, toAdminInvitePayload } from '../transformers'
import type { AdminFormValues } from '../../types'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const addHeader: ContentHeader = childHeader(commonHeaders.selfStorage.admins, {
  title: 'Incluir Administrador',
  goBack: '/guarda-volumes/admins'
})

const initialValues = toAdminFormValues()

const GuardaVolumesAdminsAdd = () => {
  const navigate = useNavigate()

  const listPath = useOriginPath('/guarda-volumes/admins')
  const { postAdminInvite, invitingAdmin } = useAdminInviteService()

  const isBackoffice = useLoginStore().currentAccount?.type === 'backoffice'

  const handleSubmit = (values: AdminFormValues) => {
    toast
      .promise(postAdminInvite(toAdminInvitePayload(values)), {
        loading: 'Enviando convite...',
        success: 'Convite enviado com sucesso!',
        error: 'Erro ao enviar convite.',
      })
      .then(() => navigate(listPath))
  }

  return (
    <ContentWrapper contentHeader={addHeader}>
      <PageContent>
        <FormAdmin
          initialValues={initialValues}
          onSubmit={handleSubmit}
          loading={invitingAdmin}
          showOwner={isBackoffice}
          confirmLabel="Convidar"
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default GuardaVolumesAdminsAdd
