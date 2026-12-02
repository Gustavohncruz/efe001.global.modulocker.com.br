import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import type { IAgentPhoneFormValues, IAgentPhonePost } from '../../types'
import { toApiPhone } from '../transformers'
import { useCondoPhoneForm } from '../services'
import { FormCondoPhone } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const AgentsPhone = () => {
  const { condominiumId } = useParams<{ condominiumId: string }>()
  const navigate = useNavigate()

  const { postCondoPhone, loadingForm } = useCondoPhoneForm()

  const agentsPath = useOriginPath(`/condominiums/condominiums/agents/${condominiumId}`)

  const header = childHeader(commonHeaders.condominiums.agents, {
    title: 'Adicionar Telefone',
    goBack: agentsPath
  })

  const initialValues: IAgentPhoneFormValues = {
    condos: condominiumId ?? '',
    phone: '',
    profileId: '',
    docType: 'CNPJ',
    document: '',
    useManagementApp: false,
    canUseSupport: false,
  }

  const handleSubmit = (values: IAgentPhoneFormValues) => {
    const payload: IAgentPhonePost = {
      condos: [values.condos],
      phone: toApiPhone(values.phone),
      profileId: values.profileId,
      docType: values.docType,
      document: values.document,
      useManagementApp: values.useManagementApp,
      canUseSupport: values.canUseSupport,
    }

    toast
      .promise(postCondoPhone(payload), {
        loading: 'Salvando...',
        success: 'Telefone criado com sucesso!',
        error: 'Falha ao criar telefone.',
      })
      .then(() => navigate(agentsPath))
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <FormCondoPhone
          initialValues={initialValues}
          onSubmit={handleSubmit}
          loading={loadingForm}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default AgentsPhone
