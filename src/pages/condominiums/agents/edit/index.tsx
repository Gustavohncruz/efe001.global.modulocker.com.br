import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { fixNameCase } from '@/utils'
import type { IAgentFormValues, IUpdateAgent } from '../../types'
import { toApiPhone, toLocalPhone } from '../transformers'
import { useAgentForm, useGetAgentByIdService } from '../services'
import { FormAgent } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useOriginPath } from '@/hooks/useOriginPath'

const AgentsEdit = () => {
  const { agentId } = useParams<{ agentId: string }>()
  const navigate = useNavigate()

  const { agent, loadingAgent } = useGetAgentByIdService(agentId)
  const { putAgent, loadingForm } = useAgentForm()

  const condoId = agent?.condoId ?? ''
  const agentsPath = useOriginPath(`/condominiums/condominiums/agents/${condoId}`)

  const header = childHeader(commonHeaders.condominiums.agents, {
    title: 'Editar Agente',
    goBack: agentsPath
  })

  const initialValues = useMemo<IAgentFormValues>(
    () => ({
      id: agent?.id ?? '',
      name: agent?.agentName ?? '',
      docType: agent?.docType ?? 'CPF',
      document: agent?.document ?? '',
      phone: toLocalPhone(agent?.phone),
      condos: agent?.condoId ?? '',
      profileId: agent?.profileId ?? '',
      company: agent?.company ?? undefined,
      companyCnpj: agent?.companyCnpj ?? undefined,
      useManagementApp: agent?.useManagementApp ?? false,
      canUseSupport: agent?.useSupport ?? false,
      masterAdmin: agent?.masterAdmin ?? false,
      isCondoPhone: false,
    }),
    [agent]
  )

  const handleSubmit = (values: IAgentFormValues) => {
    const payload: IUpdateAgent = {
      id: values.id ?? '',
      disabled: agent?.disabled ?? false,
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
      .promise(putAgent(payload), {
        loading: 'Salvando...',
        success: 'Agente atualizado com sucesso!',
        error: 'Falha ao atualizar agente.',
      })
      .then(() => navigate(agentsPath))
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <FormAgent
          initialValues={initialValues}
          onSubmit={handleSubmit}
          condoId={condoId}
          loading={loadingAgent || loadingForm}
        />
      </PageContent>
    </ContentWrapper>
  )
}

export default AgentsEdit
