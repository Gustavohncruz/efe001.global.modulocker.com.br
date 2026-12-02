import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { fixNameCase } from '@/utils'
import type { IAgentFormValues, IPostAgent } from '../../types'
import { toApiPhone } from '../transformers'
import { useInviteAdminForm } from '../services'
import { FormInviteAdmin } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const AgentsInviteAdmin = () => {
  const { condominiumId } = useParams<{ condominiumId: string }>()
  const navigate = useNavigate()

  const condoId = condominiumId ?? ''
  const changeAdminPath = useOriginPath(`/condominiums/condominiums/agents/change-admin/${condoId}`)
  const agentsPath = `/condominiums/condominiums/agents/${condoId}`

  const { postAgentAdmin, loadingForm } = useInviteAdminForm()

  const header = childHeader(commonHeaders.condominiums.agents, {
    title: 'Convidar Administrador',
    goBack: changeAdminPath,
    extraCrumbs: ['Convidar Administrador']
  })

  const initialValues: IAgentFormValues = {
    name: '',
    docType: 'CPF',
    document: '',
    phone: '',
    condos: condoId,
    profileId: '',
    company: undefined,
    companyCnpj: undefined,
    useManagementApp: true,
    canUseSupport: true,
    masterAdmin: false,
    isCondoPhone: false,
  }

  const handleSubmit = (values: IAgentFormValues) => {
    const payload: IPostAgent = {
      name: fixNameCase(values.name),
      docType: values.docType,
      document: values.document,
      phone: toApiPhone(values.phone),
      condos: [values.condos],
      profileId: values.profileId,
      company: values.company ? fixNameCase(values.company) : undefined,
      companyCnpj: values.companyCnpj || undefined,
      useManagementApp: values.useManagementApp,
      canUseSupport: values.canUseSupport,
      masterAdmin: values.masterAdmin,
      isCondoPhone: values.isCondoPhone ?? false,
    }

    toast
      .promise(postAgentAdmin(payload), {
        loading: 'Enviando...',
        success: 'Troca de Administrador enviada com sucesso!',
        error: 'Falha ao convidar administrador.',
      })
      .then(() => navigate(agentsPath))
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <FormInviteAdmin
          initialValues={initialValues}
          onSubmit={handleSubmit}
          condoId={condoId}
          loading={loadingForm}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default AgentsInviteAdmin
