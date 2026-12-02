import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconInfoCircle,
  IconLock,
  IconLockOpen,
  IconRefresh,
  IconRotate,
  IconTrash
} from '@tabler/icons-react'
import { Modal, RowOptions } from '@/components/common'
import { useLoginStore } from '@/store'
import type { MenuItem } from '@/components/common'
import type { IVoltsCampaignResponse } from '../../types'
import { useServicesVoltsCampaignActions } from '../services'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

interface CampaignContextMenuProps {
  data: IVoltsCampaignResponse
  refetch?: () => void
}

type ActionKey = 'activate' | 'inactivate' | 'lock' | 'unlock' | 'media'

const CampaignContextMenu = ({ data, refetch }: CampaignContextMenuProps) => {
  const [action, setAction] = useState<ActionKey | null>(null)

  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()
  const { currentAccount } = useLoginStore()

  const isBackoffice = currentAccount?.type === 'backoffice'
  const isActive = data.state === 'active'

  const {
    postCampaignActivate,
    loadingActivate,
    postCampaignInactivate,
    loadingInactivate,
    postCampaignLockDevices,
    loadingLock,
    postCampaignUnlockDevices,
    loadingUnlock,
    postCampaignMediaRefresh,
    loadingMediaRefresh
  } = useServicesVoltsCampaignActions()

  const loading =
    loadingActivate ||
    loadingInactivate ||
    loadingLock ||
    loadingUnlock ||
    loadingMediaRefresh

  const actionConfig: Record<
    ActionKey,
    { title: string; text: string; success: string; run: () => Promise<unknown> }
  > = {
    activate: {
      title: 'Ativar Campanha',
      text: 'Tem certeza que deseja ativar a campanha?',
      success: 'Campanha ativada com sucesso!',
      run: () => postCampaignActivate({ campaignId: data.id })
    },
    inactivate: {
      title: 'Excluir Campanha',
      text: 'Tem certeza que deseja excluir a campanha?',
      success: 'Campanha excluída com sucesso!',
      run: () => postCampaignInactivate({ campaignId: data.id })
    },
    lock: {
      title: 'Bloquear Dispositivos',
      text: 'Tem certeza que deseja bloquear os dispositivos da campanha?',
      success: 'Dispositivos bloqueados com sucesso!',
      run: () => postCampaignLockDevices({ devices: [data.id] })
    },
    unlock: {
      title: 'Desbloquear Dispositivos',
      text: 'Tem certeza que deseja desbloquear os dispositivos da campanha?',
      success: 'Dispositivos desbloqueados com sucesso!',
      run: () => postCampaignUnlockDevices({ devices: [data.id] })
    },
    media: {
      title: 'Atualizar Mídia da Campanha',
      text: 'Tem certeza que deseja atualizar a mídia da campanha?',
      success: 'Mídia atualizada com sucesso!',
      run: () => postCampaignMediaRefresh({ campaign: data.id })
    }
  }

  const current = action ? actionConfig[action] : null

  const handleConfirm = () => {
    if (!current) return

    toast.promise(
      current.run().then(() => {
        setAction(null)
        refetch?.()
      }),
      {
        loading: 'Processando...',
        success: current.success
      }
    )
  }

  const items = useMemo<MenuItem[]>(() => {
    const list: MenuItem[] = [
      {
        Icon: <IconInfoCircle size={14} />,
        label: 'Detalhes',
        fn: () =>
          navigate(`/voltstation/campaign/edit/${data.id}`, {
            state: { from: origin }
          })
      },
      {
        Icon: <IconTrash size={14} />,
        label: 'Excluir',
        fn: () => setAction('inactivate')
      },
      {
        Icon: <IconRefresh size={14} />,
        label: 'Atualizar Mídia',
        fn: () => setAction('media')
      },
      data.locked
        ? {
            Icon: <IconLockOpen size={14} />,
            label: 'Desbloquear Dispositivos',
            fn: () => setAction('unlock')
          }
        : {
            Icon: <IconLock size={14} />,
            label: 'Bloquear Dispositivos',
            fn: () => setAction('lock')
          }
    ]

    if (isBackoffice && !isActive) {
      list.unshift({
        Icon: <IconRotate size={14} />,
        label: 'Ativar',
        fn: () => setAction('activate')
      })
    }

    return list
  }, [data.id, data.locked, isBackoffice, isActive, navigate, origin])

  return (
    <>
      <RowOptions items={items} />

      {current && (
        <Modal
          open={Boolean(action)}
          title={current.title}
          text={current.text}
          loading={loading}
          onClose={() => setAction(null)}
          onConfirm={handleConfirm}
        />
      )}
    </>
  )
}

export { CampaignContextMenu }
