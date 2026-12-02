import { useMemo, useState, type FC, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconBan,
  // IconUsersGroup,
  IconCircleCheck,
  IconCircleX,
  IconRefresh,
  IconRefreshDot,
  IconLockOpen,
  IconUserCog,
  IconUsers,
  IconTrash
} from '@tabler/icons-react'
import { Modal, RowOptions } from '@/components/common'
import { useAgentAccess } from '../../agents/hooks'
import { ResidentsBulkModal } from './residents-bulk-modal'
import { ResidentGroupSheet } from './resident-group-sheet'
import { fixNameCase } from '@/utils'
import type { IResidentListItem } from '../../types'
import {
  useResidentActions,
  useServicesLegacyResidentBlock,
  useServicesResidentSync
} from '../services'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface ResidentsContextMenuProps {
  data: IResidentListItem
  refetch?: () => void
  editPath?: (id: string) => string
  legacyEditPath?: (id: string, condoId: string) => string
}

type ResidentAction =
  | 'block'
  | 'unblock'
  | 'reactivate'
  | 'inactivate'
  | 'approve'
  | 'deny'
  | 'sync'
  | 'legacyBlock'
  | 'legacyUnblock'

interface ActionLabels {
  title: string
  confirmText: string
  loading: string
  success: string
  error: string
}

const actionLabels: Record<ResidentAction, ActionLabels> = {
  block: {
    title: 'Bloquear Morador(a)',
    confirmText: 'Bloquear',
    loading: 'Bloqueando...',
    success: 'Morador(a) bloqueado(a) com sucesso!',
    error: 'Falha ao bloquear o(a) morador(a).'
  },
  unblock: {
    title: 'Desbloquear Morador(a)',
    confirmText: 'Desbloquear',
    loading: 'Desbloqueando...',
    success: 'Morador(a) desbloqueado(a) com sucesso!',
    error: 'Falha ao desbloquear o(a) morador(a).'
  },
  inactivate: {
    title: 'Excluir Morador(a)',
    confirmText: 'Excluir',
    loading: 'Excluindo...',
    success: 'Morador(a) excluído(a) com sucesso!',
    error: 'Falha ao excluir o(a) morador(a).'
  },
  reactivate: {
    title: 'Reativar Morador(a)',
    confirmText: 'Reativar',
    loading: 'Reativando...',
    success: 'Morador(a) reativado(a) com sucesso!',
    error: 'Falha ao reativar o(a) morador(a).'
  },
  approve: {
    title: 'Aprovar Morador(a)',
    confirmText: 'Aprovar',
    loading: 'Aprovando...',
    success: 'Morador(a) aprovado(a) com sucesso!',
    error: 'Falha ao aprovar o(a) morador(a).'
  },
  deny: {
    title: 'Negar Morador(a)',
    confirmText: 'Negar',
    loading: 'Negando...',
    success: 'Cadastro do(a) morador(a) negado com sucesso!',
    error: 'Falha ao negar o cadastro do(a) morador(a).'
  },
  sync: {
    title: 'Sincronizar',
    confirmText: 'Sincronizar',
    loading: 'Enviando...',
    success: 'Sincronismo enfileirado com sucesso!',
    error: 'Falha ao sincronizar.'
  },
  legacyBlock: {
    title: 'Bloquear Morador(a)',
    confirmText: 'Bloquear',
    loading: 'Bloqueando...',
    success: 'Morador(a) bloqueado(a) com sucesso!',
    error: 'Falha ao bloquear o(a) morador(a).'
  },
  legacyUnblock: {
    title: 'Desbloquear Morador(a)',
    confirmText: 'Desbloquear',
    loading: 'Desbloqueando...',
    success: 'Morador(a) desbloqueado(a) com sucesso!',
    error: 'Falha ao desbloquear o(a) morador(a).'
  }
}

type StatusAction = Extract<
  ResidentAction,
  'block' | 'unblock' | 'reactivate' | 'approve' | 'deny' | 'inactivate'
>

const statusActionItems: Record<
  StatusAction,
  { Icon: ReactNode; label: string }
> = {
  block: { Icon: <IconBan size={14} />, label: 'Bloquear' },
  unblock: { Icon: <IconLockOpen size={14} />, label: 'Desbloquear' },
  reactivate: { Icon: <IconRefresh size={14} />, label: 'Reativar' },
  approve: { Icon: <IconCircleCheck size={14} />, label: 'Aprovar' },
  deny: { Icon: <IconCircleX size={14} />, label: 'Negar' },
  inactivate: { Icon: <IconTrash size={14} />, label: 'Excluir' }
}

const actionsByStatus: Record<string, StatusAction[]> = {
  Active: ['block', 'inactivate'],
  Blocked: ['unblock'],
  Inactive: ['reactivate'],
  Denied: ['approve'],
  WaitingAgreement: ['approve', 'deny']
}

/**
 * @param action ação confirmada no modal
 * @param name nome já formatado
 * @param groupSize pessoas do telefone no condomínio
 * @returns a pergunta do modal de confirmação
 */
const confirmQuestion = (
  action: ResidentAction,
  name: string,
  groupSize: number
): string => {
  switch (action) {
    case 'block':
      return `Confirma o bloqueio do(a) morador(a) ${name}?`
    case 'unblock':
      return `Confirma o desbloqueio do(a) morador(a) ${name}?`
    case 'reactivate':
      return `Confirma a reativação do(a) morador(a) ${name}?`
    case 'inactivate':
      return `Confirma a exclusão do(a) morador(a) ${name}?`
    case 'approve':
      return `Confirma a aprovação do(a) morador(a) ${name}?`
    case 'deny':
      return `Confirma a negação do(a) morador(a) ${name}?`
    case 'sync':
      return groupSize > 1
        ? `Reenviar as ${groupSize} pessoas deste telefone aos armários e ao legado?`
        : 'Reenviar a pessoa deste telefone aos armários e ao legado?'
    case 'legacyBlock':
      return `O bloqueio vale para a conta inteira no legado, em todos os condomínios dela. Confirma o bloqueio de ${name}?`
    case 'legacyUnblock':
      return `O desbloqueio vale para a conta inteira no legado, em todos os condomínios dela. Confirma o desbloqueio de ${name}?`
  }
}

