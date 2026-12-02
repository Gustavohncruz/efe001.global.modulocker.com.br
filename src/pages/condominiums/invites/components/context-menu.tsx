import { useMemo, useState, type FC } from 'react'
import dayjs from 'dayjs'
import toast from 'react-hot-toast'
import { IconCopy, IconLink, IconPhoto, IconSend } from '@tabler/icons-react'
import { CardSnapshot, Modal, RowOptions } from '@/components/common'
import type { IInviteResponse } from '../../types'
import { useInviteActions } from '../services'
import { InviteRow } from './invite-row'

interface InvitesContextMenuProps {
  data: IInviteResponse
  refetch?: () => void
}

const InvitesContextMenu: FC<InvitesContextMenuProps> = ({ data, refetch }) => {
  const [confirmResend, setConfirmResend] = useState(false)
  const [copying, setCopying] = useState(false)
  const { resendInvite, loadingResend } = useInviteActions()

  const link = useMemo(
    () => `${window.location.origin}/condominiums/agents/invite/${data.token}`,
    [data.token]
  )

  const isExpired = useMemo(
    () => dayjs().isAfter(dayjs(data.expiresAt)),
    [data.expiresAt]
  )

  const handleResend = () => {
    toast
      .promise(resendInvite(data.id), {
        loading: 'Reenviando...',
        success: 'Convite reenviado com sucesso!',
        error: 'Falha ao reenviar o convite.'
      })
      .then(() => {
        setConfirmResend(false)
        refetch?.()
      })
  }

  const items = useMemo(() => {
    const commonItems = [
      {
        Icon: <IconLink size={14} />,
        label: 'Link do Convite',
        fn: () => window.open(link, '_blank')
      },
      {
        Icon: <IconCopy size={14} />,
        label: 'Copiar Link',
        fn: () =>
          navigator.clipboard
            .writeText(link)
            .then(() => toast.success('Link do convite copiado!'))
      },
      {
        Icon: <IconPhoto size={14} />,
        label: 'Copiar',
        fn: () => setCopying(true)
      }
    ]

    if (!isExpired && !data.activeted) {
      return [
        ...commonItems,
        {
          Icon: <IconSend size={14} />,
          label: 'Reenviar Convite',
          fn: () => setConfirmResend(true)
        }
      ]
    }

    return commonItems
  }, [link, isExpired, data.activeted])

  return (
    <>
      <RowOptions items={items} />

      <CardSnapshot
        active={copying}
        onFinish={() => setCopying(false)}
        successMessage="Imagem do convite copiada!"
      >
        <InviteRow invite={data} snapshot />
      </CardSnapshot>

      <Modal
        open={confirmResend}
        title="Reenviar Convite"
        text="Tem certeza que deseja reenviar o convite?"
        confirmText="Reenviar"
        onClose={() => setConfirmResend(false)}
        onConfirm={handleResend}
        loading={loadingResend}
      />
    </>
  )
}

export { InvitesContextMenu }
