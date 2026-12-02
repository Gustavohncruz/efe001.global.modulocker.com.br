import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconArrowsExchange,
  IconBan,
  IconCircleCheck,
  IconEdit
} from '@tabler/icons-react'
import { Modal, RowOptions } from '@/components/common'
import { useLoginStore } from '@/store'
import { useAgentsActions } from '../services'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface AgentsContextMenuProps {
  id: string
  masterAdmin: boolean
  condoId: string
  state: string
  refetch?: () => void
}

const AgentsContextMenu = ({
  id,
  masterAdmin,
  condoId,
  state,
  refetch
}: AgentsContextMenuProps) => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { currentAccount } = useLoginStore()
  const isBackoffice = currentAccount?.type === 'backoffice'
  const [toggleAgentModal, setToggleAgentModal] = useState(false)

  const { deleteAgent, loadingDelete, postAgentActivate, loadingActivate } =
    useAgentsActions()

  const isActive = state === 'active'
  const loadingState = loadingDelete || loadingActivate

  const handleChangeState = () => {
    const action = isActive ? deleteAgent(id) : postAgentActivate(id)

    toast
      .promise(action, {
        loading: isActive ? 'Inativando...' : 'Ativando...',
        success: isActive
          ? 'Agente inativado com sucesso!'
          : 'Agente ativado com sucesso!',
        error: isActive
          ? 'Falha ao inativar agente.'
          : 'Falha ao ativar agente.'
      })
      .then(() => {
        setToggleAgentModal(false)
        setTimeout(() => refetch?.(), 850)
      })
  }

  const items = useMemo(() => {
    const commonList = [
      {
        Icon: <IconEdit size={14} />,
        label: 'Editar',
        fn: () =>
          navigate(`/condominiums/condominiums/agents/edit/${id}`, {
            state: { from: origin }
          })
      }
    ]

    if (masterAdmin) {
      if (!isBackoffice) return commonList

      return [
        ...commonList,
        {
          Icon: <IconArrowsExchange size={14} />,
          label: 'Trocar Admin.',
          fn: () =>
            navigate(
              `/condominiums/condominiums/agents/change-admin/${condoId}`,
              { state: { from: origin } }
            )
        }
      ]
    }

    return [
      ...commonList,
      isActive
        ? {
            Icon: <IconBan size={14} />,
            label: 'Inativar',
            fn: () => setToggleAgentModal(true)
          }
        : {
            Icon: <IconCircleCheck size={14} />,
            label: 'Ativar',
            fn: () => setToggleAgentModal(true)
          }
    ]
  }, [id, masterAdmin, isBackoffice, condoId, isActive, navigate, origin])

  return (
    <>
      <RowOptions items={items} />

      <Modal
        open={toggleAgentModal}
        title={`${isActive ? 'Inativar' : 'Ativar'} Agente`}
        text={
          isActive
            ? 'Confirma a inativação do agente?'
            : 'Confirma a ativação do agente? Ele voltará bloqueado — use o campo BLOQUEADO do card para liberar o acesso.'
        }
        confirmText={isActive ? 'Inativar' : 'Ativar'}
        onClose={() => setToggleAgentModal(false)}
        onConfirm={handleChangeState}
        loading={loadingState}
      />
    </>
  )
}

export { AgentsContextMenu }
