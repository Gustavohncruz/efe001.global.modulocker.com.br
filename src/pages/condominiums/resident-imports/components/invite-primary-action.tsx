import type { FC } from 'react'
import toast from 'react-hot-toast'
import { IconCopy, IconRefresh } from '@tabler/icons-react'
import { Button } from '@/components/form'
import { IMPORT_INVITE_STATE, type IImportInvite } from '../../types'
import { inviteExpired } from '../helpers/invite-expiry'

interface InvitePrimaryActionProps {
  invite: IImportInvite
  onRenew?: (invite: IImportInvite) => void
}

const InvitePrimaryAction: FC<InvitePrimaryActionProps> = ({
  invite,
  onRenew
}) => {
  if (invite.state === IMPORT_INVITE_STATE.Acked) {
    return <Button label="Convite já aceito" size="lg" fullWidth disabled />
  }

  const expired = inviteExpired(invite)

  if (!onRenew && invite.state === IMPORT_INVITE_STATE.NotAcked) {
    return <Button label="Convite recusado" size="lg" fullWidth disabled />
  }

  if (!onRenew && expired) {
    return <Button label="Convite vencido" size="lg" fullWidth disabled />
  }

  if (invite.state === IMPORT_INVITE_STATE.NotAcked) {
    return (
      <Button
        label="Renovar acesso"
        icon={<IconRefresh size={16} />}
        variant="outline"
        size="lg"
        fullWidth
        onClick={() => onRenew?.(invite)}
      />
    )
  }

  const handleCopy = () =>
    void navigator.clipboard
      .writeText(invite.link)
      .then(() => {
        toast.success('Link do convite copiado!')
        if (expired) onRenew?.(invite)
      })
      .catch(() => toast.error('Não foi possível copiar o link.'))

  return (
    <Button
      label={expired ? 'Copiar e renovar' : 'Copiar link'}
      icon={<IconCopy size={16} />}
      variant={expired ? 'primary' : 'outline'}
      size="lg"
      fullWidth
      onClick={handleCopy}
    />
  )
}

export { InvitePrimaryAction }
