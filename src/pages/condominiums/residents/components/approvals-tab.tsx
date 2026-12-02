import { useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { CardList, EmptyState, Modal, RefreshButton } from '@/components/common'
import { fixNameCase } from '@/utils'
import type { IResidentApprovalItem, ResidentPlatform } from '../../types'
import {
  useServicesResidentApprovalActions,
  useServicesResidentApprovals
} from '../services'
import { ApprovalCard } from './approval-card'
import { RetryState } from './retry-state'

type ApprovalAction = 'approve' | 'deny' | 'unblock'

interface PendingAction {
  action: ApprovalAction
  item: IResidentApprovalItem
}

/**
 * @param pending ação e item escolhidos no card
 * @returns o texto do modal; a recusa diz o que se perde em cada plataforma
 */
const confirmText = ({ action, item }: PendingAction): string => {
  const name = fixNameCase(item.name)

  if (action === 'approve') return `Confirma a aprovação de ${name}?`

  if (action === 'unblock')
    return item.platform === 'legacy'
      ? `O desbloqueio vale para a conta inteira no legado. Confirma o desbloqueio de ${name}?`
      : `Confirma o desbloqueio de ${name} neste condomínio?`

  return `${name} deixa de ser destinatário(a) neste condomínio; os outros condomínios não mudam. Confirma a recusa?`
}

const LABELS: Record<
  ApprovalAction,
  {
    title: string
    confirm: string
    loading: string
    success: string
    error: string
  }
> = {
  approve: {
    title: 'Aprovar',
    confirm: 'Aprovar',
    loading: 'Aprovando...',
    success: 'Aprovado com sucesso!',
    error: 'Falha ao aprovar.'
  },
  deny: {
    title: 'Recusar',
    confirm: 'Recusar',
    loading: 'Recusando...',
    success: 'Recusado com sucesso!',
    error: 'Falha ao recusar.'
  },
  unblock: {
    title: 'Desbloquear',
    confirm: 'Desbloquear',
    loading: 'Desbloqueando...',
    success: 'Desbloqueado com sucesso!',
    error: 'Falha ao desbloquear.'
  }
}

interface ApprovalsTabProps {
  condoId?: string
  platform?: ResidentPlatform
  onDecided?: () => void
}

const ApprovalsTab: FC<ApprovalsTabProps> = ({
  condoId,
  platform,
  onDecided
}) => {
  const [pending, setPending] = useState<PendingAction | null>(null)

  const {
    approvalsData,
    getApprovals,
    loadingApprovals,
    refreshingApprovals,
    approvalsError
  } = useServicesResidentApprovals(condoId, platform)

  const { decideApproval, unblockApproval, loadingApproval } =
    useServicesResidentApprovalActions()

  if (!condoId)
    return (
      <EmptyState message="Escolha um condomínio no filtro para ver as aprovações." />
    )

  const handleConfirm = () => {
    if (!pending) return

    const { action, item } = pending
    const labels = LABELS[action]
    const request =
      action === 'unblock'
        ? unblockApproval(item, condoId)
        : decideApproval(item, condoId, action === 'approve')

    toast
      .promise(request, {
        loading: labels.loading,
        success: labels.success,
        error: labels.error
      })
      .then(() => {
        setPending(null)
        getApprovals()
        onDecided?.()
      })
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end">
        <RefreshButton
          onClick={() => getApprovals()}
          loading={loadingApprovals || refreshingApprovals}
        />
      </div>

      {approvalsError && !approvalsData ? (
        <RetryState
          message="Não foi possível carregar as aprovações."
          onRetry={() => getApprovals()}
        />
      ) : (
        <CardList<IResidentApprovalItem>
          data={approvalsData ?? []}
          loading={loadingApprovals}
          paginated={false}
          columns={3}
          emptyMessage="Ninguém aguardando aprovação neste condomínio."
          renderCard={(item) => (
            <ApprovalCard
              data={item}
              onApprove={(selected) =>
                setPending({ action: 'approve', item: selected })
              }
              onDeny={(selected) =>
                setPending({ action: 'deny', item: selected })
              }
              onUnblock={(selected) =>
                setPending({ action: 'unblock', item: selected })
              }
            />
          )}
        />
      )}

      <Modal
        open={!!pending}
        title={pending ? LABELS[pending.action].title : ''}
        text={pending ? confirmText(pending) : ''}
        confirmText={pending ? LABELS[pending.action].confirm : undefined}
        onClose={() => setPending(null)}
        onConfirm={handleConfirm}
        loading={loadingApproval}
      />
    </div>
  )
}

export { ApprovalsTab }
