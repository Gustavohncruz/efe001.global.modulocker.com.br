import { useMemo, useState } from 'react'
import dayjs from 'dayjs'
import toast from 'react-hot-toast'
import { IconCopy, IconExternalLink, IconSend } from '@tabler/icons-react'
import { RowOptions } from '@/components/common'
import type { MenuItem } from '@/components/common'
import type { IVoltsInvitesResponse } from '../../types'
import { useServicesVoltsInvitesActions } from '../services'
import { ModalResendInvite } from './modal-resend-invite'

interface InvitesContextMenuProps {
  data: IVoltsInvitesResponse
  refetch?: () => void
}

const InvitesContextMenu = ({ data, refetch }: InvitesContextMenuProps) => {
  const [modalResend, setModalResend] = useState(false)

  const { resendInvite, loadingResendInvite } = useServicesVoltsInvitesActions()

  const invitePath = useMemo(() => {
    const pathData = { name: data.name, token: data.token }
    return `/voltstation/owners/invite/${btoa(JSON.stringify(pathData))}`
  }, [data.name, data.token])

  const isExpired = useMemo(
    () => dayjs().isAfter(dayjs(data.expiresAt)),
    [data.expiresAt]
  )

  const handleOpenInvite = () => window.open(invitePath, '_blank')

  const handleCopyLink = () => {
    navigator.clipboard
      .writeText(window.location.host + invitePath)
      .then(() => toast.success('Link do convite copiado!'))
  }

  const handleResendInvite = () => {
    toast
      .promise(resendInvite(data.id), {
        loading: 'Reenviando...',
        success: 'Convite reenviado com sucesso!',
        error: 'Não foi possível reenviar o convite.'
      })
      .then(() => refetch?.())
      .finally(() => setModalResend(false))
  }

  const items = useMemo<MenuItem[]>(() => {
    const menu: MenuItem[] = [
      {
        Icon: <IconExternalLink size={14} />,
        label: 'Abrir convite',
        fn: handleOpenInvite
      },
      {
        Icon: <IconCopy size={14} />,
        label: 'Copiar link',
        fn: handleCopyLink
      }
    ]

    if (!isExpired && !data.activeted) {
      menu.push({
        Icon: <IconSend size={14} />,
        label: 'Reenviar convite',
        fn: () => setModalResend(true)
      })
    }

    return menu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isExpired, data.activeted, invitePath])

  return (
    <>
      <RowOptions items={items} />

      <ModalResendInvite
        open={modalResend}
        onClose={() => setModalResend(false)}
        onConfirm={handleResendInvite}
        loading={loadingResendInvite}
      />
    </>
  )
}

export { InvitesContextMenu }