const ResidentsContextMenu: FC<ResidentsContextMenuProps> = ({
  data,
  refetch,
  editPath,
  legacyEditPath
}) => {
  const [confirm, setConfirm] = useState<ResidentAction | null>(null)
  const [bulkModal, setBulkModal] = useState(false)
  const [groupSheet, setGroupSheet] = useState(false)
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const { isDevops } = useAgentAccess()

  const isLegacy = data.platform === 'legacy'
  const groupSize = data.groupSize ?? 1
  const residentStatus = data.residentStatus ?? data.status

  const {
    blockResident,
    reactivateResident,
    approveResident,
    denyResident,
    inactivateResident,
    loadingAction
  } = useResidentActions()
  const { syncResidentAccount, syncLegacyResident, loadingSync } =
    useServicesResidentSync()
  const { setLegacyResidentBlocked, loadingLegacyBlock } =
    useServicesLegacyResidentBlock()

  const resolveEditPath = (id: string) =>
    editPath ? editPath(id) : `edit/${id}`

  const handleConfirm = () => {
    if (!confirm) return

    const payload = { id: data.id, condoId: data.condoId }
    const actions: Record<ResidentAction, () => Promise<unknown>> = {
      block: () => blockResident(payload),
      unblock: () => reactivateResident(payload),
      reactivate: () => reactivateResident(payload),
      approve: () => approveResident(payload),
      deny: () => denyResident(payload),
      inactivate: () => inactivateResident(payload),
      sync: () =>
        isLegacy
          ? syncLegacyResident(data.id)
          : syncResidentAccount(data.accountId, data.condoId),
      legacyBlock: () => setLegacyResidentBlocked(data.id, data.condoId, true),
      legacyUnblock: () =>
        setLegacyResidentBlocked(data.id, data.condoId, false)
    }

    const labels = actionLabels[confirm]

    toast
      .promise(actions[confirm](), {
        loading: labels.loading,
        success: labels.success,
        error: labels.error
      })
      .then(() => {
        setConfirm(null)
        refetch?.()
      })
  }

  const items = useMemo(() => {
    const edit = {
      Icon: <IconUserCog size={14} />,
      label: 'Editar',
      fn: () =>
        navigate(
          isLegacy
            ? legacyEditPath
              ? legacyEditPath(data.id, data.condoId)
              : `/condominiums/residents/legacy-edit/${data.id}?condoId=${data.condoId}`
            : editPath
              ? editPath(data.id)
              : `edit/${data.id}`,
          { state: { from: origin } }
        )
    }

    const sync = {
      Icon: <IconRefreshDot size={14} />,
      label: 'Sincronizar',
      fn: () => setConfirm('sync')
    }

    if (isLegacy) {
      const blocked = data.legacy?.state === 3
      return [
        edit,
        blocked
          ? {
              Icon: <IconLockOpen size={14} />,
              label: 'Desbloquear',
              fn: () => setConfirm('legacyUnblock')
            }
          : {
              Icon: <IconBan size={14} />,
              label: 'Bloquear',
              fn: () => setConfirm('legacyBlock')
            },
        sync
      ]
    }

    const group =
      groupSize > 1 && data.accountId
        ? [
            {
              Icon: <IconUsers size={14} />,
              label: 'Grupo',
              fn: () => setGroupSheet(true)
            }
          ]
        : []

    // const editRecipients = isDevops
    //   ? [
    //       {
    //         Icon: <IconUsersGroup size={14} />,
    //         label: 'Editar destinatários',
    //         fn: () => setBulkModal(true)
    //       }
    //     ]
    //   : []

    const syncItem = data.accountId ? [sync] : []

    const stateAction = (actionsByStatus[residentStatus] ?? []).map(
      (action) => ({
        ...statusActionItems[action],
        fn: () => setConfirm(action)
      })
    )

    return [
      edit,
      ...group,
      // ...editRecipients,
      ...stateAction,
      ...syncItem
    ]
  }, [
    data.id,
    residentStatus,
    data.condoId,
    data.accountId,
    data.legacy?.state,
    isLegacy,
    groupSize,
    navigate,
    editPath,
    legacyEditPath,
    origin
  ])

  const labels = confirm ? actionLabels[confirm] : null

  return (
    <>
      <RowOptions items={items} />

      {isDevops && bulkModal && !isLegacy && (
        <ResidentsBulkModal
          resident={data}
          onClose={() => setBulkModal(false)}
          onSaved={() => refetch?.()}
        />
      )}

      {!isLegacy && data.accountId && (
        <ResidentGroupSheet
          open={groupSheet}
          accountId={data.accountId}
          condoId={data.condoId}
          editPath={resolveEditPath}
          onClose={() => setGroupSheet(false)}
          onChanged={refetch}
        />
      )}

      <Modal
        open={!!confirm}
        title={labels?.title ?? ''}
        text={
          confirm
            ? confirmQuestion(confirm, fixNameCase(data.name), groupSize)
            : ''
        }
        confirmText={labels?.confirmText}
        onClose={() => setConfirm(null)}
        onConfirm={handleConfirm}
        loading={loadingAction || loadingSync || loadingLegacyBlock}
      />
    </>
  )
}

export { ResidentsContextMenu }
