import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { fixNameCase } from '@/utils'
import type { IAgentFormValues, IPostAgent } from '../../types'
import { toApiPhone } from '../transformers'
import { useAgentForm } from '../services'
import { FormAgent } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const AgentsAdd = () => {
  const { condominiumId } = useParams<{ condominiumId: string }>()
  const navigate = useNavigate()

  const { postAgent, loadingForm } = useAgentForm()

  const agentsPath = useOriginPath(`/condominiums/condominiums/agents/${condominiumId}`)

  const header = childHeader(commonHeaders.condominiums.agents, {
    title: 'Adicionar Agente',
    goBack: agentsPath
  })

  const initialValues: IAgentFormValues = {
    name: '',
    docType: 'CPF',
    document: '',
    phone: '',
    condos: condominiumId ?? '',
    profileId: '',
    company: undefined,
    companyCnpj: undefined,
    useManagementApp: false,
    canUseSupport: false,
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
      .promise(postAgent(payload), {
        loading: 'Salvando...',
        success: 'Agente convidado com sucesso!',
        error: 'Falha ao convidar agente.',
      })
      .then(() => navigate(agentsPath))
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <FormAgent
          initialValues={initialValues}
          onSubmit={handleSubmit}
          condoId={condominiumId ?? ''}
          loading={loadingForm}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default AgentsAdd
