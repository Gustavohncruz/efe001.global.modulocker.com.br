import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Button } from '@/components/form'
import { AddItemButton, Modal } from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { formatPhone } from '@/utils'
import type { INewAgentResponse } from '../../types'
import {
  useChangeAdmin,
  useGetAgentByIdService,
  useGetAgentsService,
} from '../services'
import { toEligibleAdminOptions, toNewAdminDetail } from '../transformers'
import { useServicesCondoAdmin } from '../../helpers/condo-context'
import { AdminTransferPanel } from '../components'
import { childHeader, commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters, useOriginPath } from '@/hooks/useOriginPath'

const AgentsChangeAdmin = () => {
  const { condominiumId } = useParams<{ condominiumId: string }>()
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const condoId = condominiumId ?? ''
  const agentsPath = useOriginPath(`/condominiums/condominiums/agents/${condoId}`)

  const [newAdminId, setNewAdminId] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)

  const { adminData, loadingAdmin } = useServicesCondoAdmin(condoId)
  const { agentsData, loadingAgents } = useGetAgentsService(
    { offset: 0, limit: 9999 },
    undefined,
    condoId
  )
  const { agent: newAdmin, loadingAgent } = useGetAgentByIdService(newAdminId)
  const { changeAdmin, loadingChangeAdmin } = useChangeAdmin()

  const options = useMemo(
    () => toEligibleAdminOptions(agentsData as INewAgentResponse[]),
    [agentsData]
  )

  const detail = useMemo(
    () => (newAdminId ? toNewAdminDetail(newAdmin) : null),
    [newAdminId, newAdmin]
  )

  const loading =
    loadingAdmin || loadingAgents || loadingAgent || loadingChangeAdmin

  const header = childHeader(commonHeaders.condominiums.agents, {
    title: 'Transferência de Administrador',
    goBack: agentsPath,
    extraCrumbs: ['Transferência de Administrador']
  })

  const handleConfirm = () => {
    toast
      .promise(changeAdmin({ condoId, newAdminId }), {
        loading: 'Transferindo...',
        success: 'Administração transferida com sucesso!',
        error: 'Falha ao transferir a administração.',
      })
      .then(() => {
        setConfirmOpen(false)
        navigate(agentsPath)
      })
  }

  return (
    <ContentWrapper contentHeader={header}>
      <PageContent>
        <div className="flex justify-end">
          <AddItemButton
            label="Convidar"
            permission={['backoffice']}
            onClick={() =>
              navigate(
                `/condominiums/condominiums/agents/change-admin/invite/${condoId}`,
                { state: { from: origin } }
              )
            }
          />
        </div>

        <AdminTransferPanel
          currentAdmin={adminData}
          currentAdminPhone={formatPhone(adminData?.phone ?? '')}
          options={options}
          loading={loadingAgents}
          value={newAdminId}
          onChange={setNewAdminId}
          detail={detail}
        />

        <div className="flex justify-end">
          <Button
            label="Confirmar"
            onClick={() => setConfirmOpen(true)}
            disabled={!newAdminId || loading}
          />
        </div>
      </PageContent>

      <Modal
        open={confirmOpen}
        title="Transferir Administração"
        text={`Confirmar a transferência da administração para ${
          detail?.name?.toUpperCase() ?? ''
        }? Você perderá o acesso como administrador.`}
        confirmText="Transferir"
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
        loading={loadingChangeAdmin}
      />
    </ContentWrapper>
  )
}

export default AgentsChangeAdmin
